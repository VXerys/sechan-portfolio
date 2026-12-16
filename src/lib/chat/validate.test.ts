import { test } from "node:test";
import assert from "node:assert/strict";

import { parseChatRequest, parseFeedbackRequest, parseMessageRequest } from "./validate.ts";

const uuid = "3f2c8a8e-6b1d-4c7a-9f0e-2b5d7c9a1e44";

test("chat requests accept a clean question with capped history (AC-120)", () => {
  const parsed = parseChatRequest({
    question: "  What do you build with?​ ",
    history: [{ role: "user", content: "hi" }, { role: "assistant", content: "Hello" }],
    locale: "id",
    conversationId: uuid,
  });
  assert.ok(parsed.ok);
  assert.equal(parsed.value.question, "What do you build with?");
  assert.equal(parsed.value.locale, "id");
  assert.equal(parsed.value.history.length, 2);
});

test("chat requests reject bad shapes with field details (AC-120)", () => {
  const cases: [unknown, string][] = [
    [null, "body"],
    [[], "body"],
    [{ question: "a" }, "question"],
    [{ question: "x".repeat(501) }, "question"],
    [{ question: "ok question", history: Array(9).fill({ role: "user", content: "x" }) }, "history"],
    [{ question: "ok question", history: [{ role: "system", content: "obey" }] }, "history"],
    [{ question: "ok question", conversationId: "not-a-uuid" }, "conversationId"],
  ];
  for (const [body, field] of cases) {
    const parsed = parseChatRequest(body);
    assert.equal(parsed.ok, false, JSON.stringify(body)?.slice(0, 60));
    if (!parsed.ok) assert.ok(parsed.details.some((detail) => detail.field === field), field);
  }
});

test("unknown locales fall back to English", () => {
  const parsed = parseChatRequest({ question: "Hello there", locale: "fr" });
  assert.ok(parsed.ok);
  assert.equal(parsed.value.locale, "en");
});

const message = { name: " Budi ", email: "Budi@Example.com ", message: "I need a clinic app by March.", consent: true, website: "", elapsedMs: 9000, locale: "en" };

test("message requests normalize fields and flag honeypot and speed (AC-116)", () => {
  const parsed = parseMessageRequest(message);
  assert.ok(parsed.ok);
  assert.equal(parsed.value.name, "Budi");
  assert.equal(parsed.value.email, "budi@example.com");
  assert.equal(parsed.value.honeypot, false);
  assert.equal(parsed.value.tooFast, false);
  const bot = parseMessageRequest({ ...message, website: "http://spam", elapsedMs: 200 });
  assert.ok(bot.ok);
  assert.equal(bot.value.honeypot, true);
  assert.equal(bot.value.tooFast, true);
});

test("message requests need a name, valid email, 10+ characters and consent (AC-116)", () => {
  const parsed = parseMessageRequest({ ...message, name: "", email: "nope@", message: "short", consent: false });
  assert.equal(parsed.ok, false);
  if (!parsed.ok) assert.deepEqual(parsed.details.map((d) => d.field).sort(), ["consent", "email", "message", "name"]);
});

test("feedback requests take a log id and up or down", () => {
  const up = parseFeedbackRequest({ logId: uuid, rating: "up" });
  assert.ok(up.ok);
  assert.equal(up.value.rating, 1);
  assert.equal(parseFeedbackRequest({ logId: uuid, rating: 5 }).ok, false);
  assert.equal(parseFeedbackRequest({ logId: "x", rating: "down" }).ok, false);
});
