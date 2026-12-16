import { test } from "node:test";
import assert from "node:assert/strict";

import { contact, experience, faq, profile, projects } from "./portfolio.ts";

const source = JSON.stringify({ profile, projects, experience, contact });

// Capitalised words after the first word of a sentence, and every number, must already be stated elsewhere.
function claims(answer: string) {
  const numbers = answer.match(/\d+(?:[,.]\d+)*/g) ?? [];
  const names = [...answer.matchAll(/(?<![.:]\s|^)\b([A-Z]\w*(?:\.\w+)*(?:\s[A-Z]\w*(?:\.\w+)*)*)/g)].map((match) => match[1]);
  return [...numbers, ...names].filter((word) => !["I", "Yes", "After", "That", "Email", "The", "Start"].includes(word));
}

test("there are six questions and the first one is about freelance (AC-141)", () => {
  assert.equal(faq.length, 6);
  assert.match(faq[0].question, /freelance/i);
});

test("every name and number in an answer is already in the content (AC-142)", () => {
  for (const item of faq) {
    for (const claim of claims(item.answer)) {
      assert.ok(source.includes(claim), `"${claim}" in "${item.question}" is not stated elsewhere`);
    }
  }
});

test("answers avoid hype words and em dashes", () => {
  assert.doesNotMatch(JSON.stringify(faq), /passionate|cutting-edge|seamless|leverage|award-winning|—/i);
});
