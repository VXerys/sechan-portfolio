import { createHmac } from "node:crypto";

export type LimitRule = { key: string; windowSeconds: number; limit: number };
export type LimitDecision = { blocked: boolean; retryAfter: number };

// Per-client keys are an HMAC of the IP, so stored rate-limit rows never hold a raw address (BR-035).
export function clientKey(ip: string, secret: string): string {
  return createHmac("sha256", secret).update(`portfolio:ip:v1:${ip}`).digest("hex").slice(0, 32);
}

// Vercel overwrites x-forwarded-for with the real client address, so the first entry is trustworthy there.
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}

// Rules run in order and stop at the first one that blocks, so a client's own limits always come before a limit all
// visitors share. Otherwise one flooding client would spend the shared quota with requests that were refused anyway.
export const RULES = {
  chat(client: string): LimitRule[] {
    return [
      { key: `chat:m:${client}`, windowSeconds: 60, limit: 6 },
      { key: `chat:d:${client}`, windowSeconds: 86_400, limit: 30 },
    ];
  },
  // Counts only questions that reach the model, so the site stops before Groq's daily quota does.
  modelBudget(perDay: number): LimitRule[] {
    return [{ key: "model:d:global", windowSeconds: 86_400, limit: perDay }];
  },
  message(client: string): LimitRule[] {
    return [
      { key: `msg:h:${client}`, windowSeconds: 3_600, limit: 3 },
      { key: `msg:d:${client}`, windowSeconds: 86_400, limit: 5 },
      { key: "msg:d:global", windowSeconds: 86_400, limit: 50 },
    ];
  },
  feedback(client: string): LimitRule[] {
    return [{ key: `fb:m:${client}`, windowSeconds: 60, limit: 20 }];
  },
};

export type Limiter = { hit: (rules: LimitRule[]) => Promise<LimitDecision> };

// Per-instance fallback when Supabase is unset or down. Best effort only: Vercel instances share nothing.
export function createMemoryLimiter(now: () => number = Date.now, maxKeys = 5_000): Limiter {
  const hits = new Map<string, number[]>();
  return {
    async hit(rules) {
      const t = now();
      let retryAfter = 0;
      for (const rule of rules) {
        const windowMs = rule.windowSeconds * 1000;
        const list = (hits.get(rule.key) ?? []).filter((stamp) => stamp > t - windowMs);
        const blocked = list.length >= rule.limit;
        // A refused request is not counted, so asking again early does not push the wait further out.
        if (!blocked) list.push(t);
        hits.delete(rule.key);
        hits.set(rule.key, list);
        if (blocked) {
          const freesAt = list[list.length - rule.limit] + windowMs;
          retryAfter = Math.max(1, Math.ceil((freesAt - t) / 1000));
          break;
        }
      }
      // Oldest-touched keys go first, so a flood of new addresses cannot grow memory without bound.
      while (hits.size > maxKeys) {
        const first = hits.keys().next().value;
        if (first === undefined) break;
        hits.delete(first);
      }
      return { blocked: retryAfter > 0, retryAfter };
    },
  };
}

export type RemoteHit = (rules: LimitRule[]) => Promise<{ blocked: boolean; retry_after_seconds: number }[]>;

// Uses the shared Supabase counters and falls back to memory when they fail, so an outage never blocks visitors.
export function createLimiter(remote: RemoteHit | null, memory: Limiter = createMemoryLimiter()): Limiter {
  return {
    async hit(rules) {
      if (remote) {
        try {
          const rows = await remote(rules);
          const blocked = rows.filter((row) => row.blocked);
          if (blocked.length === 0) return { blocked: false, retryAfter: 0 };
          return { blocked: true, retryAfter: Math.max(1, ...blocked.map((row) => row.retry_after_seconds)) };
        } catch {
          // fall through to the in-memory limiter
        }
      }
      return memory.hit(rules);
    },
  };
}
