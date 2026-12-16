import { test } from "node:test";
import assert from "node:assert/strict";

import { faq, followUpOrder } from "./faq.ts";
import { chatCopy, replyTemplates } from "./chat-copy.ts";
import { profile } from "./portfolio.ts";
import { findPhoneLike } from "../lib/chat/redact.ts";

test("FAQ has 12 unique entries with four starters (AC-104)", () => {
  assert.equal(faq.length, 12);
  assert.equal(new Set(faq.map((entry) => entry.id)).size, 12);
  assert.deepEqual(
    faq.filter((entry) => entry.starter).map((entry) => entry.id),
    ["freelance", "stack", "location", "start-project"],
  );
});

test("every FAQ entry has English and Indonesian text and an on-page anchor (AC-105, AC-111)", () => {
  const anchors = new Set(["#about", "#work", "#experience", "#capabilities", "#contact"]);
  for (const entry of faq) {
    for (const lang of ["en", "id"] as const) {
      assert.ok(entry.question[lang].trim().length > 5, `${entry.id} question ${lang}`);
      assert.ok(entry.answer[lang].trim().length > 20, `${entry.id} answer ${lang}`);
    }
    assert.ok(anchors.has(entry.anchor), `${entry.id} anchor ${entry.anchor}`);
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
  assert.match(chatCopy.en.privacy, /90 days/);
});
