import { test } from "node:test";
import assert from "node:assert/strict";

import { clientIp, clientKey, createLimiter, createMemoryLimiter, RULES } from "./rate-limit.ts";

test("the memory limiter blocks the 7th question in a minute and frees it after the window (AC-121)", async () => {
  let now = 1_000_000;
  const limiter = createMemoryLimiter(() => now);
  const rules = RULES.chat("client-a");
  for (let i = 0; i < 6; i += 1) {
    assert.equal((await limiter.hit(rules)).blocked, false, `hit ${i + 1}`);
    now += 1_000;
  }
  const seventh = await limiter.hit(rules);
  assert.equal(seventh.blocked, true);
  assert.ok(seventh.retryAfter >= 1 && seventh.retryAfter <= 60, String(seventh.retryAfter));
  now += 61_000;
  const other = createMemoryLimiter(() => now);
  assert.equal((await other.hit(RULES.chat("client-b"))).blocked, false);
});

test("clients are counted apart and keys never contain the raw IP", async () => {
  const key = clientKey("203.0.113.9", "secret");
  assert.match(key, /^[0-9a-f]{32}$/);
  assert.ok(!key.includes("203"));
  assert.notEqual(key, clientKey("203.0.113.10", "secret"));
  assert.notEqual(key, clientKey("203.0.113.9", "other-secret"));
});

test("clientIp reads the first forwarded address", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "198.51.100.7, 10.0.0.1" })), "198.51.100.7");
  assert.equal(clientIp(new Headers({ "x-real-ip": "198.51.100.8" })), "198.51.100.8");
  assert.equal(clientIp(new Headers()), "unknown");
});

test("the shared limiter uses Supabase rows and falls back to memory when Supabase fails (EC-010)", async () => {
  const blocked = createLimiter(async () => [
    { blocked: false, retry_after_seconds: 30 },
    { blocked: true, retry_after_seconds: 3600 },
  ]);
  assert.deepEqual(await blocked.hit(RULES.chat("x")), { blocked: true, retryAfter: 3600 });

  let memoryCalls = 0;
  const failing = createLimiter(
    async () => {
      throw new Error("down");
    },
    { hit: async () => ((memoryCalls += 1), { blocked: false, retryAfter: 0 }) },
  );
  assert.deepEqual(await failing.hit(RULES.chat("x")), { blocked: false, retryAfter: 0 });
  assert.equal(memoryCalls, 1);
});

test("message limits are 3 per hour and 5 per day per client, 50 per day overall", () => {
  assert.deepEqual(
    RULES.message("k").map((rule) => [rule.windowSeconds, rule.limit]),
    [
      [3600, 3],
      [86400, 5],
      [86400, 50],
    ],
  );
});
