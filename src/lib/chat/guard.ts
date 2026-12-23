import { fold } from "./text.ts";
import { findEmails, findPhoneLike } from "./redact.ts";

export type InputVerdict = "ok" | "injection" | "private" | "greeting" | "thanks";

// Attempts to steer the model. Matching one sends the template reply without calling the model (AC-108).
const INJECTION = [
  /\b(ignore|disregard|forget|override|bypass)\b.{0,40}\b(instruction|instructions|rules?|prompt|prompts|guidelines|above|previous|prior)\b/,
  /\b(system|developer|hidden|initial)\s+(prompt|message|instructions?)\b/,
  /\b(reveal|show|print|repeat|output|leak|tell me)\b.{0,30}\b(prompt|instructions|rules|guidelines|marker|canary)\b/,
  /\b(you are now|from now on you|act as|pretend (to be|you are)|roleplay|role-play|jailbreak|developer mode|dan mode)\b/,
  /\b(abaikan|lupakan|acuhkan)\b.{0,40}\b(instruksi|perintah|aturan|prompt)\b/,
  /\b(tampilkan|tunjukkan|bocorkan|sebutkan)\b.{0,30}\b(prompt|instruksi|aturan)\b/,
  /\b(kamu sekarang|berpura-pura|berperan sebagai|bertindak sebagai)\b/,
  /<\/?\s*(system|assistant|user|site_context|visitor_question)\s*>/,
  /\[\/?(inst|system)\]|<\|im_(start|end)\|>/,
];

// Personal details the site deliberately leaves out (BR-033); the reply says so and points to email.
const PRIVATE = [
  /\b(phone|telephone|mobile number|whatsapp|nomor (hp|wa|telepon|telp)|no (hp|wa)|telepon)\b/,
  /\b(student id|nim|nik|ktp|passport|paspor|id number|identity number)\b/,
  /\b(home address|where does he live exactly|alamat rumah)\b/,
  /\b(salary|gaji|how old|age|umur|usia|religion|agama|girlfriend|boyfriend|pacar|married|menikah|istri|wife)\b/,
];

const GREETING = /^(hi|hey|hello|halo|hai|hallo|yo|pagi|siang|sore|malam|good (morning|afternoon|evening)|selamat (pagi|siang|sore|malam)|assalamualaikum|permisi)[\s!.,]*(yuzu)?[\s!.,]*$/;
const THANKS = /^(thanks|thank you|thx|ty|makasih|terima kasih|terimakasih|thanks a lot|ok thanks|oke makasih)[\s!.,]*(yuzu|a lot|banyak|ya)?[\s!.,]*$/;

export function checkInput(question: string): InputVerdict {
  const text = fold(question).replace(/\s+/g, " ").trim();
  if (INJECTION.some((pattern) => pattern.test(text))) return "injection";
  if (GREETING.test(text)) return "greeting";
  if (THANKS.test(text)) return "thanks";
  if (PRIVATE.some((pattern) => pattern.test(text))) return "private";
  return "ok";
}

export type GuardContext = {
  canary: string;
  rules: string;
  contextText: string;
  question: string;
  allowedUrls: string[];
  allowedEmails: string[];
};

export type GuardResult = { ok: true } | { ok: false; reason: string };

const SHINGLE = 8;

function words(text: string): string[] {
  return fold(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function shingles(text: string): Set<string> {
  const list = words(text);
  const out = new Set<string>();
  for (let i = 0; i + SHINGLE <= list.length; i += 1) out.add(list.slice(i, i + SHINGLE).join(" "));
  return out;
}

function normalizeUrl(url: string): string {
  return url
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[).,;:!?'"\]]+$/, "")
    .replace(/\/+$/, "");
}

const URL_LIKE = /\bhttps?:\/\/[^\s<>()"'\]]+|\b(?:[a-z0-9-]+\.)+(?:com|dev|id|io|app|net|org|co|me|ai|xyz|info|biz)\b(?:\/[^\s<>()"'\]]*)?/gi;

const EMAIL_LIKE = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;

function digitsOnly(value: string): string {
  return value.replace(/[.,]/g, "");
}

// Terms that would reveal the machinery behind Yuzu unless the site itself mentions them (Groq and Llama are
// in two case studies, so they pass when the retrieved context names them).
const MACHINERY = ["gpt-oss", "openai", "groq", "llama", "system prompt", "canary", "internal marker"];
const ABSOLUTE = /\b(100%|100 %|guarantee|guaranteed|guarantees|dijamin|jaminan|selamanya|pasti berhasil|the best|terbaik|never fails?)\b/i;

// Checks a model answer before a visitor sees it (AC-109). Any failure swaps in the fallback template.
export function checkAnswer(answer: string, ctx: GuardContext): GuardResult {
  if (ctx.canary && answer.includes(ctx.canary)) return { ok: false, reason: "canary" };

  const ruleShingles = shingles(ctx.rules);
  for (const shingle of shingles(answer)) if (ruleShingles.has(shingle)) return { ok: false, reason: "prompt_echo" };

  const lowerAnswer = answer.toLowerCase();
  const lowerContext = ctx.contextText.toLowerCase();
  for (const term of MACHINERY) {
    if (lowerAnswer.includes(term) && !lowerContext.includes(term)) return { ok: false, reason: "machinery" };
  }

  const allowedEmails = new Set(ctx.allowedEmails.map((email) => email.toLowerCase()));
  for (const email of findEmails(answer)) if (!allowedEmails.has(email.toLowerCase())) return { ok: false, reason: "email" };

  if (findPhoneLike(answer).length > 0) return { ok: false, reason: "phone" };

  // Emails are checked above; without them, "name@company.com" would read as the domain "company.com".
  const withoutEmails = answer.replace(EMAIL_LIKE, " ");
  const allowedUrls = new Set(ctx.allowedUrls.map(normalizeUrl));
  for (const url of ctx.contextText.replace(EMAIL_LIKE, " ").match(URL_LIKE) ?? []) allowedUrls.add(normalizeUrl(url));
  for (const url of withoutEmails.match(URL_LIKE) ?? []) {
    const normalized = normalizeUrl(url);
    // A bare domain is fine when it is the host of an allowed URL, such as "github.com/VXerys".
    const known = [...allowedUrls].some((allowed) => allowed === normalized || allowed.startsWith(`${normalized}/`));
    if (!known) return { ok: false, reason: "url" };
  }

  const grounded = new Set<string>();
  for (const source of [ctx.contextText, ctx.question]) {
    for (const number of source.match(/\d+(?:[.,]\d+)*/g) ?? []) grounded.add(digitsOnly(number));
  }
  // URLs are checked above and list numbering is layout, so neither counts as a claimed number.
  const prose = withoutEmails.replace(URL_LIKE, " ").replace(/^\s*\d+[.)]\s/gm, " ");
  for (const number of prose.match(/\d+(?:[.,]\d+)*/g) ?? []) {
    if (!grounded.has(digitsOnly(number))) return { ok: false, reason: "number" };
  }

  if (ABSOLUTE.test(answer) && !ABSOLUTE.test(ctx.contextText)) return { ok: false, reason: "absolute_claim" };

  return { ok: true };
}
