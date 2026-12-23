---
id: F-012
title: "Cat studio redesign"
type: verification
status: verification
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-16
last_updated: 2026-12-23
last_verified: 2026-12-16
requirements: [FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059]
supersedes: null
---

# Verification: Cat studio redesign

Evidence that acceptance criteria hold at a named commit. `covers` lists acceptance criteria only; the non-functional requirements each block supports are named in the coverage table. A claim without a command and an output excerpt is not evidence. Unrun checks are listed, never omitted. Browser checks ran in headless Chrome (`playwright-core`, already a dev dependency) against `next start` on the production build of the named commit; the scripts lived in the session scratchpad and are described by what they measured.

## Evidence

### EV-047 — Lint, typecheck, tests, build
- command: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` (build run twice, see output)
- output:
  ```text
  lint: eslint exit 0, no findings
  typecheck: next typegen ✓ Types generated successfully; tsc --noEmit exit 0
  test: tests 97, pass 97, fail 0
  build run 1: compiled and prerendered 17/17, then exit 1 with "SecurityFatalError: Your version of Next.js is affected by a known security vulnerability" (Next.js 16.4.2 advisory, not a code error)
  build run 2: ✓ Compiled successfully, ✓ Generating static pages (17/17), exit 0; ○ /, ◐ /work/[slug] with 10 paths
  ```
- date: 2026-12-16
- commit: b6c8ab8
- covers: [AC-096]

### EV-048 — Content and token tests
- command: `npm test` (`src/app/tokens.test.ts`, `src/lib/contrast.test.ts`, `src/content/portfolio.test.ts`, `src/content/faq.test.ts`, `src/components/work/case-order.test.ts`)
- output:
  ```text
  ✔ components and routes use tokens, never raw hex colours (AC-084)
  ✔ the retired lime and navy are gone from src (AC-084)
  ✔ CSS loop timing mirrors timing.ts (AC-090)
  ✔ the page is light-only and loads exactly the four self-hosted fonts (AC-085)
  ✔ body text pairs reach 4.5:1 (AC-086); ✔ large-text-only pairs still reach 3:1 (AC-086, BR-020)
  ✔ four featured projects have a card with three chips and a sticker (AC-095)
  ✔ every project has a case study address that names its slug (AC-096)
  ✔ services cite only projects that exist (AC-097); ✔ job cards carry the verified stats (AC-098)
  ✔ Proof shows exactly five achievements and leaves Database Foundations out (AC-140)
  ✔ there are six questions and the first one is about freelance (AC-141)
  ✔ every name and number in an answer is already in the content (AC-142)
  ✔ working hours match the owner decision (AC-144)
  ```
- date: 2026-12-16
- commit: e039c95
- covers: [AC-084, AC-085, AC-086, AC-090, AC-095, AC-096, AC-097, AC-098, AC-140, AC-141, AC-142, AC-144]

### EV-049 — Built output: fonts, retired pieces, art weight
- command: `grep` on `.next/server/app/index.html` and `.next/static`; `du -cb src/assets/art/*.webp`; served page `document.fonts` and computed styles
- output:
  ```text
  external font hosts in the home HTML: 0; @font-face families: Bricolage Grotesque, Inter Tight, Jost, Caveat (font-display: swap)
  loaded fonts: Bricolage Grotesque, Inter Tight, Jost, Caveat; h1 "Bricolage Grotesque" font-stretch 75%; body "Inter Tight"; html color-scheme: light
  Archivo 0, Host Grotesk 0, Instrument Serif 0, JetBrains 0, grain 0 matches; "portrait" only in GSAP's own "(orientation: portrait)"; "cursor" only as CSS cursor-pointer
  src/assets/art total 874,046 bytes (limit 1.2 MB); the three walk strips 556,022 bytes (limit 600 KB); src/assets/images/portrait.webp deleted
  ```
- date: 2026-12-16
- commit: cef1ec0
- covers: [AC-085, AC-147]

### EV-050 — Header, menu, questions, focus (keyboard)
- command: headless Chrome at 360 and 1440 px: Tab from the top, measure header controls, open the menu with Enter, Tab 25 times, Escape, then Enter on the second question; focus styles read with `getComputedStyle`
- output:
  ```text
  first Tab: "Skip to content"
  360: wordmark 44 px, Menu 44 px, Let's talk 44 px; dialog open true, focus in dialog true, still in dialog after 25 Tabs true, Escape closes true, focus returns to "Menu"
  1440: Work 48, About 48, Questions 48, wordmark 44, Let's talk 52 (px)
  questions after Enter on the second: [false, true, false, false, false, false] (first starts open, one open at a time)
  focus ring on the header link (blush) and on Start a project (orange footer): solid 3px rgb(20,18,16) | rgb(255,210,63) 0 0 0 6px
  ```
- date: 2026-12-16
- commit: e039c95
- covers: [AC-087, AC-088, AC-141, AC-149]

### EV-051 — Hero, intro, and sprite timing
- command: headless Chrome: element bounds in the first viewport; computed animation of the hero walk strips; intro end time on a first load; Back to work from a case study; a fresh tab on `/#work`
- output:
  ```text
  360x740: label bottom 161, h1 310, Start a project 550, See work 550 (all inside); 1280x800: 153, 340, 654, 716
  hero walk strips: name walk, duration 3.84s, steps(1); Sechan delay 0s, both cats -0.08s
  first load: curtain gone and intro-skip set 3.29 s after navigation start (timeline 2.7 s after hydration); reload in the same tab skips it
  /work/bookmate then "Back to work": back on /, #work top at 24 px, no curtain
  fresh tab on /#work: intro-skip true, #work top at 24 px
  ```
- date: 2026-12-16
- commit: cef1ec0
- covers: [AC-089, AC-090, AC-092]

### EV-052 — Reduced motion, line boil, no JavaScript
- command: headless Chrome with `reducedMotion: "reduce"`; device emulation 1440 fine pointer vs 360 touch; a context with `javaScriptEnabled: false`
- output:
  ```text
  reduce: intro skipped, curtain display none, Lenis class absent, pin spacers 0, running loops 0, entrance elements below opacity 1: 0, About words filled, route line stroke-dasharray none (fully drawn), ribbon offset unchanged while scrolling
  boil: 1440 fine pointer animation "boil" on all 10 .boil figures; 360 touch "none" on all; reduce "none" on all
  no JavaScript (360): no js class, curtain display none, running loops 0, every h1/h2 present; one FAQ answer is at opacity 0 for its 0.45 s fade at load, then 1
  nap cat: `.sprite-nap > img` runs "nap" 9s step-end infinite at 1440 and 360; "none" under reduce, so she rests on the sleeping drawing
  ```
- date: 2026-12-16
- commit: e039c95
- covers: [AC-091, AC-093, AC-094, AC-097, AC-145, AC-146, AC-148]

### EV-053 — Work, services, proof, footer, seats
- command: headless Chrome at 1440 px with reduced motion and clipboard permission; status of every case page; ribbon offsets idle and while wheeling; crops of the seated figures
- output:
  ```text
  #work: 10 links to /work/<slug>, 10 unique, 4 cards; every case page 200 (bookmate, marketiv, cartify, clinic-information-system, fluxa, artconnect, welling, visualkain-finance, inztamoto-erp, webgis-gunung-puyuh)
  services: Mobile apps, Web dashboards, Backend and data, Applied AI; each with an icon and a line
  proof: 5 cards; "Database Foundations" absent
  footer: Start a project mailto:sehanalfarisi9@gmail.com?subject=Project%20inquiry...; Copy email → clipboard "sehanalfarisi9@gmail.com", live message "Email address copied"; links https://github.com/VXerys, https://www.linkedin.com/in/sehanalfarisi/; Back to top #top; "Sukabumi, ID", "GMT+7", "Monday–Friday", "09:00 – 17:00" present
  ribbon on screen: about 63 units/s idle, about 346 units/s while wheeling; offscreen it stays still
  testimonials: no section in the served HTML, because no entry has a consent date yet (A-003)
  seats: footer cat's paws on the E's top bar at 360 and 1440 (crops); Experience subagent measured Sechan and the grey cat 0 px from their edges at 320, 360, 768, 1024, 1440
  ```
- date: 2026-12-16
- commit: e039c95
- covers: [AC-093, AC-095, AC-096, AC-097, AC-099, AC-140, AC-143, AC-144]

### EV-054 — Layout at five widths and on case pages
- command: headless Chrome: scroll the home page through at 320, 360, 768, 1024, 1440 px; `scrollWidth - clientWidth`; page errors; case pages at 360 and 1440; accessibility tree headings
- output:
  ```text
  home overflow ≤ 0 at 320, 360, 768, 1024, 1440; page errors 0 at each width; fonts loaded Bricolage Grotesque, Inter Tight, Jost, Caveat
  /work/bookmate, /work/fluxa, /work/clinic-information-system: status 200 and no overflow at 360 and 1440
  heading names (checked at e039c95): "Selected work", "What I can build for you", "Mobile apps", "Where I've shipped", "Proof, not adjectives"
  ```
- date: 2026-12-16
- commit: b6c8ab8
- covers: [AC-096]

### EV-055 — Indicative load metrics and cause (not Lighthouse)
- command: headless Chrome on `next start` (HTTP/1.1), 412x823 mobile emulation, cache off, 150 ms latency, 1.6 Mbps down, CPU 4x slowdown applied (not simulated); PerformanceObserver for LCP and CLS, three runs; variants with the font preload `Link` header removed, with fonts blocked, and with scripts and images blocked; a Chrome trace of the main thread
- output:
  ```text
  as built: LCP 3.00 / 3.28 / 3.14 s, LCP element the hero h1, CLS 0, about 1,064 KB transferred
  first paint equals LCP; without the CPU slowdown both are 1.12 s
  scripts and images blocked: first paint still 3.3 s, so bandwidth sharing is not the cause
  font preloads removed: first paint 0.82 s, h1 painted 1.5 s; every font preload removed on a first visit: LCP 0.99 to 1.30 s but CLS 0.11 (the condensed headline reflows when its face swaps)
  trace: one 1,314 ms task before the first paint; layout 1,034 ms over 902 objects, of which text shaping 591 ms; style 195 ms
  Caveat preload removed (b6c8ab8): no measurable change; kept because it takes 50 KB off the paint-blocking fonts
  every font request in these runs is same-origin `/_next/static/media/*.woff2`; preloaded: Bricolage Grotesque, Inter Tight, Jost (Caveat loads on use)
  same script on the live site (old design, remote host, TTFB 3.9 s): FCP 7.5 s, LCP 8.8 s
  ```
- date: 2026-12-16
- commit: b6c8ab8
- covers: [AC-085]

### EV-057 — Review fixes, before and after
- command: `npm run lint`; `npm run typecheck`; `npm test`; `npm run build`; `node scripts/browser/regress.mjs http://localhost:3014`
- output:
  ```text
  lint and typecheck exit 0; tests 97, pass 97, fail 0; build exit 0
  the same script before the fixes (staging f4a97f9): 4/14 passed; footer 4 blocks hidden after "Let's talk", case page at scrollY 2609, Back 2349 -> 0, page locked after leaving with the menu open, 51 blocks blank in print
  after the fixes: 14/14 passed; Back 2349 -> 2349, case page at scrollY 0, footer cat opacity 1
  not covered by the script: Strict Mode intro (development only), video pause, touch hover, strip drag; checked by reading the code
  ```
- date: 2026-12-23
- commit: this change
- covers: [AC-088, AC-092, AC-096, AC-141, AC-143, AC-144, AC-149]

## Coverage

| Acceptance criteria | Evidence | Result |
|---|---|---|
| AC-084, AC-086 | EV-048 | pass |
| AC-085 | EV-048, EV-049 | pass |
| AC-087 | EV-050 | pass on blush and orange; espresso has no focusable control on the home page, so it was not shot |
| AC-088, AC-149 | EV-050 | pass |
| AC-089, AC-090, AC-092 | EV-051 | pass |
| AC-091, AC-145, AC-146 | EV-052 | pass |
| AC-093, AC-094 | EV-052, EV-053 | pass |
| AC-095, AC-096, AC-097 | EV-048, EV-053 | pass |
| AC-098, AC-140, AC-142 | EV-048, EV-053 | pass |
| AC-099, AC-144 | EV-053 | pass |
| AC-148 | EV-052 | pass |
| AC-141, AC-143 | EV-050, EV-053 | pass |
| AC-147 | EV-049 | pass |
| NFR-021 (weight), NFR-023 (no overflow at five widths) | EV-049, EV-054 | pass |
| NFR-020 | EV-055 | not verified: Lighthouse not run; the local applied-throttle LCP is about 3.1 s; follow-up T-069 |
| NFR-022 | EV-050, EV-054 | partial: touch targets and alt text checked; Lighthouse score not run |

## Not run

- Lighthouse (NFR-020, NFR-022 score): it needs the Vercel preview, which needs a push, which needs the owner's go. Residual risk: the applied-throttle runs in EV-055 put LCP near 3.1 s on a 4x slower CPU, so the 2.5 s target may fail on Lighthouse's mobile profile. The cause is the font preload hold plus one long first layout, not the intro, the images, or script; T-069 holds the options.
- Focus ring on an espresso surface (AC-087): no link or button sits on espresso on the home page.
- Unknown `/work/<slug>` addresses render the not-found page with `noindex` but answer 200, because the slug is read inside Suspense for instant navigation (Cache Components); every real slug is prerendered and answers 200.

## Result

Verified at b6c8ab8 (browser checks at e039c95 and b6c8ab8) for every acceptance criterion except NFR-020 and the Lighthouse part of NFR-022, which wait for a Vercel preview.
