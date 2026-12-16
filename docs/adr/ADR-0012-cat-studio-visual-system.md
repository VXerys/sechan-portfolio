---
id: ADR-0012
title: "Cat studio visual system"
type: adr
status: approved
tier: lite
owner: "M Sechan Alfarisi"
created: 2026-12-16
last_updated: 2026-12-16
last_verified: 2026-12-16
supersedes: null
---

# ADR-0012: Cat studio visual system

## Context

The site uses a dark editorial system: near-black ink, a lime accent, four fonts (Archivo, Host Grotesk, Instrument Serif, JetBrains Mono), a photo portrait, and a custom cursor. The owner rejected it as forgettable and approved a new direction on the canvas "Sechan portfolio redesign concept" (2026-12-16): about 80 percent two26.studio, 20 percent BookMate web, with his two cats and an illustrated self as recurring characters. The decision touches every section and is expensive to reverse, and F-013 builds its chat widget on the same tokens.

## Decision drivers

- One warm family, so orange and yellow stay the only loud colours.
- WCAG 2.2 AA contrast for every text pair, measured.
- Light mode only, to keep one set of illustrations and one contrast table (owner decision Q7).
- Loops that cost no main-thread work.

## Options

### Option A — Light warm system with espresso chapters

- Cream and paper canvas, ink text, orange and yellow accents, espresso `#1f1713` for dark chapters.
- Espresso shares the warm hue of the browns in the art, so the art and the dark chapters read as one family.

### Option B — Light warm system with navy chapters

- Used in the first canvas rounds. Navy `#0b1638` is a cool hue next to warm orange and the warm art; the owner said it "kurang sreg". Contrast is the same (orange on navy 5.7:1, orange on espresso 5.7:1), so the choice is about colour harmony, not legibility.

### Option C — Keep the dark editorial system and add the cats

- The least change, but the art is drawn for light backgrounds, and the owner asked for a new look.

## Decision

We will use Option A: the token table in `docs/specs/F-012-cat-studio-redesign/design.md` (cream, paper, blush, sand, muted, ink, espresso, raised, warm, orange, orange-deep, orange-text, yellow), four fonts (Bricolage Grotesque condensed for display, Inter Tight for text, Jost for the wordmark, Caveat for notes), rounded shapes with a concentric radius rule, and a 60-30-10 split of light surfaces, dark surfaces, and accents.

Applies to: every page and component, including the F-013 widget. Does not apply to: project screenshots and listing images, which keep their own colours.

Exception (A-022, confirmed): illustrations may cycle a stepped SVG displacement filter (line boil) at 0.14 s, on fine pointers from 768 px only, never on text and never scroll-linked. `docs/steering/tech.md` records this exception next to "animate transform and opacity only".

## Rationale

Option A keeps every pair at or above its WCAG threshold (ink on cream 16.2:1, paper on espresso 17.0:1, ink on orange 6.0:1) while matching the hue of the art. The two pairs under 4.5:1 (orange text on cream 3.4:1, paper on deep orange 3.4:1) are limited to text of 24 px and up, where 3:1 is enough.

## Consequences

- Positive: one source of colour for the site and the chat widget; contrast is tested by `npm test`.
- Negative or cost: every section is rebuilt; the old fonts and tokens are removed at the end of F-012.
- Operational: new art must be drawn for light backgrounds or given a paper rim.

## Risks

| Risk | Impact | Mitigation or verification |
|---|---|---|
| Orange text used for body copy later | fails WCAG | `contrast.test.ts` lists the allowed pairs; BR-020 |
| Sprites make the page heavy | Lighthouse below 90 | NFR-021 budget, lazy art below the hero |

## Follow-up

F-012 tasks T-056 (tokens and fonts), T-066 (line boil, after A-022), T-067 (remove the old system).

## Revisit when

- A dark mode is requested.
- The Indonesian site at `/id` needs different type metrics.
