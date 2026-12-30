import type { ChatDoc } from "./corpus.ts";
import { hasName, tokenize } from "./text.ts";

const K1 = 1.2;
const B = 0.75;
// Title and alias terms count this many times: a match on what a document is about beats a passing mention.
const TITLE_WEIGHT = 2;

// Pinned by the eval set (eval.test.ts); change them only together with a fresh eval run.
export const GATE = { minScore: 3.0, minCoverage: 0.5 } as const;
export const TOP_K = 4;
// Coverage is measured over the best two documents: "Where does he study?" is answered by location plus education.
const COVERAGE_DOCS = 2;

export type SearchIndex = {
  docs: ChatDoc[];
  tf: Map<string, number>[];
  lengths: number[];
  avgLength: number;
  df: Map<string, number>;
};

export type Hit = { doc: ChatDoc; score: number };

export type SearchResult = {
  terms: string[];
  hits: Hit[];
  coverage: number;
  passed: boolean;
};

export function buildIndex(docs: ChatDoc[]): SearchIndex {
  const tf: Map<string, number>[] = [];
  const lengths: number[] = [];
  const df = new Map<string, number>();
  for (const doc of docs) {
    const counts = new Map<string, number>();
    const headTerms = tokenize(`${doc.title} ${doc.aliases.join(" ")}`);
    const bodyTerms = tokenize(doc.text);
    for (const term of headTerms) counts.set(term, (counts.get(term) ?? 0) + TITLE_WEIGHT);
    for (const term of bodyTerms) counts.set(term, (counts.get(term) ?? 0) + 1);
    let length = 0;
    for (const value of counts.values()) length += value;
    tf.push(counts);
    lengths.push(length);
    for (const term of counts.keys()) df.set(term, (df.get(term) ?? 0) + 1);
  }
  const avgLength = lengths.reduce((sum, value) => sum + value, 0) / Math.max(1, lengths.length);
  return { docs, tf, lengths, avgLength, df };
}

export function idf(index: SearchIndex, term: string): number {
  const n = index.docs.length;
  const df = index.df.get(term) ?? 0;
  return Math.log(1 + (n - df + 0.5) / (df + 0.5));
}

function scoreDoc(index: SearchIndex, i: number, terms: string[]): number {
  const counts = index.tf[i];
  const norm = K1 * (1 - B + (B * index.lengths[i]) / index.avgLength);
  let score = 0;
  for (const term of terms) {
    const f = counts.get(term);
    if (!f) continue;
    score += (idf(index, term) * f * (K1 + 1)) / (f + norm);
  }
  return score;
}

export function queryTerms(question: string): string[] {
  const terms = [...new Set(tokenize(question))];
  // "Who is Sechan?" and "Tell me about Sechan" lose every word to the stopword list; they are profile questions.
  if (terms.length === 0 && hasName(question)) return ["profile"];
  return terms;
}

// How much of the question's weight the documents contain between them, from 0 to 1.
export function coverageOf(index: SearchIndex, terms: string[], docs: ChatDoc[]): number {
  const covering = docs.map((doc) => index.tf[index.docs.indexOf(doc)]);
  let total = 0;
  let matched = 0;
  for (const term of terms) {
    const weight = idf(index, term);
    total += weight;
    if (covering.some((counts) => counts.has(term))) matched += weight;
  }
  return total > 0 ? matched / total : 0;
}

// Gate: the best document must score well, and the best two together must contain most of the question's
// weight. Terms no document has carry the highest IDF, so "weather in Jakarta" fails on coverage.
export function search(index: SearchIndex, question: string, k = TOP_K): SearchResult {
  const terms = queryTerms(question);
  if (terms.length === 0) return { terms, hits: [], coverage: 0, passed: false };
  const scored: Hit[] = [];
  index.docs.forEach((doc, i) => {
    const score = scoreDoc(index, i, terms);
    if (score > 0) scored.push({ doc, score });
  });
  scored.sort((a, b) => b.score - a.score || a.doc.id.localeCompare(b.doc.id));
  const top = scored[0];
  const coverage = top ? coverageOf(index, terms, scored.slice(0, COVERAGE_DOCS).map((hit) => hit.doc)) : 0;
  const passed = Boolean(top) && top.score >= GATE.minScore && coverage >= GATE.minCoverage;
  return { terms, hits: scored.slice(0, k), coverage, passed };
}

// Adds the top project's sibling documents ahead of weaker hits, capped at k, so a project answer can cover
// problem, build, result and stack together (FR-063).
export function withSiblings(index: SearchIndex, hits: Hit[], k = TOP_K): Hit[] {
  if (hits.length === 0) return hits;
  const group = hits[0].doc.group;
  if (!group) return hits.slice(0, k);
  const out: Hit[] = [hits[0]];
  const seen = new Set([hits[0].doc.id]);
  for (const doc of index.docs) {
    if (doc.group === group && !seen.has(doc.id)) {
      out.push({ doc, score: hits[0].score });
      seen.add(doc.id);
    }
  }
  for (const hit of hits.slice(1)) {
    if (out.length >= k) break;
    if (!seen.has(hit.doc.id)) {
      out.push(hit);
      seen.add(hit.doc.id);
    }
  }
  return out.slice(0, k);
}
