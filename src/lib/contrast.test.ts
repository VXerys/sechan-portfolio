import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { contrast } from "./contrast.ts";

const css = readFileSync(fileURLToPath(new URL("../app/globals.css", import.meta.url)), "utf8");
const token = (name: string) => {
  const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i"));
  assert.ok(match, `token --color-${name} is defined`);
  return match[1];
};

// Text on surface pairs the page uses for body copy (design.md, colour roles).
const BODY_PAIRS: Array<[string, string]> = [
  ["ink", "cream"],
  ["ink", "paper"],
  ["ink", "blush"],
  ["ink", "sand"],
  ["ink", "oat"],
  ["muted", "cream"],
  ["muted", "paper"],
  ["ink-soft", "yellow"],
  ["ink", "orange"],
  ["ink", "yellow"],
  ["paper", "espresso"],
  ["warm", "espresso"],
  ["warm", "raised"],
  ["yellow", "espresso"],
  ["paper", "ink"],
];

// Under 4.5:1, so only for display text of 24 px and up (BR-020).
const LARGE_ONLY: Array<[string, string]> = [
  ["orange-text", "cream"],
  ["orange-text", "paper"],
  ["paper", "orange-deep"],
];

test("body text pairs reach 4.5:1 (AC-086)", () => {
  for (const [fg, bg] of BODY_PAIRS) {
    const ratio = contrast(token(fg), token(bg));
    assert.ok(ratio >= 4.5, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
  }
});

test("large-text-only pairs still reach 3:1 (AC-086, BR-020)", () => {
  for (const [fg, bg] of LARGE_ONLY) {
    const ratio = contrast(token(fg), token(bg));
    assert.ok(ratio >= 3, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
  }
});

test("chat form fields have an outline at 3:1 against the panel (F-013, NFR-011)", () => {
  assert.ok(contrast(token("chat-field"), token("paper")) >= 3);
  assert.ok(contrast(token("ink"), token("chat-border")) >= 4.5);
});

test("the contrast helper matches the WCAG reference values", () => {
  assert.equal(contrast("#000000", "#ffffff").toFixed(1), "21.0");
  assert.equal(contrast("#777777", "#ffffff").toFixed(2), "4.48");
});
