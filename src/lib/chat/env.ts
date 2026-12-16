import { createHmac, randomBytes } from "node:crypto";

import { DEFAULT_MODELS } from "./groq.ts";

export type ChatEnv = {
  groqApiKey: string | null;
  models: string[];
  store: { url: string; publishableKey: string; token: string } | null;
  cronSecret: string | null;
  ipHashKey: string;
  modelCallsPerDay: number;
};

const MODEL_ID = /^[a-z0-9][a-z0-9._/-]{2,80}$/i;
// A per-process key keeps hashed IPs unlinkable when no token is configured (local runs without Supabase).
const processKey = randomBytes(32).toString("hex");

function value(env: Record<string, string | undefined>, name: string): string | null {
  const raw = env[name]?.trim();
  return raw ? raw : null;
}

export function readEnv(env: Record<string, string | undefined> = process.env): ChatEnv {
  const primary = value(env, "GROQ_MODEL");
  const fallback = value(env, "GROQ_FALLBACK_MODEL");
  const models = [primary && MODEL_ID.test(primary) ? primary : DEFAULT_MODELS[0], fallback && MODEL_ID.test(fallback) ? fallback : DEFAULT_MODELS[1]];

  const url = value(env, "SUPABASE_URL");
  const publishableKey = value(env, "SUPABASE_PUBLISHABLE_KEY");
  const token = value(env, "PORTFOLIO_DB_TOKEN");
  // Only a Supabase project URL is accepted, so a typo cannot send the token to another host.
  const validUrl = url !== null && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url);
  const store = validUrl && publishableKey && token && token.length >= 32 ? { url, publishableKey, token } : null;

  const budget = Number.parseInt(value(env, "CHAT_MODEL_CALLS_PER_DAY") ?? "", 10);

  return {
    groqApiKey: value(env, "GROQ_API_KEY"),
    models: [...new Set(models)],
    store,
    cronSecret: value(env, "CRON_SECRET"),
    ipHashKey: token ? createHmac("sha256", token).update("portfolio:ip-hash:v1").digest("hex") : processKey,
    modelCallsPerDay: Number.isFinite(budget) && budget > 0 ? budget : 150,
  };
}
