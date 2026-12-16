import type { Lang } from "../../content/faq.ts";
import { CHAT_LIMITS } from "../../content/chat-copy.ts";
import type { HistoryItem } from "./prompt.ts";
import { cleanInput, cleanLine } from "./text.ts";

export type FieldError = { field: string; code: string };
export type Parsed<T> = { ok: true; value: T } | { ok: false; details: FieldError[] };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[^\s@.]{2,}$/;
const HISTORY_ITEM_MAX = 2000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function locale(value: unknown): Lang {
  return value === "id" ? "id" : "en";
}

function optionalUuid(value: unknown, field: string, errors: FieldError[]): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "string" && UUID.test(value)) return value.toLowerCase();
  errors.push({ field, code: "invalid" });
  return null;
}

export type ChatRequest = { question: string; history: HistoryItem[]; locale: Lang; conversationId: string | null };

export function parseChatRequest(body: unknown): Parsed<ChatRequest> {
  if (!isRecord(body)) return { ok: false, details: [{ field: "body", code: "invalid" }] };
  const errors: FieldError[] = [];
  const question = typeof body.question === "string" ? cleanInput(body.question) : "";
  if (question.length < CHAT_LIMITS.questionMin) errors.push({ field: "question", code: "too_short" });
  if (question.length > CHAT_LIMITS.questionMax) errors.push({ field: "question", code: "too_long" });

  const history: HistoryItem[] = [];
  if (body.history !== undefined) {
    if (!Array.isArray(body.history) || body.history.length > CHAT_LIMITS.historyMax) {
      errors.push({ field: "history", code: "invalid" });
    } else {
      for (const item of body.history) {
        if (!isRecord(item) || (item.role !== "user" && item.role !== "assistant") || typeof item.content !== "string" || item.content.length > HISTORY_ITEM_MAX) {
          errors.push({ field: "history", code: "invalid" });
          break;
        }
        const content = cleanInput(item.content);
        if (content) history.push({ role: item.role, content });
      }
    }
  }
  const conversationId = optionalUuid(body.conversationId, "conversationId", errors);
  if (errors.length > 0) return { ok: false, details: errors };
  return { ok: true, value: { question, history, locale: locale(body.locale), conversationId } };
}

export type MessageRequest = {
  name: string;
  email: string;
  message: string;
  locale: Lang;
  conversationId: string | null;
  honeypot: boolean;
  tooFast: boolean;
};

export function parseMessageRequest(body: unknown): Parsed<MessageRequest> {
  if (!isRecord(body)) return { ok: false, details: [{ field: "body", code: "invalid" }] };
  const errors: FieldError[] = [];
  const name = typeof body.name === "string" ? cleanLine(body.name) : "";
  const email = typeof body.email === "string" ? cleanLine(body.email).toLowerCase() : "";
  const message = typeof body.message === "string" ? cleanInput(body.message) : "";
  if (name.length < 1) errors.push({ field: "name", code: "required" });
  if (name.length > CHAT_LIMITS.nameMax) errors.push({ field: "name", code: "too_long" });
  if (email.length > 254 || !EMAIL.test(email)) errors.push({ field: "email", code: "invalid" });
  if (message.length < CHAT_LIMITS.messageMin) errors.push({ field: "message", code: "too_short" });
  if (message.length > CHAT_LIMITS.messageMax) errors.push({ field: "message", code: "too_long" });
  if (body.consent !== true) errors.push({ field: "consent", code: "required" });
  const conversationId = optionalUuid(body.conversationId, "conversationId", errors);
  if (errors.length > 0) return { ok: false, details: errors };
  const elapsed = typeof body.elapsedMs === "number" && Number.isFinite(body.elapsedMs) ? body.elapsedMs : 0;
  return {
    ok: true,
    value: {
      name,
      email,
      message,
      locale: locale(body.locale),
      conversationId,
      // The hidden field is empty for people; bots fill every input they find.
      honeypot: typeof body.website === "string" && body.website.trim() !== "",
      tooFast: elapsed < CHAT_LIMITS.minFormMs,
    },
  };
}

export type FeedbackRequest = { logId: string; rating: 1 | -1 };

export function parseFeedbackRequest(body: unknown): Parsed<FeedbackRequest> {
  if (!isRecord(body)) return { ok: false, details: [{ field: "body", code: "invalid" }] };
  const errors: FieldError[] = [];
  const logId = typeof body.logId === "string" && UUID.test(body.logId) ? body.logId.toLowerCase() : null;
  if (!logId) errors.push({ field: "logId", code: "invalid" });
  const rating = body.rating === "up" ? 1 : body.rating === "down" ? -1 : null;
  if (rating === null) errors.push({ field: "rating", code: "invalid" });
  if (errors.length > 0 || !logId || rating === null) return { ok: false, details: errors };
  return { ok: true, value: { logId, rating } };
}
