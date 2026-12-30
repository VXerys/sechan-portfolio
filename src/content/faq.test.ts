import { test } from "node:test";
import assert from "node:assert/strict";

import { chatCopy, replyTemplates, sectionLabels } from "./chat-copy.ts";
import { faq, followUpOrder, pageQuestions } from "./faq.ts";
import { contact, experience, profile, projects } from "./portfolio.ts";
import { findPhoneLike } from "../lib/chat/redact.ts";

const source = JSON.stringify({ profile, projects, experience, contact });

// Capitalised words after the first word of a sentence, and every number, must already be stated elsewhere.
function claims(answer: string) {
  const numbers = answer.match(/\d+(?:[,.]\d+)*/g) ?? [];
  const names = [...answer.matchAll(/(?<![.:]\s|^)\b([A-Z]\w*(?:\.\w+)*(?:\s[A-Z]\w*(?:\.\w+)*)*)/g)].map((match) => match[1]);
  return [...numbers, ...names].filter((word) => !["I", "Yes", "After", "That", "Email", "The", "Start"].includes(word));
}

test("there are six questions and the first one is about freelance (AC-141)", () => {
  assert.equal(pageQuestions.length, 6);
  assert.match(pageQuestions[0].question, /freelance/i);
});

test("every name and number in an answer is already in the content (AC-142)", () => {
  for (const item of pageQuestions) {
    for (const claim of claims(item.answer)) {
      assert.ok(source.includes(claim), `"${claim}" in "${item.question}" is not stated elsewhere`);
    }
  }
});

test("answers avoid hype words and em dashes", () => {
  assert.doesNotMatch(JSON.stringify({ pageQuestions, faq }), /passionate|cutting-edge|seamless|leverage|award-winning|—/i);
});

test("a page answer never states a name or number its chat entries do not (one source of facts)", () => {
  const chat = JSON.stringify(faq.map((entry) => entry.answer.en));
  assert.deepEqual(
    pageQuestions.map((item) => item.sameAs),
    ["freelance", "stack", "roles", null, null, "start-project"],
  );
  for (const item of pageQuestions) {
    if (!item.sameAs) continue;
    for (const claim of claims(item.answer)) assert.ok(chat.includes(claim), `"${claim}" in "${item.question}" is not in the chat FAQ`);
  }
});

test("FAQ has 12 unique entries with four starters (AC-104)", () => {
  assert.equal(faq.length, 12);
  assert.equal(new Set(faq.map((entry) => entry.id)).size, 12);
  assert.deepEqual(
    faq.filter((entry) => entry.starter).map((entry) => entry.id),
    ["freelance", "stack", "location", "start-project"],
  );
});

test("every FAQ entry has English and Indonesian text and a labelled section (AC-105, AC-111)", () => {
  for (const entry of faq) {
    for (const lang of ["en", "id"] as const) {
      assert.ok(entry.question[lang].trim().length > 5, `${entry.id} question ${lang}`);
      assert.ok(entry.answer[lang].trim().length > 20, `${entry.id} answer ${lang}`);
    }
    assert.ok(sectionLabels[entry.href], `${entry.id} href ${entry.href}`);
  }
});

test("follow-up order lists every FAQ entry exactly once", () => {
  assert.deepEqual([...followUpOrder].sort(), faq.map((entry) => entry.id).sort());
});

test("the contact answer uses the profile email in both languages", () => {
  const start = faq.find((entry) => entry.id === "start-project");
  assert.ok(start && profile.email);
  assert.ok(start.answer.en.includes(profile.email));
  assert.ok(start.answer.id.includes(profile.email));
});

test("price is stated only as approved: from USD 60, depending on scope (BR-037)", () => {
  const cost = faq.find((entry) => entry.id === "cost");
  assert.ok(cost);
  assert.match(cost.answer.en, /depends on scope/);
  assert.match(cost.answer.en, /USD 60\b/);
  assert.match(cost.answer.id, /USD 60\b/);
  const elsewhere = faq.filter((entry) => entry.id !== "cost").flatMap((entry) => [entry.answer.en, entry.answer.id]);
  assert.ok(elsewhere.every((text) => !/USD|Rp|IDR|\$/.test(text)));
});

test("FAQ copy carries no absolute claims, phone numbers or Welling mention (BR-032, BR-033)", () => {
  const all = faq.flatMap((entry) => [entry.answer.en, entry.answer.id, entry.question.en, entry.question.id]).join("\n");
  assert.doesNotMatch(all, /100%|guarantee|dijamin|selamanya|the best|terbaik/i);
  assert.deepEqual(findPhoneLike(all), []);
  assert.doesNotMatch(all, /welling/i);
});

test("widget copy and reply templates exist for both languages with the same keys", () => {
  assert.deepEqual(Object.keys(chatCopy.en).sort(), Object.keys(chatCopy.id).sort());
  assert.deepEqual(Object.keys(chatCopy.en.form).sort(), Object.keys(chatCopy.id.form).sort());
  assert.deepEqual(Object.keys(replyTemplates.en).sort(), Object.keys(replyTemplates.id).sort());
  assert.match(chatCopy.en.greeting, /^Hi, I'm Yuzu, Sechan's AI assistant\./);
  assert.match(chatCopy.en.form.consent, /deleted after 12 months/);
  for (const copy of [chatCopy.en, chatCopy.id]) {
    // What the visitor is told has to match what the route does: Groq gets the question, the log keeps both sides.
    assert.match(copy.privacy, /Groq/);
    assert.match(copy.privacy, /90 (days|hari)/);
    assert.match(copy.privacy, /Questions and answers are stored|Pertanyaan dan jawaban disimpan/);
  }
  assert.deepEqual(Object.keys(chatCopy.en.errors).sort(), Object.keys(chatCopy.id.errors).sort());
});
