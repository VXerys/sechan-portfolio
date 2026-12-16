import { test } from "node:test";
import assert from "node:assert/strict";

import { profile, projects } from "../../content/portfolio.ts";
import type { Testimonial } from "../../content/testimonials.ts";
import { buildCorpus, plainText, siteContacts } from "./corpus.ts";
import { findPhoneLike } from "./redact.ts";

const docs = buildCorpus();

test("document ids are unique and every project has an overview and a build document", () => {
  assert.equal(new Set(docs.map((doc) => doc.id)).size, docs.length);
  for (const project of projects) {
    assert.ok(docs.some((doc) => doc.id === `project:${project.slug}`), project.slug);
    assert.ok(docs.some((doc) => doc.id === `project:${project.slug}:build`), project.slug);
  }
});

test("every source link points at an anchor the page renders (AC-106)", () => {
  const anchors = new Set(["#about", "#work", "#experience", "#capabilities", "#contact", "#testimonials", ...projects.map((p) => `#${p.slug}`)]);
  for (const doc of docs) assert.ok(anchors.has(doc.href), `${doc.id} -> ${doc.href}`);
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
  assert.ok(doc && doc.text.includes("Approved words") && doc.href === "#testimonials");
});

test("markdown links become label plus URL, and site contacts include profile and FAQ links", () => {
  assert.equal(plainText("See [x](https://a.dev/b) **now**"), "See x (https://a.dev/b) now");
  const contacts = siteContacts();
  assert.ok(contacts.urls.includes("https://github.com/VXerys"));
  assert.ok(contacts.urls.includes("https://www.instagram.com/sehanfrs_/"));
  assert.deepEqual(contacts.emails, [profile.email]);
});
