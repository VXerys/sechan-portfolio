---
id: F-012
title: "Cat studio redesign"
type: requirements
status: verification
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-16
last_updated: 2026-12-16
last_verified: 2026-12-16
supersedes: null
---

# Requirements: Cat studio redesign

## Problem

The site is a dark editorial layout with a lime accent, a photo portrait, and a custom cursor (F-002, F-003, F-007, F-009). The owner finds it forgettable and wants a warmer identity: a light page that follows two26.studio for about 80 percent of its look and BookMate's motion details for the rest, his two cats (Yuzu, the orange one, and a grey-black one) as recurring characters, and an illustrated version of himself instead of the photo. The approved design is the canvas "Sechan portfolio redesign concept" (owner approval in chat, 2026-12-16), with boards for desktop, phone, motion, and foundations.

## Goal

A visitor meets an illustrated Sechan and his cats in the hero, reads his role and availability without scrolling, and every section follows one documented token system that meets the contrast, touch, and motion rules on the Foundations board.

- Lighthouse performance and accessibility at 90 or above on the home page (the product success signal).
- A reviewer can name the role after the hero.
- No text and background pair falls below its WCAG 2.2 threshold.

## Non-goals

- The Ask Yuzu section, launcher, chat panel, and message form: F-013 owns them.
- Indonesian pages at `/id` and the language switch: a later phase (owner decision Q9).
- Dark mode: light only (Q7).
- New facts. Every claim already exists in `src/content/` (BR-001, BR-019).

## Actors

- ACTOR-001: recruiter, screens in under two minutes for role, shipped work, and contact.
- ACTOR-002: prospective client, wants proof of delivered apps and a quick way to start.
- ACTOR-003: engineering reviewer, opens projects to judge scope and personal contribution.

## Functional requirements

### FR-045 — Tokens, type, and light theme

The site shall draw every colour, radius, and type style from named tokens, load four font families through `next/font`, and render in light mode only.

- AC-084: Given the files under `src/components/` and `src/app/` other than `globals.css`, when they are scanned, then they contain no raw hex colour, and neither the old lime `#d4ff3a` nor navy `#0b1638` appears anywhere in `src/`.
- AC-085: Given the home page, when it loads, then `html` has `color-scheme: light`, the fonts are Bricolage Grotesque (display, width 75), Inter Tight (text), Jost (wordmark only), and Caveat (notes only), and no font is requested from an external host.

### FR-046 — Contrast and focus

- AC-086: Given the token pairs listed in design.md, when their contrast is computed, then body text pairs reach 4.5:1, and the two pairs under 4.5:1 (orange text `#E8480C` on cream, paper on orange `#F2500F`) are used only for text of 24 px and up.
- AC-087: Given keyboard navigation, when any link or button takes focus, then an ink ring with a yellow halo shows on cream, orange, and espresso surfaces.

### FR-047 — Header and menu

- AC-088: Given widths of 360, 768, and 1440 px, when the header renders, then the SECHAN wordmark and a "Let's talk" link are visible and each control is at least 44 px tall; below 1024 px a Menu button opens the menu dialog; from 1024 px up the header shows the Work, About, and Questions links and "Monday–Friday" and "09:00 – 17:00 GMT+7" (as on the canvas); once the hero has scrolled away a floating Menu pill stays reachable at every width.
- AC-149: Given the Menu button, when it is activated, then a rounded full-height menu lists the page sections, focus moves into it, Escape closes it, and focus returns to the button.

### FR-048 — Hero with walking characters

- AC-089: Given a 360 px or 1280 px viewport, when the home page loads, then the name, role, headline, and both actions (Start a project, See work) are visible without scrolling.
- AC-090: Given the hero sprites, when they play, then each drawing holds 0.16 s, each outfit walks two full strides (eight drawings) before the next outfit, one cycle of the three outfits lasts 24 drawings (3.84 s), and both cats run the same cycle 0.08 s behind him. (Owner feedback 2026-12-16: a new outfit on every step changed too fast.)
- AC-091: Given `prefers-reduced-motion: reduce`, when the hero loads, then Sechan and both cats show their first drawing and nothing loops.

### FR-049 — Intro once per session

- AC-092: Given the first load in a browser tab, when the page opens, then the intro (Sechan and the cats walk across cream, the SECHAN wordmark pops in, an orange rounded wave lifts away) ends within 3 s; given a reload in the same tab, or reduced motion, then no intro plays and the hero is there at once.

### FR-050 — Stack ribbon

- AC-093: Given the stack ribbon, when the visitor scrolls, then the stack names slide along the curved orange band faster while scrolling and ease back to an idle drift; under reduced motion the band is static and shows the full list.

### FR-051 — About

- AC-094: Given the About paragraph, when it scrolls into view, then its words fill from peach to ink and the closing phrase turns orange; the full text is in the HTML from the start, and under reduced motion it is fully filled.

### FR-052 — Selected work

- AC-095: Given the content file, when the page renders, then every project appears once: the featured ones as cards (BookMate, Marketiv, Cartify, Clinic system), the rest in the More work list.
- AC-096: Given a project card or More work row, when it is activated by click or keyboard, then its problem, contribution, stack, and verified outcomes become visible at an address that names its slug (A-021 decides between a page and an in-place sheet).

### FR-053 — What I can build

