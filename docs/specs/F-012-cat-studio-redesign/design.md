---
id: F-012
title: "Cat studio redesign"
type: design
status: verification
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-16
last_updated: 2026-12-16
last_verified: 2026-12-16
requirements: [FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059]
supersedes: null
---

# Design: Cat studio redesign

## Summary

Rebuild the home page from the approved canvas "Sechan portfolio redesign concept" (https://claude.ai/artifact/JiMDfkKvvgSzeQBT3Wkbqx; boards Main, Main2, Mobile, Motion, Foundations) on the existing stack. Foundation first (owner decision Q8): tokens and fonts, art, primitives, sections, motion, quality gate. The owner then asked for the whole redesign on one branch (2026-12-16), so T-056 replaced the old tokens in place instead of adding beside them; F-013 rebases on the finished branch on it before the sections change. Module boundaries and the motion model are in `system-architecture.md`.

## Current state

- Dark theme: `globals.css` tokens ink `#0c0c0b`, paper `#efede6`, lime accent `#d4ff3a`; fonts Archivo, Host Grotesk, Instrument Serif, JetBrains Mono in `layout.tsx`; `color-scheme: dark`; a grain overlay.
- Sections in `page.tsx`: Hero (photo `portrait.webp`), Marquee, About, Work (featured case studies inline, `ProjectIndex` for the rest), Experience, Capabilities (skills and achievements), Testimonials, Contact; one rounded sheet wraps the middle sections.
- Site chrome: `Header`, `Cursor`, `SliceTransition`, `SectionIndicator`, `LocalTime`, `Intro` (HELLO greeting), Lenis in `SmoothScroll`; GSAP plugins registered in `src/lib/motion/gsap.ts`.
- Content: `src/content/portfolio.ts` (profile, projects, experience, program, education, achievements, skills, contact), `testimonials.ts`, `listings.ts`, `media.ts`; tests in `portfolio.test.ts`, `listing-copy.test.ts`, `testimonials.test.ts`, `mailto.test.ts`.

## Tokens

Values come from the Foundations board; names are the Tailwind v4 `@theme` keys.

| Token | Value | Role |
|---|---|---|
| `--color-cream` | `#f6ede6` | page canvas (60 percent with paper) |
| `--color-paper` | `#fffaf6` | cards, panels, sticker rims |
| `--color-blush` | `#f8e5df` | hero only |
| `--color-sand` | `#f3e4da` | chips, quiet fills |
| `--color-muted` | `#5d544b` | secondary text (6.4:1 on cream) |
| `--color-ink` | `#141210` | text, main buttons (16.2:1 on cream) |
| `--color-espresso` / `--color-raised` | `#1f1713` / `#2e231d` | dark chapters and their cards (30 percent with ink) |
| `--color-warm` | `#eadfd4` | body text on espresso (13.5:1) |
| `--color-orange` | `#ff5a1f` | actions, ribbon, footer (10 percent with yellow) |
| `--color-orange-deep` | `#f2500f` | background under paper text, 24 px and up only |
| `--color-orange-text` | `#e8480c` | orange text on cream, 24 px and up only |
| `--color-yellow` | `#ffd23f` | highlights, stickers, labels on espresso |
| radii | 14, 20, 28, 36, 40, 56, 80 (top of chapters), pill | concentric rule: inner = outer minus padding |
| `--font-display` | Bricolage Grotesque 800, `font-stretch: 75%`, `opsz` 96, uppercase | headings |
| `--font-sans` | Inter Tight 400 to 600 | text; sizes 14, 15, 18, 21 |
| `--font-wordmark` | Jost 500 uppercase | SECHAN only |
| `--font-note` | Caveat 700 | hand notes that repeat a label, never sole carriers of meaning |
| focus | `outline: 3px solid ink; outline-offset: 3px; box-shadow: 0 0 0 6px yellow` | every surface |
| targets | 44 px minimum, 52 px main actions | |

## Component changes

| Component or path | Change | Responsibility after change |
|---|---|---|
| `src/app/globals.css` | new `@theme` tokens (replacing the old set), light base, focus ring, sprite, nap, blink, sway, and boil keyframes, reduced-motion rules | the only place colour, radius, type, and loop timing are defined |
| `src/app/layout.tsx` | four `next/font/google` families, `themeColor` cream, boot script adds `intro-skip` when `sessionStorage` has `intro-seen` or reduced motion; drop `Cursor`, grain, `SliceTransition` | document shell |
| `src/app/page.tsx` | section order Hero, Ribbon, About, Work, Build, Experience, Proof, Testimonials (approved only), Questions (`#questions`), `#ask` slot, Footer | composition and server-side filtering |
| `src/components/art/sprite.tsx` | new: frame box plus strip, props `src`, `frames`, `ratio`, `delay`, `alt` | sprite loop, first frame under reduced motion |
| `src/components/art/figure.tsx` | new: illustration seated on an edge (`bottom: 100%`, negative margin), optional rim, optional `boil` | BR-021 seating |
| `src/components/art/sticker.tsx`, `note.tsx` | new: tilted pill label; Caveat note | decoration that repeats real labels |
| `src/components/site/header.tsx`, `menu.tsx` | rewritten as on the canvas: from 1024 px nav pills, centred wordmark, hours, and "Let's talk"; below 1024 px wordmark, Menu, and the arrow; a floating Menu pill after the hero; the menu is a native modal `<dialog>` (focus trap, Escape, and focus return come with it) | AC-088, AC-149 |
| `src/components/sections/hero.tsx` | rewritten: blush panel, label, headline, Open to list, two actions, Sechan and both cats walking, stickers, "that's me" note | AC-089 to AC-091 |
| `src/components/motion/intro.tsx` | rewritten: walk across cream, wordmark pop, orange wave lift, `finishIntro()`, sets `intro-seen` | AC-092 |
| `src/components/sections/ribbon.tsx` | replaces `marquee.tsx`: curved orange band, text on an SVG path, scroll velocity drives speed | AC-093 |
| `src/components/sections/about.tsx` | rewritten: word fill scrubbed with ScrollTrigger, closing phrase orange, stickers pop as the fill passes | AC-094 |
| `src/components/sections/work.tsx` | rewritten: four featured cards with sticker and arrow, More work list; case-study surface per A-021 | AC-095, AC-096 |
| `src/components/sections/build.tsx` | new: four services, drawn icons, pinned DrawSVG route | AC-097 |
| `src/components/sections/experience.tsx` | rewritten: espresso sheet slides over cream, grey cat walks its top edge, job cards with stats, Sechan seated on Freelance (desktop) or Marketiv (phone), Also pills | AC-098, AC-099 |
| `src/components/sections/proof.tsx` | replaces `capabilities.tsx` and `proof-track.tsx`: five tilted cards with icon, kind chip, year chip | AC-140 |
| `src/components/sections/questions.tsx` | new: accordion of six questions, nap cat on the phone, "off duty" note | AC-141, AC-148 |
| `src/components/sections/footer.tsx` | replaces `contact.tsx`: orange footer revealed under the page, "Scrolled this far? Let's talk.", actions, Menu, Elsewhere, Based in, hours, SECHAN wordmark with the grey cat on the E | AC-143, AC-144 |
| `src/content/portfolio.ts` | add `faq` (since F-013 T-080: `pageQuestions` in `src/content/faq.ts`), `hours`, `services`, proof `kind` and `shown`, project `sticker` and `cardTitle`, section notes | BR-019, BR-023 |
| `src/assets/art/` | new art set (table below) | |
| removed in T-067 | `portrait.webp`, `cursor.tsx`, `slice-transition.tsx`, `section-indicator.tsx`, `local-time.tsx`, `marquee.tsx`, `capabilities.tsx`, `proof-track.tsx`, `contact.tsx`, and every motion component left without an importer | AC-147 |

## Art set

Source: the canvas artifact's assets (blob ids). T-057 exports each walk strip in source order (three outfits, one stride of four poses each) and the keyframes pick the play order; strips are re-encoded to WebP, and records final sizes in verification.

| Repo file | Canvas blob | Use | Frames |
|---|---|---|---|
| `sechan-walk.webp` | `b9616e28` (sechan-walk12) | hero, intro | 12, outfit per step |
| `yuzu-walk.webp` | `707c563f` (cat-orange-walk12) | hero, intro | 12 |
| `grey-walk.webp` | `50e512bb` (cat-grey-walk12) | hero, intro, espresso top edge | 12 |
| `sechan-seat.webp` | `02f90aa2` (sechan-sit-rim) | Experience seat with both cats, paper rim | 1 |
| `grey-nap.webp` | `be3c96eb` (grey-nap3) | Questions | 3, 9 s loop |
| `grey-sit.webp` | `4344490c` (grey-sit) | footer, on the E | 1 |
| `proof-icons.webp` | `eeaa16a4` | Proof card icons | sheet of 5 |
| `icon-phone`, `icon-browser`, `icon-database`, `icon-spark` `.webp` | `910da21a`, `08f77804`, `ec96e757`, `b1c6cdc4` | Build services | 1 each |
| `yuzu-face.webp`, `yuzu-seat.webp` | `ca544cac`, `29f1b9a1` (yuzu-body-rim) | shipped for F-013 (launcher, chat card) | blink 2, 1 |

## UI behavior

- Rounded everything: no square card or button; chapters open with an 80 px top radius; chips and buttons are pills.
- Phone (under 768 px): single column, Mobile board layout; header keeps wordmark, Menu, and Start a project; sprites scale by width; boil off.
- Hover is additive (lift, image zoom, arrow turns 45 degrees); every hover effect also has a focus style; touch shows no hover-only content.
- Copy is unchanged from `src/content/` except the additions above, each traced to an existing fact (BR-019).

## Error handling and security

No new input, route handler, or secret. Failure handling for missing art, fonts, and JavaScript is in `system-architecture.md`. `mailto` building stays in `src/lib/mailto.ts`.

## Performance and observability

- Budgets: NFR-020 and NFR-021. Hero text is the LCP element; sprites load with `fetchPriority="low"`.
- Loops run on the compositor (`transform` with `step-end`); GSAP timelines are created per section in `useGSAP` and reverted on unmount.
- Evidence: `npm run build` output size, transferred bytes from a headless Chrome run, and Lighthouse on a Vercel preview (owner pushes the branch).

## Testing

| Requirement or risk | Test | Layer |
|---|---|---|
| AC-084 | `src/app/tokens.test.ts`: no raw hex in `src/components` and `src/app` outside `globals.css`; no `#d4ff3a` or `#0b1638` in `src/` | unit |
| AC-086 | `src/lib/contrast.test.ts`: WCAG ratio of every listed pair, parsed from `globals.css` | unit |
| AC-095, AC-098, AC-140 | `portfolio.test.ts`: every project once; experience stats present; five shown proof items, Database Foundations not shown | unit |
| AC-142 | `src/content/faq.test.ts`: names and numbers in answers appear in profile, projects, or contact | unit |
| AC-085, AC-088 to AC-094, AC-096, AC-097, AC-099, AC-141, AC-143 to AC-149 | headless Chrome (`playwright-core`, already a dev dependency) at 320, 360, 768, 1024, 1440 px, with reduced motion, and with JavaScript off; screenshots and measured offsets in verification | browser |
| NFR-020, NFR-022 | Lighthouse on the Vercel preview | browser |

## Out of scope

- The Ask Yuzu card, launcher, and chat panel (F-013); `/id`; dark mode; new facts.

## Open questions

- A-020: grey-black cat's name; copy avoids naming her until confirmed.
- A-021: case study surface for work cards (blocks T-062).
- A-022: line boil uses `filter` (blocks T-066).
