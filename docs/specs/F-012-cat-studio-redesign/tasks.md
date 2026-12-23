---
id: F-012
title: "Cat studio redesign"
type: tasks
status: verification
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-16
last_updated: 2026-12-23
last_verified: 2026-12-16
requirements: [FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059]
supersedes: null
---

# Tasks: Cat studio redesign

This file is the master for task status. Order follows owner decision Q8: tokens and fonts, art and primitives, sections, motion, quality gate. Each task ends with lint, typecheck, tests, and build green, and a headless check of the sections it touched at 360 and 1440 px.

### T-056 — Tokens, fonts, and ADR-0012
- status: done
- requirements: [FR-045, FR-046]
- depends_on: []
- evidence: [EV-047, EV-048, EV-049, EV-050]

Put the token table from design.md in `globals.css`, declare the four fonts in `layout.tsx`, add the focus ring, and write `tokens.test.ts` and `contrast.test.ts`. Planned as additive so it could merge alone; after the owner asked for the whole redesign on one branch (2026-12-16) the old tokens were replaced in place. Owner approved ADR-0012 with the spec.

### T-057 — Art set
- status: done
- requirements: [FR-048, FR-054, FR-055, FR-056, FR-057]
- depends_on: [T-056]
- evidence: [EV-049]

Copy the canvas art into `src/assets/art/` per the design table: strips re-exported in play order (0, 1, 6, 7, 8, 9, 2, 3, 4, 5, 10, 11), icons converted from PNG, everything re-encoded to meet NFR-021. Record each file's size and the alt text list in verification.

### T-058 — Art primitives and loops
- status: done
- requirements: [FR-048, FR-058]
- depends_on: [T-057]
- evidence: [EV-051, EV-052]

`Sprite`, `Figure`, `Sticker`, `Note`; walk, nap, blink, and sway keyframes; timing constants in `src/lib/motion/timing.ts` mirrored to CSS; first frame under reduced motion and without JavaScript. Add `src/components/art/` and `src/assets/art/` to `docs/steering/structure.md`, then `npm run adapters:sync`.

### T-059 — Content additions
- status: done
- requirements: [FR-053, FR-054, FR-055, FR-056, FR-057]
- depends_on: [T-056]
- evidence: [EV-048]

Add `faq`, `hours`, `services`, proof `kind` and `shown`, project `sticker` and `cardTitle`, and section notes to `src/content/portfolio.ts`, each traced to an existing fact (BR-019, BR-023). Write `faq.test.ts`; extend `portfolio.test.ts` for AC-095, AC-098, AC-140.

### T-060 — Header and menu
- status: done
- requirements: [FR-047]
- depends_on: [T-058]
- evidence: [EV-050]

As on the canvas: nav pills, wordmark, hours, and "Let's talk" from 1024 px; wordmark, Menu, and arrow below; floating Menu pill after the hero; rounded native menu dialog with focus trap, Escape, and focus return.

### T-061 — Hero, intro, and ribbon
- status: done
- requirements: [FR-048, FR-049, FR-050]
- depends_on: [T-058, T-059, T-060]
- evidence: [EV-051, EV-052, EV-053]

Switch `page.tsx` to the new shell and preload the new fonts. Hero with walking characters and stickers; once-per-tab intro with `intro-seen`; ribbon replacing the marquee.

### T-062 — Selected work and case studies
- status: done
- requirements: [FR-052]
- depends_on: [T-061]
- evidence: [EV-053, EV-054]

Four featured cards and the More work list; the case-study surface chosen in A-021, keeping problem, contribution, stack, outcomes, listing images (F-010), and media (F-002).

### T-063 — About and What I can build
- status: done
- requirements: [FR-051, FR-053]
- depends_on: [T-061]
- evidence: [EV-052, EV-053]

Scrubbed word fill with stickers; four services with icons and the pinned DrawSVG route.

### T-064 — Experience and Proof
- status: done
- requirements: [FR-054, FR-055]
- depends_on: [T-061]
- evidence: [EV-048, EV-053]

Espresso sheet sliding over cream, grey cat walking its top edge, job cards with stats, Sechan seated on the Freelance card (Marketiv on phones), Also pills; five proof cards.

### T-065 — Questions, testimonials, and footer
- status: done
- requirements: [FR-056, FR-057]
- depends_on: [T-061]
- evidence: [EV-050, EV-052, EV-053]

Accordion with the nap cat; testimonials restyled, still server-filtered (BR-008); orange footer revealed under the page with the cat on the E; empty `#ask` slot for F-013.

### T-066 — Line boil
- status: done
- requirements: [FR-058]
- depends_on: [T-058]
- evidence: [EV-052]

Three SVG displacement filters cycled every 0.16 s on `.boil` art, off on coarse pointers, under 768 px, and under reduced motion. Waits for A-022; if rejected, use the transform jitter fallback in `system-architecture.md`.

### T-067 — Retire old pieces
- status: done
- requirements: [FR-059]
- depends_on: [T-062, T-063, T-064, T-065]
- evidence: [EV-049]

Delete the files listed in design.md, the old tokens and fonts, and every component left without an importer; confirm with a repository search.

### T-068 — Phase verification and quality gate
- status: review
- requirements: [FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059]
- depends_on: [T-066, T-067]
- evidence: [EV-047, EV-048, EV-049, EV-050, EV-051, EV-052, EV-053, EV-054, EV-055]

Lint, typecheck, tests, build; headless Chrome at 320, 360, 768, 1024, 1440 px, with reduced motion and with JavaScript off; keyboard pass; Lighthouse on the Vercel preview after the owner pushes. Record EV blocks for every AC, update the spec status, render and validate context, write the handoff.
Status `review`: every check except Lighthouse ran (EV-047 to EV-055). Lighthouse needs the Vercel preview, which waits for the owner's go to push.

### T-069 — Bring home-page LCP under 2.5 s (NFR-020)
- status: planned
- requirements: [FR-045, FR-048]
- depends_on: [T-068]
- evidence: []

Found in T-068 (EV-055): on a throttled phone profile the first paint waits for the preloaded fonts, then one 1.3 s task lays out the whole page (text shaping about 0.6 s), so LCP lands near 3 s while CLS is 0. Dropping the font preloads gives LCP about 1.2 s but CLS 0.11, because the condensed headline reflows when its face swaps. Run Lighthouse on the preview first; if LCP misses, try in this order: `content-visibility: auto` with intrinsic sizes on sections below Work (refresh ScrollTrigger once they render), a self-hosted Latin subset of Bricolage with only the weights in use, then a reserved headline height so the swap cannot shift the page.

### T-090 — Fix the review findings on staging
- status: done
- requirements: [FR-047, FR-048, FR-049, FR-052, FR-056, FR-057, FR-058]
- depends_on: [T-068]
- evidence: [EV-057]

An independent review of `origin/main..staging` (2026-12-23) found fifteen defects, most of them around focus, Back, and the menu. Fixed: entrances that stayed hidden after a menu jump; hash links that broke the first Back; pages that opened part-way down after a wheel glide; the intro under Strict Mode; scroll restoration after the intro; a scroll lock left behind by an open menu; "Back to top" on case studies; entrances that played off-screen after a navigation; the menu reopening half-faded; cards overlapping after a resize; the footer cat missing after an answer closes; video playing on in a hidden page; blank print; sticky hover on touch; the listing strip dragging without a button. Retired helpers without a caller were removed.
