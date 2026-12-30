// Browser-safe chat logic: no Node APIs and no server modules, so the widget can import it.
import { faq, followUpOrder, type FaqEntry, type Lang } from "../../content/faq.ts";

export type Source = { id: string; label: string; href: string };

export type Entry =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "bot";
      kind: "faq" | "answer" | "error";
      text: string;
      status?: string;
      sources: Source[];
      offerMessage: boolean;
      logId: string | null;
      rating: 1 | -1 | null;
      retry: string | null;
    };

export type ChatState = { entries: Entry[]; asked: string[] };

// randomUUID exists only on https and localhost. A phone testing over http on the local network still has
// getRandomValues, and the server rejects a conversation id that is not a real UUID.
export function newId(source: { getRandomValues: (bytes: Uint8Array<ArrayBuffer>) => unknown; randomUUID?: () => string } = crypto): string {
  if (source.randomUUID) return source.randomUUID();
  const bytes = new Uint8Array(16);
  source.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join("-");
}

export const STORAGE_KEY = "yuzu:v1";
const MAX_ENTRIES = 40;

export function langFromHtml(lang: string | null | undefined): Lang {
  return lang?.toLowerCase().startsWith("id") ? "id" : "en";
}

export function starterQuestions(): FaqEntry[] {
  return faq.filter((entry) => entry.starter);
}

// The next questions a client usually has, skipping any already asked, so the chat moves toward a brief.
export function followUps(asked: string[], count = 2): FaqEntry[] {
  const seen = new Set(asked);
  const out: FaqEntry[] = [];
  for (const id of followUpOrder) {
    if (seen.has(id)) continue;
    const entry = faq.find((item) => item.id === id);
    if (entry) out.push(entry);
    if (out.length >= count) break;
  }
  return out;
}

// History sent with a question: plain turns only, newest last, never error bubbles.
export function historyFor(entries: Entry[], max = 8): { role: "user" | "assistant"; content: string }[] {
  return entries
    .filter((entry) => entry.role === "user" || entry.kind !== "error")
    .slice(-max)
    .map((entry) => ({ role: entry.role === "user" ? ("user" as const) : ("assistant" as const), content: entry.text.slice(0, 2000) }));
}

// Sources only ever point at a home page section or a case study, so nothing else is allowed into an href.
const SITE_HREF = /^\/(?:#[a-z0-9-]+|work\/[a-z0-9-]+)$/;

export function isSource(value: unknown): value is Source {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string" && typeof item.label === "string" && typeof item.href === "string" && SITE_HREF.test(item.href);
}

// Session storage is writable by anything on the page, so stored entries are rebuilt field by field.
export function restoreState(raw: string | null): ChatState {
  const empty: ChatState = { entries: [], asked: [] };
  if (!raw) return empty;
  try {
    const data = JSON.parse(raw) as { entries?: unknown; asked?: unknown };
    const entries: Entry[] = [];
    for (const item of Array.isArray(data.entries) ? data.entries.slice(-MAX_ENTRIES) : []) {
      if (!item || typeof item !== "object") continue;
      const e = item as Record<string, unknown>;
      if (typeof e.id !== "string" || typeof e.text !== "string" || e.text.length > 4000) continue;
      if (e.role === "user") entries.push({ id: e.id, role: "user", text: e.text });
      else if (e.role === "bot" && (e.kind === "faq" || e.kind === "answer")) {
        entries.push({
          id: e.id,
          role: "bot",
          kind: e.kind,
          text: e.text,
          status: typeof e.status === "string" ? e.status : undefined,
          sources: Array.isArray(e.sources) ? e.sources.filter(isSource).slice(0, 3) : [],
          offerMessage: e.offerMessage === true,
          logId: typeof e.logId === "string" ? e.logId : null,
          rating: e.rating === 1 || e.rating === -1 ? e.rating : null,
          retry: null,
        });
      }
    }
    const asked = Array.isArray(data.asked) ? data.asked.filter((id): id is string => typeof id === "string" && faq.some((f) => f.id === id)) : [];
    return { entries, asked };
  } catch {
    return empty;
  }
}

export function saveState(state: ChatState): string {
  return JSON.stringify({ entries: state.entries.filter((entry) => entry.role === "user" || entry.kind !== "error").slice(-MAX_ENTRIES), asked: state.asked });
}

export type Inline = { type: "text"; value: string } | { type: "strong"; value: string } | { type: "link"; value: string; href: string };
export type Block = { type: "p"; inlines: Inline[] } | { type: "ul" | "ol"; items: Inline[][] };

const INLINE = /\*\*([^*]+)\*\*|\[([^\]]+)\]\((https:\/\/[^)\s]+)\)|(https:\/\/[^\s<>()]+[^\s<>().,;:!?'"])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0;
    if (index > last) out.push({ type: "text", value: text.slice(last, index) });
    if (match[1]) out.push({ type: "strong", value: match[1] });
    else if (match[2] && match[3]) out.push({ type: "link", value: match[2], href: match[3] });
    else if (match[4]) out.push({ type: "link", value: match[4].replace(/^https:\/\/(www\.)?/, ""), href: match[4] });
    else if (match[5]) out.push({ type: "link", value: match[5], href: `mailto:${match[5]}` });
    last = index + match[0].length;
  }
  if (last < text.length) out.push({ type: "text", value: text.slice(last) });
  return out;
}

// A deliberately small Markdown subset rendered as React text nodes, never as HTML: paragraphs, "- " and
// "1. " lists, **bold**, and https links. In-site links appear only as source chips.
export function parseMarkdown(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.replace(/\r\n?/g, "\n").split(/\n{2,}/)) {
    const lines = chunk.split("\n").map((line) => line.trim()).filter(Boolean);
    if (lines.length === 0) continue;
    let paragraph: string[] = [];
    let list: { type: "ul" | "ol"; items: Inline[][] } | null = null;
    const flushParagraph = () => {
      if (paragraph.length > 0) blocks.push({ type: "p", inlines: parseInline(paragraph.join(" ")) });
      paragraph = [];
    };
    const flushList = () => {
      if (list) blocks.push(list);
      list = null;
    };
    for (const line of lines) {
      const bullet = /^[-*•]\s+(.*)$/.exec(line);
      const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
      const item = bullet?.[1] ?? numbered?.[1];
      if (item !== undefined) {
        const type = bullet ? "ul" : "ol";
        flushParagraph();
        if (!list || list.type !== type) {
          flushList();
          list = { type, items: [] };
        }
        list.items.push(parseInline(item));
      } else {
        flushList();
        paragraph.push(line);
      }
    }
    flushParagraph();
    flushList();
  }
  return blocks;
}
