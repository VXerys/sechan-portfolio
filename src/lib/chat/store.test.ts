import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { readEnv } from "./env.ts";
import { errorResponse, isCrossSite, readJson } from "./http.ts";
import { createStore, StoreError } from "./supabase.ts";

test("the store calls portfolio RPCs with the publishable key and token, never a bearer secret (BR-036)", async () => {
  const calls: { url: string; init: RequestInit }[] = [];
  const store = createStore({
    url: "https://abc.supabase.co/",
    publishableKey: "sb_publishable_x",
    token: "t".repeat(40),
    fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), init: init ?? {} });
      return new Response(JSON.stringify("8b1f1d3e-2a4c-4f6e-9a7b-1c2d3e4f5a6b"), { status: 200 });
    }) as typeof fetch,
  });
  const id = await store.submitMessage({ name: "Budi", email: "b@x.co", message: "Hello there, Sechan", locale: "en" });
  assert.equal(id, "8b1f1d3e-2a4c-4f6e-9a7b-1c2d3e4f5a6b");
  assert.equal(calls[0].url, "https://abc.supabase.co/rest/v1/rpc/submit_message");
  const headers = calls[0].init.headers as Record<string, string>;
  assert.equal(headers.apikey, "sb_publishable_x");
  assert.equal(headers["Content-Profile"], "portfolio");
  assert.equal(headers.Authorization, undefined);
  const body = JSON.parse(String(calls[0].init.body));
  assert.equal(body.p_token, "t".repeat(40));
  assert.equal(body.p_consent, true);
});

const migration = readFileSync(new URL("../../../supabase/migrations/20261215000000_portfolio_chatbot.sql", import.meta.url), "utf8");
const sqlFunctions = [...migration.matchAll(/create function portfolio\.(\w+)\(([^)]*)\)/g)].map(([, name, args]) => ({
  name,
  params: args.split(",").map((arg) => arg.trim().split(/\s+/)[0]),
  types: args.split(",").map((arg) => arg.trim().split(/\s+/).slice(1).join(" ")).join(", "),
}));

test("every store call sends exactly the parameters its SQL function declares", async () => {
  const sent = new Map<string, string[]>();
  const store = createStore({
    url: "https://abc.supabase.co",
    publishableKey: "k",
    token: "t".repeat(40),
    fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
      sent.set(String(url).split("/").at(-1) ?? "", Object.keys(JSON.parse(String(init?.body))));
      return new Response("null", { status: 200 });
    }) as typeof fetch,
  });
  await store.logChat({} as never);
  await store.recordFeedback("id", 1);
  await store.submitMessage({ name: "Budi", email: "b@x.co", message: "Hello there, Sechan", locale: "en" });
  await store.hitRateLimits([]);
  await store.dailyMaintenance();
  const callable = sqlFunctions.filter((fn) => fn.name !== "assert_token");
  assert.equal(sent.size, callable.length);
  for (const fn of callable) assert.deepEqual(sent.get(fn.name)?.toSorted(), fn.params.toSorted(), fn.name);
});

test("the migration revokes every function by name and grants only the token-checked ones to anon (BR-036)", () => {
  assert.equal(sqlFunctions.length, 6);
  for (const fn of sqlFunctions) {
    assert.ok(migration.includes(`revoke all on function portfolio.${fn.name}(${fn.types}) from public, anon, authenticated;`), `revoke ${fn.name}(${fn.types})`);
    const granted = migration.includes(`grant execute on function portfolio.${fn.name}(${fn.types}) to anon;`);
    assert.equal(granted, fn.name !== "assert_token", `grant ${fn.name}`);
  }
});

test("a stored message holds no link to the visitor's chat (BR-034)", () => {
  const table = /create table portfolio\.messages \(([\s\S]*?)\n\);/.exec(migration)?.[1] ?? "";
  assert.match(table, /email text not null/);
  assert.doesNotMatch(table, /conversation/);
});

test("store errors keep only the PostgREST code, never row details", async () => {
  const store = createStore({
    url: "https://abc.supabase.co",
    publishableKey: "k",
    token: "t".repeat(40),
    fetchImpl: (async () =>
      new Response(JSON.stringify({ code: "23514", details: "Failing row contains (budi@x.co, ...)" }), { status: 400 })) as typeof fetch,
  });
  await assert.rejects(store.logChat({} as never), (error: unknown) => {
    assert.ok(error instanceof StoreError);
    assert.equal(error.code, "23514");
    assert.ok(!error.message.includes("budi"));
    return true;
  });
});

test("readEnv accepts only Supabase URLs and long tokens, and defaults the models", () => {
  const base = { SUPABASE_PUBLISHABLE_KEY: "k", PORTFOLIO_DB_TOKEN: "t".repeat(43) };
  assert.ok(readEnv({ ...base, SUPABASE_URL: "https://abcd.supabase.co" }).store);
  assert.equal(readEnv({ ...base, SUPABASE_URL: "https://evil.example.com" }).store, null);
  assert.equal(readEnv({ ...base, SUPABASE_URL: "https://abcd.supabase.co", PORTFOLIO_DB_TOKEN: "short" }).store, null);
  const env = readEnv({});
  assert.deepEqual(env.models, ["openai/gpt-oss-20b", "openai/gpt-oss-120b"]);
  assert.equal(env.groqApiKey, null);
  assert.equal(env.modelCallsPerDay, 150);
  assert.equal(readEnv({ GROQ_MODEL: "bad model id!" }).models[0], "openai/gpt-oss-20b");
});

test("cross-site browser requests are refused; same-origin and headerless ones pass", () => {
  const url = "https://www.sechanalfarisi.dev/api/chat";
  assert.equal(isCrossSite(new Request(url, { headers: { "sec-fetch-site": "cross-site" } })), true);
  assert.equal(isCrossSite(new Request(url, { headers: { origin: "https://evil.example" } })), true);
  assert.equal(isCrossSite(new Request(url, { headers: { origin: "https://www.sechanalfarisi.dev", "sec-fetch-site": "same-origin" } })), false);
  assert.equal(isCrossSite(new Request(url)), false);
});

test("readJson enforces JSON content type and the size cap (AC-120)", async () => {
  const post = (body: string, type = "application/json") => new Request("https://x.dev/api", { method: "POST", headers: { "content-type": type }, body });
  assert.equal((await readJson(post('{"a":1}'), 100)).ok, true);
  const big = await readJson(post(JSON.stringify({ q: "x".repeat(200) })), 100);
  assert.ok(!big.ok && big.response.status === 413);
  const text = await readJson(post("hi", "text/plain"), 100);
  assert.ok(!text.ok && text.response.status === 415);
  const broken = await readJson(post("{nope"), 100);
  assert.ok(!broken.ok && broken.response.status === 400);
});

test("error responses use the typed envelope and Retry-After", async () => {
  const response = errorResponse(429, "rate_limited", "Slow down", { retryAfter: 12 });
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Retry-After"), "12");
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await response.json(), { error: { code: "rate_limited", message: "Slow down" } });
});
