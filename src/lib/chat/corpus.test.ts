import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { sectionLabels } from "../../content/chat-copy.ts";
import { pageQuestions } from "../../content/faq.ts";
import { achievements, profile, projects } from "../../content/portfolio.ts";
import type { Testimonial } from "../../content/testimonials.ts";
import { buildCorpus, plainText, siteContacts } from "./corpus.ts";
import { findPhoneLike } from "./redact.ts";

const docs = buildCorpus();

// Ids the sections actually render, read from their source, so renaming a section fails here and not in the chat.
function sectionIds(): Set<string> {
  const dir = fileURLToPath(new URL("../../components/sections", import.meta.url));
  const source = readdirSync(dir).map((name) => readFileSync(join(dir, name), "utf8")).join("\n");
  return new Set([...source.matchAll(/<Scene\b[^>]*?\sid="([a-z-]+)"/g)].map((match) => match[1]));
}

test("document ids are unique and every project has an overview and a build document", () => {
  assert.equal(new Set(docs.map((doc) => doc.id)).size, docs.length);
  for (const project of projects) {
    assert.ok(docs.some((doc) => doc.id === `project:${project.slug}`), project.slug);
    assert.ok(docs.some((doc) => doc.id === `project:${project.slug}:build`), project.slug);
  }
});

test("every source link opens a real section or case study, from any page (AC-106)", () => {
  const sections = sectionIds();
  const opens = (href: string) => {
    const slug = /^\/work\/([a-z0-9-]+)$/.exec(href)?.[1];
    return slug ? projects.some((project) => project.slug === slug) : href.startsWith("/#") && sections.has(href.slice(2));
  };
  for (const doc of docs) assert.ok(opens(doc.href), `${doc.id} -> ${doc.href}`);
  for (const href of Object.keys(sectionLabels)) assert.ok(opens(href), href);
});

test("page-only questions reach the chat once, achievements kept off the page never do", () => {
  const inChat = (title: string, prefix: string) => docs.filter((doc) => doc.id.startsWith(prefix) && doc.title === title).length;
  for (const item of pageQuestions) assert.equal(inChat(item.question, "question:"), item.sameAs ? 0 : 1, item.question);
  for (const item of achievements) assert.equal(inChat(item.title, "achievement:"), item.shown ? 1 : 0, item.title);
});

test("the corpus holds no private data: only the public email, no phone or ID-like numbers (BR-030, BR-033)", () => {
  const text = docs.map((doc) => `${doc.title} ${doc.text}`).join("\n");
  const emails = new Set(text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? []);
  assert.deepEqual([...emails], [profile.email]);
  assert.deepEqual(findPhoneLike(text), [], "phone or ID-like number");
});

test("testimonials without a consent date never enter the corpus", () => {
  const pending: Testimonial = {
    quote: "Great work",
    language: "en",
    translation: null,
    attribution: { showName: false, label: "A clinic owner" },
    projectSlug: "clinic-information-system",
    excerpt: null,
    consentDate: null,
  };
  const approved: Testimonial = { ...pending, quote: "Approved words", consentDate: "2026-12-01" };
  const withPending = buildCorpus([pending]);
  assert.ok(!withPending.some((doc) => doc.id.startsWith("testimonial:")));
  const withApproved = buildCorpus([approved]);
  const doc = withApproved.find((entry) => entry.id.startsWith("testimonial:"));
  assert.ok(doc && doc.text.includes("Approved words") && doc.href === "/#testimonials");
});

test("markdown links become label plus URL, and site contacts include profile and FAQ links", () => {
  assert.equal(plainText("See [x](https://a.dev/b) **now**"), "See x (https://a.dev/b) now");
  const contacts = siteContacts();
  assert.ok(contacts.urls.includes("https://github.com/VXerys"));
  assert.ok(contacts.urls.includes("https://www.instagram.com/sehanfrs_/"));
  assert.deepEqual(contacts.emails, [profile.email]);
});
