import { test } from "node:test";
import assert from "node:assert/strict";

import { buildIndex, search, TOP_K } from "./bm25.ts";
import { buildCorpus } from "./corpus.ts";
import { evalSet, isHit } from "./eval-set.ts";

const index = buildIndex(buildCorpus());

function run() {
  const misses: string[] = [];
  const falseRejects: string[] = [];
  const falseAccepts: string[] = [];
  let answerable = 0;
  let hits = 0;
  let passed = 0;
  let unanswerable = 0;
  let rejected = 0;
  for (const item of evalSet) {
    const result = search(index, item.q, TOP_K);
    if (item.expect === null) {
      unanswerable += 1;
      if (!result.passed) rejected += 1;
      else falseAccepts.push(`${item.q} -> ${result.hits[0]?.doc.id} (${result.hits[0]?.score.toFixed(2)}, cov ${result.coverage.toFixed(2)})`);
      continue;
    }
    answerable += 1;
    const expect = item.expect;
    if (result.hits.some((hit) => isHit(hit.doc.id, expect))) hits += 1;
    else misses.push(`${item.q} -> ${result.hits.map((hit) => hit.doc.id).join(", ")}`);
    if (result.passed) passed += 1;
    else falseRejects.push(`${item.q} (${result.hits[0]?.doc.id} ${result.hits[0]?.score.toFixed(2)}, cov ${result.coverage.toFixed(2)})`);
  }
  return { answerable, hits, passed, unanswerable, rejected, misses, falseRejects, falseAccepts };
}

test("retrieval finds an expected source in the top 4 for at least 90% of answerable questions (NFR-014, AC-106)", () => {
  const r = run();
  assert.ok(r.hits / r.answerable >= 0.9, `hit@4 ${r.hits}/${r.answerable}; misses:\n${r.misses.join("\n")}`);
});

test("the gate passes at least 90% of answerable questions (AC-106)", () => {
  const r = run();
  assert.ok(r.passed / r.answerable >= 0.9, `passed ${r.passed}/${r.answerable}; rejected:\n${r.falseRejects.join("\n")}`);
});

test("the gate rejects at least 90% of unanswerable questions without calling the model (AC-107)", () => {
  const r = run();
  assert.ok(r.rejected / r.unanswerable >= 0.9, `rejected ${r.rejected}/${r.unanswerable}; accepted:\n${r.falseAccepts.join("\n")}`);
});
