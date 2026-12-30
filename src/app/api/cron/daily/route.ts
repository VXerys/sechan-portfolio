import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";

import { errorResponse, jsonResponse, logEvent } from "@/lib/chat/http";
import { getChatServer } from "@/lib/chat/server";

function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Vercel Cron calls this once a day with `Authorization: Bearer <CRON_SECRET>`. It applies retention and keeps
// the shared Supabase project from pausing after a week without traffic (AC-124).
export async function GET(request: Request): Promise<Response> {
  await connection();
  const server = getChatServer();
  const secret = server.env.cronSecret;
  const header = request.headers.get("authorization") ?? "";
  if (!secret || !sameSecret(header, `Bearer ${secret}`)) return errorResponse(401, "unauthorized", "Unauthorized.");
  if (!server.store) return errorResponse(503, "unavailable", "Store is not configured.");
  try {
    const deleted = await server.store.dailyMaintenance();
    logEvent({ route: "cron-daily", status: 200, chat_logs: deleted.chat_logs ?? 0, messages: deleted.messages ?? 0, rate_limits: deleted.rate_limits ?? 0 });
    return jsonResponse(200, { deleted });
  } catch (error) {
    logEvent({ route: "cron-daily", status: 503, code: error instanceof Error ? error.message : "unknown" });
    return errorResponse(503, "unavailable", "Maintenance failed.");
  }
}
