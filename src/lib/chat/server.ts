import { randomBytes } from "node:crypto";

import { testimonials } from "../../content/testimonials.ts";
import { buildIndex, type SearchIndex } from "./bm25.ts";
import { buildCorpus, siteContacts } from "./corpus.ts";
import { readEnv, type ChatEnv } from "./env.ts";
import { createLimiter, type Limiter } from "./rate-limit.ts";
import { createStore, type Store } from "./supabase.ts";

export type ChatServer = {
  env: ChatEnv;
  index: SearchIndex;
  store: Store | null;
  limiter: Limiter;
  canary: string;
  contacts: { urls: string[]; emails: string[] };
};

let instance: ChatServer | null = null;

// Built once per server instance: the corpus is static content, and the canary only has to differ from
// anything a visitor could know.
export function getChatServer(): ChatServer {
  if (instance) return instance;
  const env = readEnv();
  const store = env.store ? createStore(env.store) : null;
  instance = {
    env,
    index: buildIndex(buildCorpus(testimonials)),
    store,
    limiter: createLimiter(store ? (rules) => store.hitRateLimits(rules) : null),
    canary: `yz-${randomBytes(8).toString("hex")}`,
    contacts: siteContacts(),
  };
  return instance;
}
