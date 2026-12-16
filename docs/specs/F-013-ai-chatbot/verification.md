---
id: F-013
title: "Yuzu: AI chatbot with message inbox"
type: verification
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-15
last_verified: 2026-12-15
requirements: [FR-060, FR-061, FR-062, FR-063, FR-064, FR-065, FR-066, FR-067, FR-068]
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
- commit: working tree on `feat/F-013-ai-chatbot`, base aff510d (uncommitted until the owner approves the widget)
- covers: [AC-106, AC-107, AC-108, AC-109, AC-110, AC-112, AC-116, AC-119, AC-120, AC-121, AC-123]

### EV-071 — Retrieval eval (NFR-014)
- command: `node --test src/lib/chat/eval.test.ts` and a scratch script printing the same counts
- output:
  ```text
  corpus 51 docs; answerable 48: hit@4 48/48, gate pass 48/48; unanswerable 15: rejected 14/15
  the one accepted negative is "student ID number", which checkInput stops as private before retrieval
  ```
- date: 2026-12-15
- commit: working tree, base aff510d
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
- commit: working tree, base aff510d
- covers: [AC-100, AC-101, AC-102, AC-104, AC-105, AC-107, AC-111, AC-113, AC-114, AC-122, AC-123]

## Coverage

| Criterion | Evidence | Result |
|---|---|---|
| AC-100 to AC-102, AC-104, AC-105 | EV-072 | pass |
| AC-103 | none | not run in the browser; the launcher renders nothing until the intro-done signal, which needs JavaScript |
| AC-106, AC-107 | EV-070, EV-071, EV-072 | pass |
| AC-108 to AC-110, AC-112 | EV-070 (unit tests with a fake model) | pass in tests; live Groq not run |
| AC-111, AC-113 | EV-072 | pass |
| AC-114 | EV-072 | pass (form opens in the panel and posts to `/api/messages` only) |
| AC-117 | EV-072 | partial: Retry appears on errors; Stop and a Retry click not exercised in the browser |
| AC-119 | EV-070 (session restore unit test) | partial: New chat and reload not exercised in the browser |
| AC-122 | EV-072 | pass (no key: 503 bubble, FAQ chips still answer) |
| AC-123 | EV-072 | partial: server logs are metadata only; Supabase masking not run |
| AC-115, AC-118, AC-124 | none | not run: schema not applied |
| AC-116, AC-120, AC-121, AC-123 | EV-070 (unit tests) | pass in tests; live limits not run |

## Not run

| Check | Reason | Residual risk |
|---|---|---|
| Live Groq answers, language of reply, rate-limit headers | `.env.local` not filled yet (owner fills it) | prompt quality and guard false positives unmeasured on real output |
| Supabase writes, grants query, cron with secret | SQL needs the owner's explicit go before it touches the shared project | RPC names or grants could need a fix on first run |
| Reduced motion in the browser | the in-app browser cannot emulate `prefers-reduced-motion`; CSS rules are in `globals.css` | low: shimmer, reveal and rise animations are each turned off by one media rule |
| Real phone keyboard (visualViewport) | no device in this session | sheet could sit under the keyboard on some browsers |
| Lighthouse on the home page | not run yet | widget is lazy, home stays static; impact expected small |

## Result

Partial. Code checks and the browser pass without external services; T-078 (live run with the owner's environment) and the schema apply remain.
