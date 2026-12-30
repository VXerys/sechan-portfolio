---
id: F-013
title: "Yuzu: AI chatbot with message inbox"
type: tasks
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-30
last_verified: 2026-12-30
requirements: [FR-060, FR-061, FR-062, FR-063, FR-064, FR-065, FR-066, FR-067, FR-068, FR-069]
supersedes: null
---

# Tasks: Yuzu, AI chatbot with message inbox

This file is the master for task status. `state.yaml`, `BRIEF.md`, and the progress views are rendered from it and never edited by hand.

## Rules for this feature

- Branch `feat/F-013-ai-chatbot` in the worktree `D:\Projects\sechan-portfolio-f013`; one combined PR at the end, opened only on the owner's go.
- Never read, print, or commit `.env*` files; `.env.example` lists names only.
- Writes to the shared Supabase project happen only after the owner's explicit go for that action, with the SQL shown first.

## Tasks

### T-070 — Steering, ADRs, and spec
- status: review
- requirements: [FR-060, FR-067, FR-068]
- depends_on: []
- evidence: [EV-070]

Scope: ADR-0010 and ADR-0011; `product.md`, `tech.md`, `structure.md` updates and a new `database.md` steering file; this spec; registry rows; `npm run adapters:sync`. Owner approval for the steering change: chat, 2026-12-15 (Q1, Q17).

### T-071 — Supabase schema `portfolio`
- status: planned
- requirements: [FR-065, FR-066, FR-067, FR-068]
- depends_on: [T-070]
- evidence: []

Scope: `supabase/migrations/20261215000000_portfolio_chatbot.sql` (tables, RLS, token check, five functions, grants). Applied to the shared project with `execute_sql` after the owner's go; a grants query proves `anon` can only execute the five functions. AC-115, AC-118, AC-123, AC-124.

Waiting: the owner's go to run the SQL on the shared project (shown before running).

### T-072 — FAQ and widget copy
- status: review
- requirements: [FR-061, FR-064]
- depends_on: [T-070]
- evidence: [EV-070, EV-071]

Scope: `src/content/faq.ts`, `src/content/chat-copy.ts`, tests. AC-104, AC-105, AC-111. BR-031, BR-037.

### T-073 — Retrieval and eval set
- status: review
- requirements: [FR-062]
- depends_on: [T-072]
- evidence: [EV-070, EV-071]

Scope: `text.ts`, `aliases.ts`, `corpus.ts`, `bm25.ts`, `eval-set.ts`, tests. AC-106, AC-107, NFR-014, BR-030, BR-033.

### T-074 — Prompt, guard, Groq client, orchestration
- status: review
- requirements: [FR-062, FR-063, FR-064]
- depends_on: [T-073]
- evidence: [EV-070]

Scope: `prompt.ts`, `guard.ts`, `redact.ts`, `groq.ts`, `answer.ts`, tests. AC-108, AC-109, AC-110, AC-112, EC-011, EC-014, EC-015.

### T-075 — Limits, validation, Supabase client
- status: review
- requirements: [FR-065, FR-067, FR-068]
- depends_on: [T-070]
- evidence: [EV-070]

Scope: `rate-limit.ts`, `validate.ts`, `supabase.ts`, `env.ts`, `http.ts`, tests. AC-116, AC-120, AC-121, AC-123, EC-010.

### T-076 — Route handlers and platform config
- status: review
- requirements: [FR-062, FR-065, FR-066, FR-067, FR-068]
- depends_on: [T-074, T-075]
- evidence: [EV-070]

Scope: `src/app/api/chat`, `chat/feedback`, `messages`, `cron/daily`; `vercel.json` (`sin1`, daily cron); `.env.example`; `.gitignore` exception. AC-120 to AC-124.

### T-077 — Yuzu widget
- status: review
- requirements: [FR-060, FR-061, FR-064, FR-065, FR-066]
- depends_on: [T-072, T-076]
- evidence: [EV-070, EV-072]

Scope: `src/components/chat/*`, launcher mount in `layout.tsx`, chat tokens in `globals.css`, avatar slot. AC-100 to AC-105, AC-111, AC-113, AC-114, AC-117 to AC-119, NFR-010, NFR-011. The owner approves the look before commit.

Avatar: `public/chat/yuzu.webp`, cropped from the design sprite (owner decision Q30). The owner approved the look (chat, 2026-12-16). Stays in review until Stop, New chat and reload are exercised in T-078.

### T-078 — Local end-to-end with the owner's environment
- status: planned
- requirements: [FR-062, FR-065, FR-066, FR-067, FR-068]
- depends_on: [T-071, T-076, T-077]
- evidence: []

The owner fills `.env.local` in the worktree. Ask the scripted questions (EN and ID, project deep-dive, unknown, off-topic, injection), send a test message, rate an answer, hit the limit, call the cron with and without the secret; record the Groq rate-limit headers.

### T-079 — Verification and handoff
- status: in_progress
- requirements: [FR-060, FR-061, FR-062, FR-063, FR-064, FR-065, FR-066, FR-067, FR-068]
- depends_on: [T-078]
- evidence: [EV-070, EV-072]

Lint, typecheck, test, build; browser check at 360, 768, 1280 px, reduced motion, keyboard only; `verification.md`, handoff, context render and validate; commit on the branch.

### T-080 — Yuzu in the cat-studio design, Ask Yuzu section
- status: review
- requirements: [FR-060, FR-061, FR-062, FR-065, FR-069]
- depends_on: [T-077]
- evidence: [EV-073, EV-074]

Scope: merge `feat/F-013-ai-chatbot` into the F-012 design on `feat/F-013-on-staging`; one FAQ source; source links that work from the home page and case pages; launcher, panel and message form restyled; `src/components/sections/ask.tsx`. AC-100 to AC-107, AC-114, AC-117, AC-119, AC-122, AC-125 to AC-127.

Waiting: the owner's review of the look on localhost.

### T-081 — Review fixes and motion for every control
- status: review
- requirements: [FR-060, FR-062, FR-065, FR-067, FR-068, FR-069]
- depends_on: [T-080]
- evidence: [EV-075, EV-076]

Scope: the ten findings of an independent review of the merged branch. (1) Input filters let buyers' questions through. (2) Client limits are checked before shared ones. (3) Consent text names Groq and the storage time, and a message carries no chat id. (4) Follow-ups keep their subject. (5) A panel that cannot load leaves the page up. (6) The shared daily limit has its own message. (7) A malformed or stalled Groq reply tries the next model. (8) The sheet is modal on phones only. (9) The migration revokes each function by name. (10) The fallback conversation id is a valid UUID. Also the owner's request that every button and card is animated. The migration was edited in place because it has never been applied. AC-102, AC-114, AC-116, AC-121, AC-128 to AC-132, BR-034 to BR-036, EC-011.

## Deferred

None yet.
