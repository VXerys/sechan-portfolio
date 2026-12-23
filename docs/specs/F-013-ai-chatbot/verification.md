---
id: F-013
title: "Yuzu: AI chatbot with message inbox"
type: verification
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-23
last_verified: 2026-12-23
requirements: [FR-060, FR-061, FR-062, FR-063, FR-064, FR-065, FR-066, FR-067, FR-068, FR-069]
supersedes: null
---

# Verification: Yuzu, AI chatbot with message inbox

Evidence that acceptance criteria hold at a named commit. A claim without a command and an output excerpt is not evidence. Unrun checks are listed, never omitted.

## Evidence

### EV-070 — Lint, typecheck, tests, build
- command: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run adapters:sync`, `npm run context:render`, `npm run context:validate` in the worktree
- output:
  ```text
  eslint: exit 0, no findings; next typegen && tsc --noEmit: exit 0
  node --test: tests 140, pass 140, fail 0 (src/lib/chat 55, content and listing suites unchanged)
  next build (16.4.2, Turbopack): Compiled successfully; TypeScript finished; 10/10 static pages
  routes: ○ / (still static), ƒ /api/chat, ƒ /api/chat/feedback, ƒ /api/cron/daily, ƒ /api/messages
  adapters:sync: AGENTS.md and CLAUDE.md regenerated from docs/steering; context:render: 4 files; context:validate: 0 errors (warnings only: last_verified older than 30 days on F-001 to F-011)
  note: next build printed a Next.js security advisory for 16.4.2 and stopped once; the rerun completed (exit 0). Upgrade not done here (dependency change needs owner approval).
  ```
- date: 2026-12-15
- commit: 7090c53 (checks ran on the working tree that became this commit; base aff510d)
- covers: [AC-106, AC-107, AC-108, AC-109, AC-110, AC-112, AC-116, AC-119, AC-120, AC-121, AC-123]

### EV-071 — Retrieval eval (NFR-014)
- command: `node --test src/lib/chat/eval.test.ts` and a scratch script printing the same counts
- output:
  ```text
  corpus 51 docs; answerable 48: hit@4 48/48, gate pass 48/48; unanswerable 15: rejected 14/15
  the one accepted negative is "student ID number", which checkInput stops as private before retrieval
  ```
- date: 2026-12-15
- commit: 7090c53
- covers: [AC-106, AC-107]

### EV-072 — Browser at 1280, 768, 360 px, keyboard, language, degraded paths
- command: `next dev -p 3013` in the worktree + in-app browser; DOM queries and screenshots. No `.env.local` yet, so no Groq key and no store.
- output:
  ```text
  launcher appears only after the intro; panel lazy-loads on first open
  1280: panel 400x640, right 39 px, bottom 96 px; 768: panel 400x640 (desktop layout from md); 360: bottom sheet 686 px tall, top 94 px
  starter chip "How do we start a project?": local FAQ answer, source chip Contact (#contact), Leave a message, follow-ups "How much does a project cost?" and "How fast do you reply?"; cost answer shows "Projects start from USD 60"
  "What is the weather in Jakarta?": not_found template, no model call (log: outcome not_found, model null, latency 37 ms)
  "Tell me about the clinic system he built": gate passed, no key -> 503 unavailable bubble with Retry and Leave a message (log: code llm_auth)
  server log lines hold metadata only: no question or answer text, no IP
  message form: empty submit shows four field errors and focuses Name; valid submit without a store -> 503 -> "Couldn't send your message. Please email Sechan at ..."
  Esc closes, focus returns to the launcher (aria-expanded false); reopening focuses the first field of the visible form
  360: html overflow hidden and Lenis stopped while open, both restored on close; Tab from the last control wraps to the first; smallest target 44 px (coarse pointer)
  layout pass after the design note: source chips and copy/thumbs share one row in the 400 px panel (both rows end at 414 px), 32 px action buttons on fine pointers, privacy note 12 px; avatar replaced by the canvas file yuzu-avatar.webp (same face, 256 px)
  <html lang="id">: launcher "Tanya Yuzu", greeting, chips, placeholder and privacy note in Indonesian; back to "en" switches live
  ```
- date: 2026-12-15
- commit: 7090c53
- covers: [AC-100, AC-101, AC-102, AC-104, AC-105, AC-107, AC-111, AC-113, AC-114, AC-122, AC-123]

### EV-073 — Lint, typecheck, tests, build, context after the merge and restyle
- command: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run adapters:sync`, `npm run context:render`, `npm run context:validate`
- output:
  ```text
  eslint: exit 0; next typegen && tsc --noEmit: exit 0
  node --test: tests 162, pass 162, fail 0
  next build: exit 1 on the first run (Next.js security advisory for 16.4.2), exit 0 on the rerun; 21/21 static pages
  adapters:sync: 2 adapters; context:render: 4 files; context:validate: 0 errors (warnings only: last_verified older than 30 days)
  ```
- date: 2026-12-23
- commit: working tree of "feat(F-013): Yuzu in the cat-studio design, Ask Yuzu section", on merge commit 0c940e4
- covers: [AC-105, AC-106, AC-107]

### EV-074 — Browser on the production build at 360, 768, 1024, 1440 px
- command: `next start -p 3015` + a playwright-core script on local Chrome with pass/fail checks, run at four widths and again with reduced motion at 360 and 1440. No env vars set, so no Groq key and no store.
- output:
  ```text
  6 runs, 0 failed: no horizontal overflow; launcher never over the Menu pill, clear of footer links at the end of the page, ink colours there
  Menu > Ask Yuzu lands on the section (top 24 px; 150 px from 1024 up, so Yuzu is in view)
  card chip "Can I see your code?": panel opens with it answered, no request; focus in the panel; Escape returns focus to the chip
  card field "Tell me about the clinic system": 503 bubble with Retry and Leave a message; Escape still closes
  message form without a store: "Couldn't send your message. Please email Sechan at ..."; the fourth send within an hour gets 429 and the email fallback
  sources: BookMate opens /work/bookmate; from there Contact scrolls to that page's footer and Proof opens /#proof (top 24 px)
  reduced motion: 0 running animations; no console errors beyond the expected 503 and 429
  on the build before the last styling-only change, 360 and 1440: after a chip, Send, Retry and Stop focus is still in the panel; Retry resends the same question; Stop clears the loading line; reload keeps the conversation; New chat leaves four starters
  first visit: launcher absent at load, present about 2.5 s later when the intro ends (same earlier build); case page opened directly: launcher present (dev server)
  JavaScript off (768, same earlier build): no launcher, no buttons or fields in #ask, sample answers and email link visible
  smallest panel target: 44 px at 360, 36 px at 1440
  found and fixed: focus fell to the body after a chip, Send or a failed form send, so Escape did nothing; launcher missing on case pages opened directly; section links hit the hidden previous page after a client navigation
  ```
- date: 2026-12-23
- commit: same as EV-073
- covers: [AC-100, AC-101, AC-102, AC-103, AC-105, AC-106, AC-114, AC-116, AC-117, AC-119, AC-122, AC-125, AC-126, AC-127]

## Coverage

| Criterion | Evidence | Result |
|---|---|---|
| AC-100 to AC-102, AC-105 | EV-072, EV-074 | pass |
| AC-104 | EV-072 | pass |
| AC-103 | EV-074 | pass |
| AC-106, AC-107 | EV-070, EV-071, EV-072 | pass |
| AC-108 to AC-110, AC-112 | EV-070 (unit tests with a fake model) | pass in tests; live Groq not run |
| AC-111, AC-113 | EV-072 | pass |
| AC-114 | EV-072 | pass (form opens in the panel and posts to `/api/messages` only) |
| AC-117 | EV-074 | pass (Stop and Retry both used) |
| AC-119 | EV-070, EV-074 | pass (closing the tab relies on `sessionStorage`, not exercised) |
| AC-122 | EV-072, EV-074 | pass (no key: 503 bubble, FAQ chips still answer) |
| AC-123 | EV-072 | partial: server logs are metadata only; Supabase masking not run |
| AC-115, AC-118, AC-124 | none | not run: schema not applied |
| AC-116, AC-120, AC-121, AC-123 | EV-070 (unit tests), EV-074 | pass in tests; the message limit also seen in the browser, the shared limits need the store |
| AC-125 to AC-127 | EV-074 | pass |

## Not run

| Check | Reason | Residual risk |
|---|---|---|
| Live Groq answers, language of reply, rate-limit headers | `.env.local` not filled yet (owner fills it) | prompt quality and guard false positives unmeasured on real output |
| Supabase writes, grants query, cron with secret | SQL needs the owner's explicit go before it touches the shared project | RPC names or grants could need a fix on first run |
| Real phone keyboard (visualViewport) | no device in these sessions | sheet could sit under the keyboard on some browsers |
| Lighthouse on the home page | not run yet | widget is lazy, home stays static; impact expected small |

## Result

Partial. Code checks and the browser pass without external services; T-078 (live run with the owner's environment), the schema apply, and the owner's review of the new look (T-080) remain.
