import type { FieldError } from "./validate.ts";

export type ErrorCode =
  | "invalid_request"
  | "payload_too_large"
  | "unsupported_media_type"
  | "forbidden_origin"
  | "rate_limited"
  | "unavailable"
  | "unauthorized"
  | "internal_error";

const NO_STORE = { "Cache-Control": "no-store" };

export function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
}

export function errorResponse(
  status: number,
  code: ErrorCode,
  message: string,
  options: { details?: FieldError[] | Record<string, unknown>; retryAfter?: number } = {},
): Response {
  const headers: Record<string, string> = {};
  if (options.retryAfter) headers["Retry-After"] = String(Math.ceil(options.retryAfter));
  const error: Record<string, unknown> = { code, message };
  if (options.details) error.details = options.details;
  return jsonResponse(status, { error }, headers);
}

// Browsers send Sec-Fetch-Site and Origin; a page on another site cannot spend this site's model quota.
// Requests without either header (curl, server-to-server) still face the rate limits.
export function isCrossSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return true;
  }
  const hosts = [request.headers.get("x-forwarded-host"), request.headers.get("host"), new URL(request.url).host].filter(Boolean);
  return !hosts.includes(originHost);
}

export type BodyResult = { ok: true; value: unknown } | { ok: false; response: Response };

// Reads at most maxBytes so an oversized body is refused without buffering all of it.
export async function readJson(request: Request, maxBytes: number): Promise<BodyResult> {
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().startsWith("application/json")) {
    return { ok: false, response: errorResponse(415, "unsupported_media_type", "Send JSON.") };
  }
  const declared = Number.parseInt(request.headers.get("content-length") ?? "", 10);
  if (Number.isFinite(declared) && declared > maxBytes) {
    return { ok: false, response: errorResponse(413, "payload_too_large", "Request body is too large.") };
  }
  if (!request.body) return { ok: false, response: errorResponse(400, "invalid_request", "Request body is empty.") };
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return { ok: false, response: errorResponse(413, "payload_too_large", "Request body is too large.") };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return { ok: true, value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ok: false, response: errorResponse(400, "invalid_request", "Request body is not valid JSON.") };
  }
}

// One JSON line per request with metadata only: never question text, answer text or IP addresses (AC-123).
export function logEvent(event: Record<string, string | number | boolean | null | string[]>): void {
  console.info(JSON.stringify({ at: new Date().toISOString(), ...event }));
}
