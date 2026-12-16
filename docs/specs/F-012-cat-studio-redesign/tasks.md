---
id: F-012
title: "Cat studio redesign"
type: tasks
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-16
last_updated: 2026-12-16
last_verified: 2026-12-16
requirements: [FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059]
supersedes: null
---

# Tasks: Cat studio redesign

This file is the master for task status. Order follows owner decision Q8: tokens and fonts, art and primitives, sections, motion, quality gate. Each task ends with lint, typecheck, tests, and build green, and a headless check of the sections it touched at 360 and 1440 px.

### T-056 — Tokens, fonts, and ADR-0012
- status: in_progress
- requirements: [FR-045, FR-046]
- depends_on: []
- evidence: []

Add the token table from design.md to `globals.css` beside the old tokens, declare the four fonts in `layout.tsx` with `preload: false`, add the focus ring, and write `tokens.test.ts` and `contrast.test.ts`. No visible change to the live page, so this task can merge on its own and F-013 can rebase on it. Owner approves ADR-0012 here.

### T-057 — Art set
- status: planned
- requirements: [FR-048, FR-054, FR-055, FR-056, FR-057]
- depends_on: [T-056]
- evidence: []

Copy the canvas art into `src/assets/art/` per the design table: strips re-exported in play order (0, 1, 6, 7, 8, 9, 2, 3, 4, 5, 10, 11), icons converted from PNG, everything re-encoded to meet NFR-021. Record each file's size and the alt text list in verification.

### T-058 — Art primitives and loops
- status: planned
- requirements: [FR-048, FR-058]
- depends_on: [T-057]
- evidence: []

`Sprite`, `Figure`, `Sticker`, `Note`; walk, nap, blink, and sway keyframes; timing constants in `src/lib/motion/timing.ts` mirrored to CSS; first frame under reduced motion and without JavaScript. Add `src/components/art/` and `src/assets/art/` to `docs/steering/structure.md`, then `npm run adapters:sync`.

### T-059 — Content additions
- status: planned
- requirements: [FR-053, FR-054, FR-055, FR-056, FR-057]
- depends_on: [T-056]
- evidence: []

Add `faq`, `hours`, `services`, proof `kind` and `shown`, project `sticker` and `cardTitle`, and section notes to `src/content/portfolio.ts`, each traced to an existing fact (BR-019, BR-023). Write `faq.test.ts`; extend `portfolio.test.ts` for AC-095, AC-098, AC-140.

### T-060 — Header and menu
- status: planned
- requirements: [FR-047]
- depends_on: [T-058]
- evidence: []

Wordmark, hours from 1024 px, Menu button, Start a project; rounded menu dialog with focus trap, Escape, and focus return.

### T-061 — Hero, intro, and ribbon
- status: planned
- requirements: [FR-048, FR-049, FR-050]
- depends_on: [T-058, T-059, T-060]
- evidence: []

Switch `page.tsx` to the new shell and preload the new fonts. Hero with walking characters and stickers; once-per-tab intro with `intro-seen`; ribbon replacing the marquee.

### T-062 — Selected work and case studies
- status: planned
- requirements: [FR-052]
- depends_on: [T-061]
- evidence: []

Four featured cards and the More work list; the case-study surface chosen in A-021, keeping problem, contribution, stack, outcomes, listing images (F-010), and media (F-002).

### T-063 — About and What I can build
- status: planned
- requirements: [FR-051, FR-053]
- depends_on: [T-061]
- evidence: []

Scrubbed word fill with stickers; four services with icons and the pinned DrawSVG route.

### T-064 — Experience and Proof
- status: planned
- requirements: [FR-054, FR-055]
- depends_on: [T-061]
- evidence: []

Espresso sheet sliding over cream, grey cat walking its top edge, job cards with stats, Sechan seated on the Freelance card (Marketiv on phones), Also pills; five proof cards.

### T-065 — Questions, testimonials, and footer
- status: planned
- requirements: [FR-056, FR-057]
- depends_on: [T-061]
- evidence: []

Accordion with the nap cat; testimonials restyled, still server-filtered (BR-008); orange footer revealed under the page with the cat on the E; empty `#ask` slot for F-013.

### T-066 — Line boil
- status: planned
- requirements: [FR-058]
- depends_on: [T-058]
- evidence: []

Three SVG displacement filters cycled every 0.14 s on `.boil` art, off on coarse pointers, under 768 px, and under reduced motion. Waits for A-022; if rejected, use the transform jitter fallback in `system-architecture.md`.

### T-067 — Retire old pieces
- status: planned
- requirements: [FR-059]
- depends_on: [T-062, T-063, T-064, T-065]
- evidence: []

Delete the files listed in design.md, the old tokens and fonts, and every component left without an importer; confirm with a repository search.

### T-068 — Phase verification and quality gate
- status: planned
- requirements: [FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059]
- depends_on: [T-066, T-067]
- evidence: []

Lint, typecheck, tests, build; headless Chrome at 320, 360, 768, 1024, 1440 px, with reduced motion and with JavaScript off; keyboard pass; Lighthouse on the Vercel preview after the owner pushes. Record EV blocks for every AC, update the spec status, render and validate context, write the handoff.
