import { randomUUID } from "node:crypto";
import { after } from "next/server";

import { answerQuestion, BudgetExhausted, type AnswerOutcome } from "@/lib/chat/answer";
import { complete, LlmError } from "@/lib/chat/groq";
import { errorResponse, isCrossSite, jsonResponse, logEvent, readJson } from "@/lib/chat/http";
import { PROMPT_VERSION } from "@/lib/chat/prompt";
import { clientIp, clientKey, RULES } from "@/lib/chat/rate-limit";
import { maskPersonalData } from "@/lib/chat/redact";
import { getChatServer } from "@/lib/chat/server";
import { parseChatRequest } from "@/lib/chat/validate";

export const maxDuration = 30;

const MAX_BODY = 16_384;

export async function POST(request: Request): Promise<Response> {
  const started = Date.now();
  const server = getChatServer();

  if (isCrossSite(request)) return errorResponse(403, "forbidden_origin", "Cross-site requests are not allowed.");
  const body = await readJson(request, MAX_BODY);
  if (!body.ok) return body.response;
  const parsed = parseChatRequest(body.value);
  if (!parsed.ok) return errorResponse(400, "invalid_request", "Check the question and try again.", { details: parsed.details });

  const client = clientKey(clientIp(request.headers), server.env.ipHashKey);
  const limit = await server.limiter.hit(RULES.chat(client));
  if (limit.blocked) {
    logEvent({ route: "chat", status: 429, code: "rate_limited", scope: "client" });
    return errorResponse(429, "rate_limited", "Too many questions. Try again shortly.", { retryAfter: limit.retryAfter, details: { scope: "client" } });
  }

  const { question, history, locale, conversationId } = parsed.value;
  const logId = randomUUID();
  let outcome: AnswerOutcome | null = null;
  let response: Response;
  let errorCode: string | null = null;

  try {
    outcome = await answerQuestion(
      { question, history, locale },
      {
        index: server.index,
        canary: server.canary,
        allowedUrls: server.contacts.urls,
        allowedEmails: server.contacts.emails,
        reserveModelCall: async () => !(await server.limiter.hit(RULES.modelBudget(server.env.modelCallsPerDay))).blocked,
        callModel: (messages) => {
          const apiKey = server.env.groqApiKey;
          if (!apiKey) throw new LlmError("llm_auth");
          return complete(messages, { apiKey, models: server.env.models, signal: request.signal });
        },
      },
    );
    response = jsonResponse(200, {
      status: outcome.status,
      answer: outcome.answer,
      sources: outcome.sources,
      offerMessage: outcome.offerMessage,
      replyLanguage: outcome.replyLanguage,
      // Without a store there is no log row to rate, so the widget hides the thumbs.
      logId: server.store ? logId : null,
    });
  } catch (error) {
    if (error instanceof BudgetExhausted) {
      errorCode = "budget_exhausted";
      response = errorResponse(429, "rate_limited", "Yuzu has answered all it can for today.", { retryAfter: 3600, details: { scope: "daily" } });
    } else if (error instanceof LlmError) {
      errorCode = error.code;
      response = errorResponse(503, "unavailable", "Yuzu can't answer right now.");
    } else if (request.signal.aborted) {
      errorCode = "client_aborted";
      response = errorResponse(499, "invalid_request", "Request cancelled.");
    } else {
      errorCode = "internal";
      response = errorResponse(500, "internal_error", "Something went wrong.");
    }
  }

  const latency = Date.now() - started;
  const result = outcome;
  after(async () => {
    logEvent({
      route: "chat",
      status: response.status,
      code: errorCode,
      outcome: result?.status ?? "error",
      latency_ms: latency,
      model: result?.llm?.model ?? null,
      prompt_version: PROMPT_VERSION,
      retrieved: result?.retrievedIds ?? [],
      guard: result?.guardReason ?? null,
      prompt_tokens: result?.llm?.promptTokens ?? null,
      completion_tokens: result?.llm?.completionTokens ?? null,
      groq_remaining_requests: result?.llm?.rateLimit.remainingRequests ?? null,
      groq_remaining_tokens: result?.llm?.rateLimit.remainingTokens ?? null,
      groq_limit_requests: result?.llm?.rateLimit.limitRequests ?? null,
      groq_limit_tokens: result?.llm?.rateLimit.limitTokens ?? null,
    });
    if (!server.store) return;
    try {
      await server.store.logChat({
        id: logId,
        conversation_id: conversationId,
        locale,
        reply_language: result?.replyLanguage ?? null,
        question: maskPersonalData(question, server.contacts.emails).slice(0, 600),
        answer: result ? maskPersonalData(result.answer, server.contacts.emails).slice(0, 4000) : null,
        status: result?.status ?? "error",
        error_code: errorCode,
        source_ids: result?.sources.map((source) => source.id) ?? [],
        retrieved_ids: result?.retrievedIds ?? [],
        top_score: result?.topScore ?? null,
        model: result?.llm?.model ?? null,
        prompt_version: PROMPT_VERSION,
        latency_ms: latency,
        prompt_tokens: result?.llm?.promptTokens ?? null,
        completion_tokens: result?.llm?.completionTokens ?? null,
      });
    } catch (error) {
      logEvent({ route: "chat", store: "log_failed", code: error instanceof Error ? error.message : "unknown" });
    }
  });

  return response;
}