- AC-097: Given the services section, when it renders, then four services (mobile apps, web dashboards, backend and data, applied AI) each show an icon, a heading, and one line; the orange route line draws between them while scrolling, and is fully drawn under reduced motion.

### FR-054 — Experience

- AC-098: Given the content file, when Experience renders, then the Marketiv, Mangcoding, and Freelance cards show period, role, and their stat (231 of 398 commits, 286 of 326 BookMate commits, 7,493 legacy rows), and the Also pills show Asah 2026 and Universitas Nusa Putra.
- AC-099: Given widths of 360 and 1440 px, when Experience renders, then the illustrated Sechan sits on the top edge of a job card (Freelance on desktop, Marketiv on phones), with its lowest drawn pixel within 4 px of that edge.

### FR-055 — Proof

- AC-140: Given the achievements, when Proof renders, then it shows exactly five cards (KMI EXPO 2026 Juara Harapan 2 as the wide card, P2MW 2026, SENTIMETER 2026, Asah 2026, MTCNA), each with its issuer, a kind chip, a year chip, and a drawn icon; Database Foundations stays in the content file and is not shown.

### FR-056 — Before you ask

- AC-141: Given a question, when its button is activated by click, Enter, or Space, then its answer shows, `aria-expanded` turns true, and the plus becomes a minus; the first question starts open.
- AC-148: Given the Questions section, when it renders, then the grey cat naps on the orange phone beside the list and cycles sleep, one-eye peek, and head lift on a 9 s loop; under reduced motion she stays asleep.
- AC-142: Given the six answers, when `npm test` runs, then every name and number in them also appears in `profile`, `projects`, or `contact` in `src/content/portfolio.ts`.

### FR-057 — Footer and contact

- AC-143: Given the footer, when it renders, then Start a project opens the prefilled email draft, Copy email copies the address and says so, LinkedIn and GitHub open the profiles, and Back to top returns to the hero.
- AC-144: Given widths of 360 and 1440 px, when the footer renders, then the grey cat sits on the E of the SECHAN wordmark within 4 px, and the footer shows "Based in Sukabumi, ID", "GMT+7", and "Monday–Friday 09:00 – 17:00".

### FR-058 — Motion rules

- AC-145: Given reduced motion, when the page loads, then all content is visible, Lenis is off, nothing is pinned or scrubbed, and every sprite shows its first drawing (keeps AC-006).
- AC-146: Given a coarse pointer or a width under 768 px, when the page renders, then the line-boil filter is off.

### FR-059 — Retired pieces

- AC-147: Given the built page, when it is searched, then the photo portrait, the custom cursor, the grain overlay, and the old fonts (Archivo, Host Grotesk, Instrument Serif, JetBrains Mono) are gone, and the testimonials section still renders only approved entries (BR-008).

## Business and validation rules

- BR-019: Every name, number, and claim on the page comes from `src/content/`, which mirrors VERIFIED facts in about-me (BR-001). Drawings never imply facts: no badges, ratings, or "online" dots.
- BR-020: Orange text `#E8480C` and paper text on orange `#F2500F` appear only at 24 px and up, or 19 px bold.
- BR-021: A drawn figure sits on a real edge of the layout (a card, a panel, a letter, a section edge), never on a free-floating shape (owner feedback, 2026-12-16).
- BR-022: Orange and yellow stay accents of about 10 percent of a screen; dark chapters use espresso, never navy (ADR-0012).
- BR-023: Canvas copy that is not yet in `src/content/` (FAQ questions and answers, stickers, notes) is added to the content file before a component uses it.

## Edge cases and failure states

- EC-030: JavaScript disabled: every text is readable, sprites show their first drawing, and no intro plays (keeps AC-007).
- EC-031: An illustration fails to load: its alt text shows and its box keeps its aspect ratio, so nothing shifts.
- EC-032: Slow network: hero text paints before any illustration, and illustrations below the hero load lazily.
- EC-033: No approved testimonial: the testimonials section is absent, as today.

## Non-functional requirements

- NFR-020: performance: Lighthouse mobile performance 90 or above, LCP 2.5 s or less, CLS under 0.1 on the home page.
- NFR-021: weight: the three hero sprites 600 KB or less transferred together; every other illustration lazy-loaded; all files in `src/assets/art/` together 1.2 MB or less (the canvas set is about 1.7 MB before re-encoding).
- NFR-022: accessibility: Lighthouse accessibility 90 or above; touch targets at least 44 px; each drawing has alt text, or `aria-hidden` when decorative.
- NFR-023: layout: no horizontal overflow at 320, 360, 768, 1024, and 1440 px.

## Dependencies and constraints

- No new runtime dependency. Fonts come from `next/font/google`; DrawSVG and SplitText ship with the existing `gsap` package.
- Visual source of truth: the canvas boards Main, Main2, Mobile, Motion, and Foundations; asset ids are listed in design.md.
- Built on PR #21 (`fix/mangcoding-internship-ended`). F-013 rebases over F-012 (Q8).

## Out of scope

- The Ask Yuzu section and widget (F-013); F-012 leaves the `#ask` slot between the questions and the footer.
- `/id`, the language switch, and dark mode.
- New projects, achievements, or testimonial content.

## Open questions

- A-020: the grey-black cat's name, blocking: no.
- A-021: how a work card opens its case study, blocking: yes for T-062.
- A-022: line boil animates `filter`, which the transform-and-opacity rule in `tech.md` does not allow, blocking: yes for T-066.
