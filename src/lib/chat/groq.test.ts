import { test } from "node:test";
import assert from "node:assert/strict";

import { complete, GROQ_URL, LlmError } from "./groq.ts";

type Call = { url: string; init: RequestInit; model: string };

function fakeFetch(responses: (Response | Error)[]) {
  const calls: Call[] = [];
  const impl = (async (url: string | URL | Request, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body)) as { model: string };
    calls.push({ url: String(url), init: init ?? {}, model: body.model });
    const next = responses.shift();
    if (!next) throw new Error("no more responses");
    if (next instanceof Error) throw next;
    return next;
  }) as typeof fetch;
  return { impl, calls };
}

function ok(content: string, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify({ model: "m", choices: [{ message: { content } }], usage: { prompt_tokens: 10, completion_tokens: 5 } }), {
    status: 200,
    headers: { "content-type": "application/json", ...headers },
  });
}

function fail(status: number, code?: string) {
  return new Response(JSON.stringify({ error: { message: "upstream said something with the prompt in it", code } }), { status });
}

const messages = [{ role: "user" as const, content: "hi" }];
const models = ["primary", "backup"];

test("sends the documented request shape with the key only in the Authorization header", async () => {
  const { impl, calls } = fakeFetch([ok("{}", { "x-ratelimit-remaining-tokens": "7000", "x-ratelimit-limit-requests": "1000" })]);
  const result = await complete(messages, { apiKey: "secret-key", models, fetchImpl: impl });
  assert.equal(calls[0].url, GROQ_URL);
  assert.equal(calls[0].init.redirect, "error");
  const body = JSON.parse(String(calls[0].init.body));
  assert.equal(body.model, "primary");
  assert.equal(body.reasoning_effort, "low");
  assert.equal(body.include_reasoning, false);
  assert.deepEqual(body.response_format, { type: "json_object" });
  assert.ok(!String(calls[0].init.body).includes("secret-key"));
  assert.equal((calls[0].init.headers as Record<string, string>).Authorization, "Bearer secret-key");
  assert.equal(result.rateLimit.remainingTokens, 7000);
  assert.equal(result.rateLimit.limitRequests, 1000);
  assert.equal(result.promptTokens, 10);
});

test("falls back to the second model on 429 and 5xx (EC-011)", async () => {
  for (const status of [429, 500, 503]) {
    const { impl, calls } = fakeFetch([fail(status), ok('{"status":"answered"}')]);
    const result = await complete(messages, { apiKey: "k", models, fetchImpl: impl });
    assert.deepEqual(calls.map((call) => call.model), ["primary", "backup"]);
    assert.equal(result.content, '{"status":"answered"}');
  }
});

test("retries a network error once on the same model before falling back", async () => {
  const { impl, calls } = fakeFetch([new TypeError("fetch failed"), new TypeError("fetch failed"), ok("{}")]);
  await complete(messages, { apiKey: "k", models, fetchImpl: impl });
  assert.deepEqual(calls.map((call) => call.model), ["primary", "primary", "backup"]);
});

test("stops at once on auth errors and never echoes the upstream body", async () => {
  const { impl, calls } = fakeFetch([fail(401)]);
  await assert.rejects(complete(messages, { apiKey: "k", models, fetchImpl: impl }), (error: unknown) => {
    assert.ok(error instanceof LlmError);
    assert.equal(error.code, "llm_auth");
    assert.ok(!error.message.includes("prompt"));
    return true;
  });
  assert.equal(calls.length, 1);
});

test("reports quota when every model is rate limited, and timeout when calls hang", async () => {
  const quota = fakeFetch([fail(429), fail(429)]);
  await assert.rejects(complete(messages, { apiKey: "k", models, fetchImpl: quota.impl }), { code: "llm_quota" });

  const hanging = (async (_url: string | URL | Request, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "TimeoutError")));
    })) as typeof fetch;
  await assert.rejects(complete(messages, { apiKey: "k", models, fetchImpl: hanging, timeoutMs: 20 }), { code: "llm_timeout" });
});

test("a JSON-mode validation failure moves to the next model", async () => {
  const { impl, calls } = fakeFetch([fail(400, "json_validate_failed"), ok("{}")]);
  await complete(messages, { apiKey: "k", models, fetchImpl: impl });
  assert.equal(calls.length, 2);
});

test("a malformed 200 moves to the next model instead of failing the request (EC-011)", async () => {
  for (const body of ["<html>gateway</html>", '{"choices":[', "null", "[]", '{"choices":[{"message":{"content":""}}]}']) {
    const { impl, calls } = fakeFetch([new Response(body, { status: 200 }), ok('{"status":"answered"}')]);
    const result = await complete(messages, { apiKey: "k", models, fetchImpl: impl });
    assert.deepEqual(calls.map((call) => call.model), ["primary", "backup"], body);
    assert.equal(result.content, '{"status":"answered"}');
  }
});

// Headers arrive, then the body never finishes, the way a real response behaves when its signal aborts.
function stalled(init?: RequestInit) {
  const body = new ReadableStream({
    start(controller) {
      init?.signal?.addEventListener("abort", () => controller.error(init.signal?.reason));
    },
  });
  return new Response(body, { status: 200 });
}

test("a timeout while the body is being read counts as a timeout and tries the next model", async () => {
  const seen: string[] = [];
  const impl = (async (_url: string | URL | Request, init?: RequestInit) => {
    const { model } = JSON.parse(String(init?.body)) as { model: string };
    seen.push(model);
    return model === "primary" ? stalled(init) : ok("{}");
  }) as typeof fetch;
  const result = await complete(messages, { apiKey: "k", models, fetchImpl: impl, timeoutMs: 20 });
  assert.equal(result.content, "{}");
  assert.deepEqual(seen, ["primary", "backup"]);

  const both = (async (_url: string | URL | Request, init?: RequestInit) => stalled(init)) as typeof fetch;
  await assert.rejects(complete(messages, { apiKey: "k", models, fetchImpl: both, timeoutMs: 20 }), { code: "llm_timeout" });
});

test("a visitor who leaves while the body is being read ends the request; no other model is tried", async () => {
  const visitor = new AbortController();
  let calls = 0;
  const impl = (async (_url: string | URL | Request, init?: RequestInit) => {
    calls += 1;
    setTimeout(() => visitor.abort(), 5);
    return stalled(init);
  }) as typeof fetch;
  await assert.rejects(complete(messages, { apiKey: "k", models, fetchImpl: impl, signal: visitor.signal }), { name: "AbortError" });
  assert.equal(calls, 1);
});
