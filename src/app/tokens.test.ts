import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { CAT_OFFSET, DRAWING } from "../lib/motion/timing.ts";
import { COLOR } from "../lib/tokens.ts";

const src = fileURLToPath(new URL("..", import.meta.url));
const css = readFileSync(join(src, "app", "globals.css"), "utf8");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const code = (dir: string) => files(join(src, dir)).filter((path) => /\.(tsx?|css)$/.test(path) && !path.endsWith("globals.css") && !path.endsWith(".test.ts"));

test("components and routes use tokens, never raw hex colours (AC-084)", () => {
  const offenders = [...code("components"), ...code("app")].filter((path) => /#[0-9a-f]{3,8}\b/i.test(readFileSync(path, "utf8")));
  assert.deepEqual(offenders, []);
});

test("the retired lime and navy are gone from src (AC-084)", () => {
  const offenders = files(src).filter((path) => /\.(tsx?|css|mjs|svg)$/.test(path) && !path.endsWith(".test.ts") && /#d4ff3a|#0b1638/i.test(readFileSync(path, "utf8")));
  assert.deepEqual(offenders, []);
});

test("colours JavaScript needs mirror their CSS tokens", () => {
  for (const [name, value] of Object.entries(COLOR)) {
    const match = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, "i"));
    assert.equal(match?.[1].toLowerCase(), value, `--color-${name}`);
  }
});

test("CSS loop timing mirrors timing.ts (AC-090)", () => {
  assert.match(css, new RegExp(`--drawing:\\s*${DRAWING}s`));
  assert.match(css, new RegExp(`--cat-offset:\\s*${CAT_OFFSET}s`));
});

test("the page is light-only and loads exactly the four self-hosted fonts (AC-085)", () => {
  assert.match(css, /color-scheme:\s*light/);
  const layout = readFileSync(join(src, "app", "layout.tsx"), "utf8");
  const imported = layout.match(/import \{([^}]+)\} from "next\/font\/google"/)?.[1].split(",").map((s) => s.trim()).sort();
  assert.deepEqual(imported, ["Bricolage_Grotesque", "Caveat", "Inter_Tight", "Jost"]);
  assert.doesNotMatch(layout, /fonts\.googleapis\.com/);
});
