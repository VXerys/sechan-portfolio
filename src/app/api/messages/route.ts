import { errorResponse, isCrossSite, jsonResponse, logEvent, readJson } from "@/lib/chat/http";
import { clientIp, clientKey, RULES } from "@/lib/chat/rate-limit";
import { getChatServer } from "@/lib/chat/server";
import { parseMessageRequest } from "@/lib/chat/validate";

export async function POST(request: Request): Promise<Response> {
  const server = getChatServer();
  if (isCrossSite(request)) return errorResponse(403, "forbidden_origin", "Cross-site requests are not allowed.");
  const body = await readJson(request, 8_192);
  if (!body.ok) return body.response;
  const parsed = parseMessageRequest(body.value);
  if (!parsed.ok) return errorResponse(400, "invalid_request", "Check the highlighted fields.", { details: parsed.details });

  // Bots get the same success reply a person would, so they learn nothing about the filter (AC-116).
  if (parsed.value.honeypot) {
    logEvent({ route: "messages", status: 201, code: "honeypot" });
    return jsonResponse(201, { ok: true });
  }
  if (parsed.value.tooFast) {
    return errorResponse(400, "invalid_request", "Please review your message and send it again.", { details: [{ field: "form", code: "too_fast" }] });
  }

  const client = clientKey(clientIp(request.headers), server.env.ipHashKey);
  const limit = await server.limiter.hit(RULES.message(client));
  if (limit.blocked) {
    logEvent({ route: "messages", status: 429, code: "rate_limited" });
    return errorResponse(429, "rate_limited", "Too many messages.", { retryAfter: limit.retryAfter });
  }
  if (!server.store) return errorResponse(503, "unavailable", "Messages can't be stored right now.");

  try {
    const { name, email, message, locale, conversationId } = parsed.value;
    await server.store.submitMessage({ name, email, message, locale, conversationId });
    logEvent({ route: "messages", status: 201 });
    return jsonResponse(201, { ok: true });
  } catch (error) {
    logEvent({ route: "messages", status: 503, code: error instanceof Error ? error.message : "unknown" });
    return errorResponse(503, "unavailable", "Messages can't be stored right now.");
  }
}
