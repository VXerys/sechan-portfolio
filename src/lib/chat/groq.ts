import type { ChatMessage } from "./prompt.ts";

export const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
export const DEFAULT_MODELS = ["openai/gpt-oss-20b", "openai/gpt-oss-120b"] as const;

export type LlmErrorCode = "llm_timeout" | "llm_quota" | "llm_unavailable" | "llm_auth" | "llm_bad_request";

export class LlmError extends Error {
  code: LlmErrorCode;
  status: number | null;
  constructor(code: LlmErrorCode, status: number | null = null) {
    super(code);
    this.name = "LlmError";
    this.code = code;
    this.status = status;
  }
}

export type RateLimitInfo = {
  limitRequests: number | null;
  remainingRequests: number | null;
  limitTokens: number | null;
  remainingTokens: number | null;
  retryAfter: number | null;
};

export type LlmResult = {
  content: string;
  model: string;
  promptTokens: number | null;
  completionTokens: number | null;
  rateLimit: RateLimitInfo;
};

export type GroqOptions = {
  apiKey: string;
  models: readonly string[];
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  signal?: AbortSignal;
};

type Completion = {
  model?: string;
  choices?: { message?: { content?: unknown } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
};

function num(value: string | null): number | null {
  if (value === null) return null;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function readRateLimit(headers: Headers): RateLimitInfo {
  return {
    limitRequests: num(headers.get("x-ratelimit-limit-requests")),
    remainingRequests: num(headers.get("x-ratelimit-remaining-requests")),
    limitTokens: num(headers.get("x-ratelimit-limit-tokens")),
    remainingTokens: num(headers.get("x-ratelimit-remaining-tokens")),
    retryAfter: num(headers.get("retry-after")),
  };
}

// Error bodies are read only for Groq's error code and never echoed: they can quote the request.
async function errorCode(response: Response): Promise<string | null> {
  try {
    const body = (await response.json()) as { error?: { code?: unknown } };
    return typeof body.error?.code === "string" ? body.error.code : null;
  } catch {
    return null;
  }
}

async function callOnce(model: string, messages: ChatMessage[], options: GroqOptions): Promise<LlmResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  // The timeout covers reading the body too: Groq can send headers and then stall.
  const timeout = AbortSignal.timeout(options.timeoutMs ?? 10_000);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  let response: Response;
  try {
    response = await fetchImpl(GROQ_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${options.apiKey}`, "Content-Type": "application/json" },
      // A redirect would carry the bearer token to another host.
      redirect: "error",
      signal,
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.2,
        max_completion_tokens: 700,
        reasoning_effort: "low",
        include_reasoning: false,
        response_format: { type: "json_object" },
        stream: false,
      }),
    });
  } catch (error) {
    if (options.signal?.aborted) throw error;
    throw new LlmError(timeout.aborted ? "llm_timeout" : "llm_unavailable");
  }

  if (!response.ok) {
    const code = await errorCode(response);
    if (response.status === 401 || response.status === 403) throw new LlmError("llm_auth", response.status);
    if (response.status === 429) throw new LlmError("llm_quota", 429);
    // Groq returns 400 json_validate_failed when the model breaks JSON mode; the next model may not.
    if (response.status === 400 && code === "json_validate_failed") throw new LlmError("llm_unavailable", 400);
    if (response.status >= 500) throw new LlmError("llm_unavailable", response.status);
    throw new LlmError("llm_bad_request", response.status);
  }

  let data: Completion | null;
  try {
    data = (await response.json()) as Completion | null;
  } catch (error) {
    if (options.signal?.aborted) throw error;
    // With the status set, complete() goes to the next model instead of repeating this one.
    throw new LlmError(timeout.aborted ? "llm_timeout" : "llm_unavailable", response.status);
  }
  const content = data?.choices?.[0]?.message?.content;
  if (!data || typeof content !== "string" || content.trim() === "") throw new LlmError("llm_unavailable", response.status);
  return {
    content,
    model: data.model ?? model,
    promptTokens: data.usage?.prompt_tokens ?? null,
    completionTokens: data.usage?.completion_tokens ?? null,
    rateLimit: readRateLimit(response.headers),
  };
}

// Tries each model in order. Quota, timeout and server errors move to the next model (Groq limits are per
// model); a network error gets one retry on the same model first. Auth and request errors stop at once.
export async function complete(messages: ChatMessage[], options: GroqOptions): Promise<LlmResult> {
  let last: LlmError = new LlmError("llm_unavailable");
  for (const model of options.models) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await callOnce(model, messages, options);
      } catch (error) {
        if (!(error instanceof LlmError)) throw error;
        last = error;
        if (error.code === "llm_auth" || error.code === "llm_bad_request") throw error;
        const networkError = error.code === "llm_unavailable" && error.status === null;
        if (!(networkError && attempt === 0)) break;
      }
    }
  }
  throw last;
}
