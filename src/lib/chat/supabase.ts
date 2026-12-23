import type { LimitRule } from "./rate-limit.ts";

export type StoreConfig = {
  url: string;
  publishableKey: string;
  token: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
};

export class StoreError extends Error {
  status: number | null;
  code: string | null;
  constructor(status: number | null, code: string | null) {
    super(`store_error:${status ?? "network"}:${code ?? "unknown"}`);
    this.name = "StoreError";
    this.status = status;
    this.code = code;
  }
}

export type ChatLogEntry = {
  id: string;
  conversation_id: string | null;
  locale: "en" | "id";
  reply_language: "en" | "id" | null;
  question: string;
  answer: string | null;
  status: string;
  error_code: string | null;
  source_ids: string[];
  retrieved_ids: string[];
  top_score: number | null;
  model: string | null;
  prompt_version: string;
  latency_ms: number;
  prompt_tokens: number | null;
  completion_tokens: number | null;
};

export type Store = {
  logChat: (entry: ChatLogEntry) => Promise<void>;
  recordFeedback: (logId: string, rating: 1 | -1) => Promise<boolean>;
  submitMessage: (message: { name: string; email: string; message: string; locale: "en" | "id"; conversationId: string | null }) => Promise<string>;
  hitRateLimits: (rules: LimitRule[]) => Promise<{ key: string; hits: number; blocked: boolean; retry_after_seconds: number }[]>;
  dailyMaintenance: () => Promise<Record<string, number>>;
};

// Calls the token-gated functions in schema `portfolio` over PostgREST (ADR-0011). Only the publishable key
// goes in `apikey`; the project's secret key is never used here.
export function createStore(config: StoreConfig): Store {
  const fetchImpl = config.fetchImpl ?? fetch;
  const base = config.url.replace(/\/+$/, "");

  async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
    let response: Response;
    try {
      response = await fetchImpl(`${base}/rest/v1/rpc/${fn}`, {
        method: "POST",
        headers: {
          apikey: config.publishableKey,
          "Content-Type": "application/json",
          "Content-Profile": "portfolio",
          "Accept-Profile": "portfolio",
        },
        redirect: "error",
        signal: AbortSignal.timeout(config.timeoutMs ?? 3_000),
        body: JSON.stringify({ p_token: config.token, ...args }),
      });
    } catch {
      throw new StoreError(null, null);
    }
    if (!response.ok) {
      // Only PostgREST's error code is kept: its details can quote the failing row, which holds visitor data.
      let code: string | null = null;
      try {
        const body = (await response.json()) as { code?: unknown };
        code = typeof body.code === "string" ? body.code : null;
      } catch {
        code = null;
      }
      throw new StoreError(response.status, code);
    }
    const text = await response.text();
    return (text ? JSON.parse(text) : null) as T;
  }

  return {
    async logChat(entry) {
      await rpc("log_chat", { p_entry: entry });
    },
    async recordFeedback(logId, rating) {
      return Boolean(await rpc<boolean>("record_feedback", { p_log_id: logId, p_rating: rating }));
    },
    async submitMessage(message) {
      return rpc<string>("submit_message", {
        p_name: message.name,
        p_email: message.email,
        p_message: message.message,
        p_locale: message.locale,
        p_conversation_id: message.conversationId,
        p_consent: true,
      });
    },
    async hitRateLimits(rules) {
      const rows = await rpc<{ key: string; hits: number; limit_value: number; retry_after_seconds: number; blocked: boolean }[]>(
        "hit_rate_limits",
        { p_rules: rules.map((rule) => ({ key: rule.key, window_seconds: rule.windowSeconds, limit: rule.limit })) },
      );
      return Array.isArray(rows) ? rows : [];
    },
    async dailyMaintenance() {
      return (await rpc<Record<string, number>>("daily_maintenance", {})) ?? {};
    },
  };
}
