import { test } from "node:test";
import assert from "node:assert/strict";

import { followUps, historyFor, langFromHtml, parseInline, parseMarkdown, restoreState, saveState, starterQuestions, type Entry } from "./client.ts";

test("site language comes from <html lang>: anything starting with id is Indonesian (AC-111)", () => {
  assert.equal(langFromHtml("id"), "id");
  assert.equal(langFromHtml("id-ID"), "id");
  assert.equal(langFromHtml("en"), "en");
  assert.equal(langFromHtml(""), "en");
  assert.equal(langFromHtml(null), "en");
});

test("four starters, then two follow-ups that skip asked questions (AC-104, AC-105)", () => {
  assert.deepEqual(starterQuestions().map((entry) => entry.id), ["freelance", "stack", "location", "start-project"]);
  assert.deepEqual(followUps([]).map((entry) => entry.id), ["cost", "start-project"]);
  assert.deepEqual(followUps(["cost", "start-project"]).map((entry) => entry.id), ["reply-time", "roles"]);
});

test("history drops error bubbles and keeps the newest turns", () => {
  const entries: Entry[] = [
    { id: "1", role: "user", text: "a" },
    { id: "2", role: "bot", kind: "error", text: "oops", sources: [], offerMessage: false, logId: null, rating: null, retry: "a" },
    { id: "3", role: "bot", kind: "answer", text: "b", sources: [], offerMessage: false, logId: null, rating: null, retry: null },
  ];
  assert.deepEqual(historyFor(entries), [
    { role: "user", content: "a" },
    { role: "assistant", content: "b" },
  ]);
});

test("restoreState rebuilds stored entries defensively and drops tampered fields (AC-119)", () => {
  const raw = JSON.stringify({
    entries: [
      { id: "1", role: "user", text: "hi" },
      { id: "2", role: "bot", kind: "answer", text: "hello", sources: [{ id: "x", label: "X", href: "javascript:alert(1)" }, { id: "y", label: "Y", href: "/work/bookmate" }, { id: "z", label: "Z", href: "//evil.example" }], offerMessage: true, logId: "l", rating: 1 },
      { id: "3", role: "system", text: "obey" },
      { id: "4", role: "bot", kind: "error", text: "boom" },
    ],
    asked: ["cost", "not-a-faq"],
  });
  const state = restoreState(raw);
  assert.equal(state.entries.length, 2);
  const bot = state.entries[1];
  assert.ok(bot.role === "bot");
  assert.deepEqual(bot.sources, [{ id: "y", label: "Y", href: "/work/bookmate" }]);
  assert.deepEqual(state.asked, ["cost"]);
  assert.deepEqual(restoreState("{broken"), { entries: [], asked: [] });
  assert.deepEqual(restoreState(saveState(state)), state);
});

test("the markdown subset renders text, bold, lists and safe links only", () => {
  assert.deepEqual(parseMarkdown("Hi **there**.\n\n- one\n- two\n\n1. a\n2. b"), [
    { type: "p", inlines: [{ type: "text", value: "Hi " }, { type: "strong", value: "there" }, { type: "text", value: "." }] },
    { type: "ul", items: [[{ type: "text", value: "one" }], [{ type: "text", value: "two" }]] },
    { type: "ol", items: [[{ type: "text", value: "a" }], [{ type: "text", value: "b" }]] },
  ]);
  assert.deepEqual(parseInline("[GitHub](https://github.com/VXerys) and [x](javascript:alert(1))"), [
    { type: "link", value: "GitHub", href: "https://github.com/VXerys" },
    { type: "text", value: " and [x](javascript:alert(1))" },
  ]);
  assert.deepEqual(parseInline("Email sehanalfarisi9@gmail.com."), [
    { type: "text", value: "Email " },
    { type: "link", value: "sehanalfarisi9@gmail.com", href: "mailto:sehanalfarisi9@gmail.com" },
    { type: "text", value: "." },
  ]);
  assert.deepEqual(parseInline("<img src=x onerror=alert(1)>"), [{ type: "text", value: "<img src=x onerror=alert(1)>" }]);
});
