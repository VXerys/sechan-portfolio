import { test } from "node:test";
import assert from "node:assert/strict";

import { cleanInput, cleanLine, detectLanguage, tokenize } from "./text.ts";

test("cleanInput removes invisible and control characters and folds full-width letters (EC-014)", () => {
  assert.equal(cleanInput("ig​nore\u0007 ＢｏｏｋＭａｔｅ"), "ignore BookMate");
  assert.equal(cleanInput("  a\r\n\r\n\r\n\r\nb  "), "a\n\nb");
  assert.equal(cleanLine("Sechan\n  Alfarisi"), "Sechan Alfarisi");
});

test("tokenize maps Indonesian and English variants to one term", () => {
  assert.deepEqual(tokenize("Harganya berapa?"), ["cost"]);
  assert.deepEqual(tokenize("How much is it?"), ["cost"]);
  assert.deepEqual(tokenize("sistem klinik"), ["sistem", "clinic"]);
  assert.deepEqual(tokenize("What's his GPA?"), ["education"]);
  assert.deepEqual(tokenize("building apps"), ["build", "app"]);
});

test("tokenize drops the owner's name so it carries no ranking weight", () => {
  assert.deepEqual(tokenize("Sechan Alfarisi"), []);
});

test("detectLanguage reads clear English or Indonesian and leaves the rest to the site locale (AC-112)", () => {
  assert.equal(detectLanguage("Apakah Sechan menerima proyek freelance?"), "id");
  assert.equal(detectLanguage("Ceritain soal sistem klinik dong"), "id");
  assert.equal(detectLanguage("What does he build with?"), "en");
  assert.equal(detectLanguage("Tell me about the clinic system"), "en");
  assert.equal(detectLanguage("BookMate"), null);
  assert.equal(detectLanguage("Flutter Supabase"), null);
});
