import { test } from "node:test";
import assert from "node:assert/strict";

import { projects } from "../../content/portfolio.ts";
import { projectNames } from "./aliases.ts";
import { buildIndex, search } from "./bm25.ts";
import { buildCorpus } from "./corpus.ts";
import { evalSet, isHit } from "./eval-set.ts";
import type { HistoryItem } from "./prompt.ts";
import { namesProject, retrieve } from "./retrieve.ts";

const index = buildIndex(buildCorpus());

function talk(...turns: string[]): HistoryItem[] {
  return turns.flatMap((content) => [
    { role: "user" as const, content },
    { role: "assistant" as const, content: "An earlier answer." },
  ]);
}

const ids = (question: string, history: HistoryItem[]) => retrieve(index, question, history).hits.map((hit) => hit.doc.id);
const CLINIC = "project:clinic-information-system";

test("every project has names that identify it", () => {
  assert.deepEqual(Object.keys(projectNames).sort(), projects.map((project) => project.slug).sort());
  for (const project of projects) assert.ok(namesProject(`Tell me about ${project.title}`), project.title);
});

test("follow-ups keep the project they are about, in English and Indonesian (AC-106)", () => {
  for (const question of [
    "Tell me more",
    "Is it live?",
    "How long did that take?",
    "What was the result?",
    "Which stack did he use for that?",
    "Who was the client?",
    "What did the client say?",
    "What was his role?",
    "Hasilnya apa?",
    "Lanjutkan",
    "Itu sudah dipakai belum?",
    "Berapa lama pengerjaannya?",
  ]) {
    const result = retrieve(index, question, talk("Tell me about the clinic system"));
    assert.equal(result.passed, true, question);
    assert.ok(result.hits.some((hit) => hit.doc.id.startsWith(CLINIC)), `${question} -> ${result.hits.map((hit) => hit.doc.id).join(", ")}`);
  }
});

test("a chain of follow-ups does not lose the subject on the way", () => {
  const found = ids("Is it live?", talk("What is BookMate?", "Tell me more", "How long did that take?"));
  assert.ok(found[0].startsWith("project:bookmate"), found.join(", "));
});

test("a question that names another project leaves the previous one behind", () => {
  const found = ids("What is Fluxa?", talk("Tell me about the clinic system"));
  assert.ok(found[0].startsWith("project:fluxa"));
  assert.ok(found.every((id) => !id.startsWith(CLINIC)), found.join(", "));
});

test("a question that stands by itself still finds its own answer first", () => {
  assert.equal(ids("How much does a website cost?", talk("Tell me about the clinic system"))[0], "faq:cost");
  assert.equal(ids("How fast does he reply?", talk("Tell me about the clinic system", "Is it live?"))[0], "faq:reply-time");
});

test("the earlier subject does not carry an unrelated question past the gate (AC-107)", () => {
  for (const question of ["What's the weather in Jakarta today?", "Who won the World Cup in 2022?", "Explain quantum computing", "Berapa harga bitcoin hari ini?", "How old is he?"]) {
    assert.equal(retrieve(index, question, talk("Tell me about the clinic system")).passed, false, question);
  }
});

test("a follow-up with nothing before it, or only unknown questions, is still not found", () => {
  assert.equal(retrieve(index, "Tell me more", []).passed, false);
  assert.equal(retrieve(index, "Tell me more", talk("What's the weather in Jakarta today?")).passed, false);
});

test("an earlier turn never costs an answerable question its sources (NFR-014)", () => {
  const answerable = evalSet.filter((item) => item.expect !== null);
  const misses = answerable.filter((item) => {
    const result = retrieve(index, item.q, talk("Tell me about Marketiv"));
    return !result.passed || !result.hits.some((hit) => isHit(hit.doc.id, item.expect ?? []));
  });
  assert.ok(misses.length / answerable.length <= 0.1, misses.map((item) => `${item.q} -> ${ids(item.q, talk("Tell me about Marketiv")).join(", ")}`).join("\n"));
});

test("without history, retrieval is the plain search", () => {
  for (const item of evalSet) assert.equal(retrieve(index, item.q, []).passed, search(index, item.q).passed, item.q);
});
