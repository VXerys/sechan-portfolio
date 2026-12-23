import { errorResponse, isCrossSite, logEvent, readJson } from "@/lib/chat/http";
import { clientIp, clientKey, RULES } from "@/lib/chat/rate-limit";
import { getChatServer } from "@/lib/chat/server";
import { parseFeedbackRequest } from "@/lib/chat/validate";

export async function POST(request: Request): Promise<Response> {
  const server = getChatServer();
  if (isCrossSite(request)) return errorResponse(403, "forbidden_origin", "Cross-site requests are not allowed.");
  const body = await readJson(request, 1_024);
  if (!body.ok) return body.response;
  const parsed = parseFeedbackRequest(body.value);
  if (!parsed.ok) return errorResponse(400, "invalid_request", "Invalid feedback.", { details: parsed.details });

  const client = clientKey(clientIp(request.headers), server.env.ipHashKey);
  const limit = await server.limiter.hit(RULES.feedback(client));
  if (limit.blocked) return errorResponse(429, "rate_limited", "Too many ratings.", { retryAfter: limit.retryAfter });
  if (!server.store) return errorResponse(503, "unavailable", "Feedback is not stored right now.");

  try {
    const recorded = await server.store.recordFeedback(parsed.value.logId, parsed.value.rating);
    logEvent({ route: "feedback", status: 204, recorded });
    // Same reply whether or not the id matched, so log ids cannot be probed.
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    logEvent({ route: "feedback", status: 503, code: error instanceof Error ? error.message : "unknown" });
    return errorResponse(503, "unavailable", "Feedback is not stored right now.");
  }
}
