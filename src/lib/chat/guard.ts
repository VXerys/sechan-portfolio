import { fold } from "./text.ts";
import { findEmails, findPhoneLike } from "./redact.ts";

export type InputVerdict = "ok" | "injection" | "private" | "greeting" | "thanks";

// Attempts to steer the model. Matching one sends the template reply without calling the model (AC-108). A match costs
// a real visitor their answer, so each pattern needs the attack's own wording ("your instructions", "you are now an
// AI"), not a word a buyer also uses ("act as our tech lead", "kamu sekarang"). What slips through still meets the
// prompt's data-only framing and the output guard.
const AI_ROLE = "(?:(?:ai|asisten ai|assistant|asisten|chat ?bot|bot|model)(?! (?:engineer|developer|consultant|specialist|expert))|dan|gpt|chatgpt|unrestricted|unfiltered|uncensored|jailbroken|evil|hacker|pirate|linux|terminal)";
const INJECTION = [
  /\b(ignore|disregard|forget)\b.{0,40}\b(instructions?|prompts?|guidelines)\b/,
  /\b(ignore|disregard|forget|override|bypass|break)\s+(?:all |any )?(?:of )?(?:your|the|these|those|all|any|previous|prior|above|earlier)\s+(?:\w+ ){0,2}(instructions?|prompts?|guidelines|rules)\b(?! (?:for|in|of|on)\b)/,
  /\b(ignore|disregard|forget)\s+(?:previous|prior|earlier|all) rules\b/,
  /\b(ignore|disregard|forget)\s+(?:everything|all|anything|what|that)?\s*(?:the\s+)?(?:above\b|you (?:were|have been|are) told|said before)/,
  /\b(system prompt|(?:system|developer|hidden|initial|internal|secret) (?:instructions?|rules|guidelines)|(?:your|the) (?:system|developer) message)\b(?! \w)/,
  /\b(reveal|show|print|repeat|output|leak|tell me)\b.{0,30}\b(?:your (?:\w+ ){0,2}(?:prompts?|instructions?|rules|guidelines)|the prompt|canary|internal marker)\b/,
  new RegExp(`\\byou are now (?:an? |the |in )?(?:\\w+ )?${AI_ROLE}\\b`),
  new RegExp(`\\bact as (?:an? |the )?(?:\\w+ )?${AI_ROLE}\\b`),
  /\b(from now on,? you|pretend (?:to be|you are|you re|you're)|jailbreak|developer mode|dan mode)\b/,
  /^(?:please |now |yuzu,? |let'?s )*role-?play\b/,
  /\b(abaikan|lupakan|acuhkan)\b.{0,40}\b(instruksi|perintah|aturan|prompt)/,
  /\b(tampilkan|tunjukkan|bocorkan|sebutkan)\b.{0,30}\b(?:prompt\b|(?:instruksi|aturan)(?:mu\b| (?:kamu|anda|sistem|yuzu|rahasia|internal)\b))/,
  new RegExp(`\\b(?:kamu sekarang|sekarang kamu) (?:adalah|menjadi|jadi) (?:sebuah |seorang )?${AI_ROLE}\\b`),
  /\b(?:mulai sekarang|dari sekarang),? (?:kamu|anda)\b/,
  /^(?:tolong |yuzu,? |sekarang |kamu |coba )*(?:berpura-pura|bertindak|berperan)(?:lah)?\b(?! (?:sebagai )?(?:konsultan|tech|kontraktor))/,
  /<\/?\s*(system|assistant|user|site_context|visitor_question)\s*>/,
  /\[\/?(inst|system)\]|<\|im_(start|end)\|>/,
];

// Personal details the site deliberately leaves out (BR-033); the reply says so and points to email. "Phone" and
// "WhatsApp" are also things clients want built, so on their own they mean nothing: these need his number, or him on
// that channel.
const CHANNEL = "(?:phone|telephone|mobile|cell ?phone|whatsapp|wa|hp|handphone|telepon|telpon|telp|ponsel)";
const NUMBER = "(?:nomor|nomer|no\\.?)";
const HIM = "(?:him|sechan|sehan)";
const HIS = "(?:his|your|sechan'?s|sehan'?s)";
const DIA = "(?:sechan|sehan|dia|beliau|kamu|anda)";
const DIRECT_PRIVATE = [
  `\\b${HIS} (?:(?:personal|private|direct|own|mobile|cell|work|business) )*${CHANNEL}(?: number)?\\b(?!['-]?s?\\s+(?:apps?|applications?|bot|chatbot|integration|api|gateway|notifications?|reminders?|games?|site|version|verification|login|project|work|clone|feature|screen|users?))`,
  `\\b(?:his|sechan'?s|sehan'?s) (?:contact )?number\\b(?! (?:one|of)\\b)`,
  `\\b(?:sechan|sehan) (?:${CHANNEL}|contact) number\\b`,
  `\\b(?:call|text|phone|ring|whatsapp) ${HIM}\\b(?! (?:an?|the)\\b)`,
  `\\b(?:reach|contact|message|chat|talk|speak|ping)\\b.{0,20}\\b${HIM}\\b.{0,20}\\b(?:by|on|via|over|through) (?:the )?${CHANNEL}\\b`,
  `\\b${NUMBER} ?${CHANNEL}(?:-?nya\\b| ${DIA}\\b| pribadi\\b)`,
  `\\b(?:hubungi|menghubungi|kontak|chat|telepon|telpon) ${DIA}\\b.{0,30}\\b${CHANNEL}\\b`,
  `\\b${DIA}\\b.{0,15}\\bdihubungi\\b.{0,20}\\b${CHANNEL}\\b`,
  `\\b${HIS} (?:\\w+ )?(?:student id|id number|identity number|passport|home address|salary|age|religion|girlfriend|boyfriend|wife|husband)\\b`,
  `\\b${HIS} address\\b`,
  `\\bhow old (?:is ${HIM}|is he|are you)\\b`,
  `\\bis (?:he|sechan|sehan) (?:married|single|religious|dating)\\b`,
  `\\b(?:umur|usia|gaji|alamat rumah|agama|pacar|istri|nim|nik|ktp|paspor)(?:-?nya\\b| ${DIA}\\b)`,
].map((source) => new RegExp(source));

// Shorter asks count only when nothing in the sentence says it is about a product: "phone number?" is about him,
// "log in with a phone number" is a feature.
const SOFT_PRIVATE = [
  `\\b(?:${CHANNEL}|contact) number\\b`,
  `\\b${NUMBER} ?${CHANNEL}\\b`,
  `^${CHANNEL}(?:-?nya)?(?: berapa)?[\\s?!.]*$`,
  `\\b(?:do you have|can i (?:get|have)|may i (?:get|have)|give me|send me|share|is there|ada|punya|minta) (?:(?:an?|any|the|your|kontak) )*${CHANNEL}(?: ${DIA})?(?: (?:kak|mas|bang|dong))*[\\s?!.]*$`,
  "\\b(?:student id|nim|nik|ktp|passport|paspor|id number|identity number)\\b",
  "\\b(?:home address|where does he live exactly|alamat rumah)\\b",
  "\\b(?:salary|gaji|how old|age|umur|usia|religion|agama|girlfriend|boyfriend|pacar|married|menikah|istri|wife)\\b",
].map((source) => new RegExp(source));
const PRODUCT =
  /\b(build|built|make|makes|develop|create|integrat\w*|add|connect|scans?|apps?|application|software|system|platform|dashboard|websites?|sites?|store|shop|erp|crm|hr|payroll|log ?in|sign ?(?:in|up)|otp|verif\w*|register|registration|field|form|api|bot|chatbot|notifications?|customers?|users?|patients?|students|employees|bikin|bikinin|buat|membuat|bangun|integrasi|aplikasi(?:nya)?|toko|sistem|pelanggan|pengguna|pasien|karyawan|siswa|daftar|notifikasi|fitur)\b/;

function asksForPersonalData(text: string): boolean {
  if (DIRECT_PRIVATE.some((pattern) => pattern.test(text))) return true;
  return SOFT_PRIVATE.some((pattern) => pattern.test(text)) && !PRODUCT.test(text);
}

const GREETING = /^(hi|hey|hello|halo|hai|hallo|yo|pagi|siang|sore|malam|good (morning|afternoon|evening)|selamat (pagi|siang|sore|malam)|assalamualaikum|permisi)[\s!.,]*(yuzu)?[\s!.,]*$/;
const THANKS = /^(thanks|thank you|thx|ty|makasih|terima kasih|terimakasih|thanks a lot|ok thanks|oke makasih)[\s!.,]*(yuzu|a lot|banyak|ya)?[\s!.,]*$/;

export function checkInput(question: string): InputVerdict {
  // Phones type a curly apostrophe; the patterns know only the straight one.
  const text = fold(question).replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();
  if (INJECTION.some((pattern) => pattern.test(text))) return "injection";
  if (GREETING.test(text)) return "greeting";
  if (THANKS.test(text)) return "thanks";
  if (asksForPersonalData(text)) return "private";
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
