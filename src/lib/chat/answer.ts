import type { Lang } from "../../content/faq.ts";
import { replyTemplates } from "../../content/chat-copy.ts";
import { search, withSiblings, type SearchIndex } from "./bm25.ts";
import type { ChatDoc } from "./corpus.ts";
import { checkAnswer, checkInput } from "./guard.ts";
import type { LlmResult } from "./groq.ts";
import { buildMessages, parseModelAnswer, systemRules, type ChatMessage, type HistoryItem } from "./prompt.ts";
import { detectLanguage, tokenize } from "./text.ts";

export type AnswerStatus = "answered" | "not_found" | "off_topic" | "refused" | "private" | "small_talk" | "fallback";
export type SourceView = { id: string; label: string; href: string };

export type AnswerOutcome = {
  status: AnswerStatus;
  answer: string;
  sources: SourceView[];
  offerMessage: boolean;
  replyLanguage: Lang;
  retrievedIds: string[];
  topScore: number | null;
  llm: LlmResult | null;
  guardReason: string | null;
};

export type AnswerDeps = {
  index: SearchIndex;
  canary: string;
  allowedUrls: string[];
  allowedEmails: string[];
  // Reserves a slot in the global model budget; false means the day's budget is spent.
  reserveModelCall: () => Promise<boolean>;
  callModel: (messages: ChatMessage[]) => Promise<LlmResult>;
};

export class BudgetExhausted extends Error {
  constructor() {
    super("budget_exhausted");
    this.name = "BudgetExhausted";
  }
}

const MAX_SOURCES = 3;
// Questions about hiring, price or contact end with the "Leave a message" offer even when answered.
const CONTACT_INTENT = new Set(["hire", "freelance", "cost", "contact", "start", "reply", "project", "internship"]);

function privateReply(lang: Lang, email: string): string {
  return lang === "id"
    ? `Sechan tidak mencantumkan data pribadi seperti nomor telepon, nomor identitas, atau alamat rumah di situs ini. Kamu bisa menghubunginya lewat email ${email} atau meninggalkan pesan di sini.`
    : `Sechan keeps personal details such as phone numbers, ID numbers and his home address off this site. You can reach him by email at ${email} or leave him a message here.`;
}

export function toSources(docs: ChatDoc[]): SourceView[] {
  const seen = new Set<string>();
  const out: SourceView[] = [];
  for (const doc of docs) {
    if (seen.has(doc.href)) continue;
    seen.add(doc.href);
    out.push({ id: doc.id, label: doc.label, href: doc.href });
    if (out.length >= MAX_SOURCES) break;
  }
  return out;
}

export async function answerQuestion(
  input: { question: string; history: HistoryItem[]; locale: Lang },
  deps: AnswerDeps,
): Promise<AnswerOutcome> {
  const replyLanguage = detectLanguage(input.question) ?? input.locale;
  const templates = replyTemplates[replyLanguage];
  const base = { replyLanguage, retrievedIds: [] as string[], topScore: null, llm: null, guardReason: null };

  const verdict = checkInput(input.question);
  if (verdict === "injection") {
    return { ...base, status: "refused", answer: templates.offTopic, sources: [], offerMessage: false };
  }
  if (verdict === "greeting" || verdict === "thanks") {
    return {
      ...base,
      status: "small_talk",
      answer: verdict === "greeting" ? templates.greeting : templates.thanks,
      sources: [],
      offerMessage: verdict === "thanks",
    };
  }
  if (verdict === "private") {
    return { ...base, status: "private", answer: privateReply(replyLanguage, deps.allowedEmails[0] ?? ""), sources: [], offerMessage: true };
  }

  const result = search(deps.index, input.question);
  const topScore = result.hits[0]?.score ?? null;
  if (!result.passed) {
    return {
      ...base,
      status: "not_found",
      answer: templates.notFound,
      sources: [],
      offerMessage: true,
      retrievedIds: result.hits.map((hit) => hit.doc.id),
      topScore,
    };
  }

  const hits = withSiblings(deps.index, result.hits);
  const docs = hits.map((hit) => hit.doc);
  const retrievedIds = docs.map((doc) => doc.id);
  if (!(await deps.reserveModelCall())) throw new BudgetExhausted();

  const canary = deps.canary;
  const messages = buildMessages({ question: input.question, history: input.history, docs, replyLanguage, canary });
  const llm = await deps.callModel(messages);
  const parsed = parseModelAnswer(llm.content);
  const withRetrieval = { ...base, retrievedIds, topScore, llm };
  const intent = tokenize(input.question).some((term) => CONTACT_INTENT.has(term));

  if (!parsed) {
    return { ...withRetrieval, status: "fallback", answer: templates.fallback, sources: toSources(docs.slice(0, 2)), offerMessage: true, guardReason: "bad_json" };
  }
  if (parsed.status === "not_found") {
    return { ...withRetrieval, status: "not_found", answer: templates.notFound, sources: [], offerMessage: true };
  }
  if (parsed.status === "off_topic") {
    return { ...withRetrieval, status: "off_topic", answer: templates.offTopic, sources: [], offerMessage: false };
  }

  const byId = new Map(docs.map((doc) => [doc.id, doc]));
  const cited = parsed.sources.map((id) => byId.get(id)).filter((doc): doc is ChatDoc => Boolean(doc));
  const sources = toSources(cited.length > 0 ? cited : docs.slice(0, 2));
  const verdictOut = checkAnswer(parsed.answer, {
    canary,
    rules: systemRules(replyLanguage),
    contextText: docs.map((doc) => `${doc.title} ${doc.text}`).join("\n"),
    question: input.question,
    allowedUrls: deps.allowedUrls,
    allowedEmails: deps.allowedEmails,
  });
  if (!verdictOut.ok) {
    return { ...withRetrieval, status: "fallback", answer: templates.fallback, sources: toSources(docs.slice(0, 2)), offerMessage: true, guardReason: verdictOut.reason };
  }
  return { ...withRetrieval, status: "answered", answer: parsed.answer, sources, offerMessage: intent };
}
