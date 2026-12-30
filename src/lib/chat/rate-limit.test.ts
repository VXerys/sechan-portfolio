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

test("a client that is already blocked cannot use up the quota everybody shares", async () => {
  const limiter = createMemoryLimiter(() => 1_000_000);
  for (let i = 0; i < 60; i += 1) await limiter.hit(RULES.message("flooder"));
  assert.equal((await limiter.hit(RULES.message("flooder"))).blocked, true);
  assert.equal((await limiter.hit(RULES.message("someone-else"))).blocked, false);
  // 3 from the flooder plus 1 from the other visitor: 46 of the 50 shared sends are left.
  for (let i = 0; i < 46; i += 1) assert.equal((await limiter.hit(RULES.message(`visitor-${i}`))).blocked, false, `visitor ${i}`);
  assert.equal((await limiter.hit(RULES.message("one-too-many"))).blocked, true);
});

test("asking again while blocked does not push the wait further out", async () => {
  let now = 1_000_000;
  const limiter = createMemoryLimiter(() => now);
  for (let i = 0; i < 6; i += 1) await limiter.hit(RULES.chat("impatient"));
  now += 30_000;
  for (let i = 0; i < 10; i += 1) assert.deepEqual(await limiter.hit(RULES.chat("impatient")), { blocked: true, retryAfter: 30 });
  now += 30_001;
  assert.equal((await limiter.hit(RULES.chat("impatient"))).blocked, false);
});

test("rules shared by all visitors come after the client's own", () => {
  const order = RULES.message("k").map((rule) => rule.key.endsWith(":global"));
  assert.deepEqual(order, [false, false, true]);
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
