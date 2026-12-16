---
id: F-012
title: "Cat studio redesign"
type: verification
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-16
last_updated: 2026-12-16
last_verified: 2026-12-16
requirements: [FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059]
supersedes: null
---

# Verification: Cat studio redesign

Evidence that acceptance criteria hold at a named commit. A claim without a command and an output excerpt is not evidence. Unrun checks are listed, never omitted.

## Evidence

None yet. The spec is awaiting owner approval; no implementation task has started. Evidence ids for this feature are EV-047 to EV-069, then EV-100 onward.

## Coverage plan

| Acceptance criteria | Planned check | Task |
|---|---|---|
| AC-084, AC-086 | `npm test` (`tokens.test.ts`, `contrast.test.ts`) | T-056 |
| AC-085, AC-087 | headless Chrome: computed `color-scheme`, loaded font families, no external font host; focus ring screenshots on cream, orange, espresso | T-056, T-068 |
| AC-088, AC-149 | headless Chrome at 360, 768, 1440 px; keyboard script for menu open, Escape, focus return | T-060 |
| AC-089, AC-090, AC-091 | headless Chrome at 360 and 1280 px; computed animation timing and delay on sprite strips; reduced-motion run | T-061 |
| AC-092 | two loads in one tab plus a reduced-motion load; intro duration from the timeline | T-061 |
| AC-093, AC-094, AC-097 | scroll script with screenshots at set offsets; reduced-motion run | T-061, T-063 |
| AC-095, AC-098, AC-140, AC-142 | `npm test` (`portfolio.test.ts`, `faq.test.ts`) | T-059 |
| AC-096 | click and keyboard activation of every card and row | T-062 |
| AC-099, AC-144 | measured gap between the lowest drawn pixel and the edge, at 360 and 1440 px | T-064, T-065 |
| AC-141, AC-143, AC-148 | keyboard and click script; `aria-expanded`; email draft URL; clipboard text | T-065 |
| AC-145, AC-146 | reduced-motion run, coarse-pointer emulation, 375 px run | T-066, T-068 |
| AC-147 | repository search for retired files and font names; testimonials test | T-067 |
| NFR-020 to NFR-023 | Lighthouse on the Vercel preview; transferred bytes; overflow check at five widths | T-068 |

## Not run

Everything above: implementation has not started.

## Result

Not verified.
