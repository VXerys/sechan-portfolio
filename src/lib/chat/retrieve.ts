import { projectNames } from "./aliases.ts";
import { coverageOf, GATE, queryTerms, search, TOP_K, withSiblings, type Hit, type SearchIndex, type SearchResult } from "./bm25.ts";
import type { HistoryItem } from "./prompt.ts";
import { fold } from "./text.ts";

const NAMES = new RegExp(`\\b(?:${Object.values(projectNames).flat().join("|")})\\b`);
// Words that point at something said earlier. "-nya" is Indonesian for "its" ("hasilnya"); "hari ini" only means today.
const REFERS_BACK =
  /\b(?:it|its|that|this|these|those|they|them|their|itu|tersebut|lanjut|lanjutkan|terus)\b|\bthe (?:client|project|app|system|website|site|team|problem|results?|outcome)\b|(?<!\b(?:hari|saat|minggu|bulan|tahun) )\bini\b|\p{L}{3,}nya\b/u;

export function namesProject(text: string): boolean {
  return NAMES.test(fold(text));
}

function leansOnHistory(question: string): boolean {
  return !namesProject(question) && (REFERS_BACK.test(fold(question)) || queryTerms(question).length === 0);
}

// The visitor's latest turn that says what the talk is about. "Tell me more" and "Is it live?" are passed over, so a
// chain of follow-ups keeps its subject.
function subjectTurn(history: HistoryItem[]): string | null {
  const turns = history.filter((item) => item.role === "user").map((item) => item.content);
  return turns.findLast((turn) => queryTerms(turn).length > 0 && !leansOnHistory(turn)) ?? null;
}

function mix(first: Hit[], second: Hit[]): Hit[] {
  const half = TOP_K / 2;
  const seen = new Set<string>();
  return [...first.slice(0, half), ...second.slice(0, half), ...first.slice(half), ...second.slice(half)]
    .filter((hit) => !seen.has(hit.doc.id) && seen.add(hit.doc.id))
    .slice(0, TOP_K);
}

export type Retrieval = { hits: Hit[]; topScore: number | null; passed: boolean };

function alone(index: SearchIndex, result: SearchResult): Retrieval {
  return { hits: result.passed ? withSiblings(index, result.hits) : result.hits, topScore: result.hits[0]?.score ?? null, passed: result.passed };
}

// Documents for one question. A question that names no project is searched together with the turn that set the subject,
// so "How long did that take?" finds the clinic system it is about.
export function retrieve(index: SearchIndex, question: string, history: HistoryItem[]): Retrieval {
  const own = search(index, question);
  if (namesProject(question)) return alone(index, own);
  const subject = subjectTurn(history);
  const before = subject ? search(index, subject) : null;
  if (!subject || !before?.passed) return alone(index, own);

  const joined = withSiblings(index, search(index, `${subject}\n${question}`).hits);
  const leans = leansOnHistory(question);
  // The earlier subject alone must not carry an unrelated question past the gate: "What's the weather in Jakarta?" after
  // a project question neither points back nor shares its words with that project.
  const subjectDocs = withSiblings(index, before.hits.slice(0, 1)).map((hit) => hit.doc);
  const related = leans || coverageOf(index, own.terms, subjectDocs) >= GATE.minCoverage;
  if (!own.passed && !related) return alone(index, own);
  // A question that stands by itself ("How much does a website cost?") keeps its own documents in front.
  const hits = own.passed && !leans ? mix(withSiblings(index, own.hits), joined) : own.passed ? mix(joined, own.hits) : joined;
  return { hits, topScore: hits[0]?.score ?? null, passed: true };
}
