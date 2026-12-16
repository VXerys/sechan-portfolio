---
id: F-013
title: "Yuzu: AI chatbot with message inbox"
type: design
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-15
last_verified: 2026-12-15
requirements: [FR-060, FR-061, FR-062, FR-063, FR-064, FR-065, FR-066, FR-067, FR-068]
supersedes: null
---

# Design: Yuzu, AI chatbot with message inbox

## Summary

Framework-free logic in `src/lib/chat/` (text pipeline, corpus, BM25, prompt, guard, Groq and Supabase clients, limiter, validation, orchestration), thin route handlers in `src/app/api/`, content in `src/content/` (`faq.ts`, `chat-copy.ts`), and a lazy client widget in `src/components/chat/`. It follows the existing split: content modules hold copy, `src/lib` holds testable logic, components take props and read no secrets.

## Current state

- Single page `src/app/page.tsx`, root layout `src/app/layout.tsx` with site-wide client pieces (`SmoothScroll`, `Intro`, `Cursor`). No route handlers, no env vars, no `.env.example`.
- Intro completion is published by `src/lib/motion/intro-state.ts` (`whenIntroDone`); scroll lock by `setScrollLocked` in `src/components/motion/smooth-scroll.tsx`.
- Every project renders with `id={project.slug}` (case study or More work row), and sections use `#about`, `#work`, `#experience`, `#capabilities`, `#testimonials`, `#contact`.
- `<html lang="en">` is hard-coded; F-012 will set it from the language toggle.

## Component changes

| Path | Change | Responsibility after change |
|---|---|---|
| `src/content/faq.ts` | new | 12 approved FAQ entries, EN and ID, starter flags, follow-up order |
| `src/content/chat-copy.ts` | new | widget copy and reply templates in EN and ID; avatar constant |
| `src/lib/chat/text.ts` | new | normalize, tokenize, synonyms, language detection |
| `src/lib/chat/corpus.ts`, `aliases.ts` | new | documents with ids, labels, anchors, retrieval aliases |
| `src/lib/chat/bm25.ts` | new | index, search, gate |
| `src/lib/chat/eval-set.ts` | new | labelled questions for NFR-014 |
| `src/lib/chat/prompt.ts` | new | system prompt, context framing, history window, canary |
| `src/lib/chat/guard.ts`, `redact.ts` | new | input heuristics, output guard, PII masking |
| `src/lib/chat/groq.ts` | new | fetch client, error map, fallback, JSON parsing |
| `src/lib/chat/supabase.ts` | new | PostgREST RPC client for the `portfolio` functions |
| `src/lib/chat/rate-limit.ts` | new | in-memory sliding window, client key hashing, limit rules |
| `src/lib/chat/validate.ts` | new | request and message validation with typed errors |
| `src/lib/chat/answer.ts` | new | orchestration of one free-text question |
| `src/lib/chat/env.ts`, `http.ts` | new | env parsing; JSON error responses, origin and size checks |
| `src/lib/chat/server.ts` | new | per-instance singletons for the routes: index, store, limiter, canary |
| `src/lib/chat/client.ts` | new | browser-safe widget logic: language, chips, history, session restore, Markdown subset |
| `src/app/api/chat/route.ts`, `chat/feedback/route.ts`, `messages/route.ts`, `cron/daily/route.ts` | new | boundaries |
| `src/components/chat/*` | new | launcher (eager), panel, answer renderer, message form, hooks |
| `src/app/layout.tsx` | mount `ChatWidget` | site-wide launcher |
| `src/app/globals.css` | chat tokens and keyframes | styling contract for F-012 |
| `public/chat/yuzu.webp` | new | Yuzu face: 256 px square crop of the open-eyes frame of the design sprite; the path lives in `yuzuAvatar` |
| `supabase/migrations/20261215000000_portfolio_chatbot.sql` | new | schema `portfolio` |
| `vercel.json`, `.env.example`, `.gitignore` | new or changed | region `sin1`, daily cron, env names, `!.env.example` |

## Contracts

`POST /api/chat`. Request: `{ question: string, history?: { role: "user" | "assistant", content: string }[], locale: "en" | "id", conversationId?: uuid }`. Response 200: `{ status: "answered" | "not_found" | "off_topic" | "refused" | "private" | "small_talk" | "fallback", answer: string, sources: { id, label, href }[], offerMessage: boolean, replyLanguage: "en" | "id", logId: uuid | null }`; `logId` is null when no store is configured, and the widget then hides the rating buttons.

`POST /api/chat/feedback`: `{ logId: uuid, rating: "up" | "down" }` → 204.

`POST /api/messages`: `{ name, email, message, consent: true, website: "", elapsedMs: number, locale, conversationId? }` → 201 `{ ok: true }`; validation errors 400 with `details: { field, code }[]`.

`GET /api/cron/daily` with `Authorization: Bearer <CRON_SECRET>` → 200 `{ deleted: {...} }`; otherwise 401.

Errors everywhere: `{ error: { code, message, details? } }`, codes `invalid_request`, `payload_too_large`, `forbidden_origin`, `rate_limited` (with `Retry-After`), `unavailable`, `unauthorized`, `internal_error`.

## Data and state

- Widget state lives in `ChatPanel` (`useReducer`): messages, pending request, view (`chat` or `message`), feedback per log id. Persisted to `sessionStorage` key `yuzu:v1` (AC-119); nothing else is stored client-side.
- Locale: `useHtmlLang()` reads `document.documentElement.lang` on mount and observes it; values starting with `id` map to Indonesian (AC-111, AC-113). Earlier messages keep the text they were rendered with.
- Storage change: additive only, new schema in the shared project (ADR-0011).

## Error handling and security

| Failure | Detection | Handling | Visitor result |
|---|---|---|---|
| Rate limit | `hit_rate_limits` or memory limiter | 429 + `Retry-After` | limit message, email link |
| Gate miss | `bm25.gate` | template, no LLM | "I don't know" + Leave a message |
| Guard failure | `guard.checkAnswer` | fallback template with top sources | short reply + source chips |
| Groq down | both models fail | 503 | error bubble, Retry, email |
| Supabase down | RPC timeout (3 s) or error | memory limiter, skip log; messages 503 | chat works; form shows email |
| Network or abort | fetch reject in widget | keep question, show Retry | error bubble |

## Styling contract (F-012 hand-off)

Widget classes use only these tokens from `@theme` in `globals.css`. Current values map to the live dark palette; the F-012 column is the redesign's target from the design canvas (may still change).

| Token | Now | F-012 target |
|---|---|---|
| `--color-chat-surface` | `#161614` | `#fffaf6` |
| `--color-chat-ink` | `#efede6` | `#141210` |
| `--color-chat-muted` | `#a3a199` | `#5d544b` |
| `--color-chat-user-bg` / `-user-fg` | `#efede6` / `#0c0c0b` | `#141210` / `#fffaf6` |
| `--color-chat-bot-bg` | `#22221f` | `#f3e4da` |
| `--color-chat-accent` / `-accent-fg` | `#d4ff3a` / `#0c0c0b` | `#ff5a1f` / `#141210` |
| `--color-chat-input-bg` | `#0c0c0b` | `#f6ede6` |
| `--color-chat-border` | `#2f2f2b` | `#f3e4da` (chips `#e2cfc2`) |
| `--color-chat-launcher-bg` / `-fg` | accent / accent-fg | `#ff5a1f` / `#141210`; over the orange footer `#141210` / `#fffaf6` |
| `--radius-chat-panel` | `36px` (sheet `30px 30px 0 0`) | same |
| `--radius-chat-bubble` / `--radius-chat-tail` | `20px` / `6px` | same |
| `--radius-chat-pill` / `--radius-chat-field` | `999px` / `16px` | same |
| `--shadow-chat` | `0 24px 48px rgb(0 0 0 / 0.45)` | `0 24px 48px rgba(20,18,16,.18)` |

Launcher alternates: `--color-chat-launcher-bg-alt` and `-fg-alt` apply while the footer (`#contact`) is under the launcher. Loading is a text line ("Yuzu is checking the site") with a gentle shimmer, never dots, circles, or counters; answers fade in block by block, both off under reduced motion.

## Testing

| Requirement or risk | Test | Layer |
|---|---|---|
| NFR-014, AC-106, AC-107 | `eval.test.ts`: hit@4 and gate rates over `eval-set.ts` | unit |
| AC-105, BR-031, BR-037 | `faq.test.ts`: 12 entries, EN and ID, 4 starters, email matches profile, price wording | unit |
| BR-030, BR-033 | `corpus.test.ts`: unique ids, anchors exist, no student ID, phone, or private email | unit |
| AC-108, AC-109, AC-110 | `guard.test.ts`, `answer.test.ts` with a fake model | unit |
| AC-112 | `text.test.ts`: language detection; `answer.test.ts`: reply language | unit |
| AC-116, AC-120 | `validate.test.ts` | unit |
| AC-121 | `rate-limit.test.ts` with injected clock | unit |
| EC-011, NFR-012 | `groq.test.ts`: fallback, retry, timeout, key never in errors | unit |
| AC-123 | `redact.test.ts` | unit |
| AC-100 to AC-104, AC-111, AC-113, AC-114 to AC-119 | browser check at 360, 768, 1280 px, reduced motion, keyboard only | manual, recorded as EV |
| AC-115, AC-118, AC-124 | local run against the applied schema with the owner's env | manual, recorded as EV |

## Owner setup (once)

1. Generate the token locally: `node -e "const c=require('crypto');const t=c.randomBytes(32).toString('base64url');console.log('PORTFOLIO_DB_TOKEN='+t);console.log('hash '+c.createHash('sha256').update(t).digest('hex'))"`.
2. Supabase SQL editor (Fluxa project): `insert into portfolio.settings (id, token_sha256) values (true, '<hash>') on conflict (id) do update set token_sha256 = excluded.token_sha256, updated_at = now();`. Only the hash goes into the database.
3. Supabase dashboard → Project Settings → Data API → Exposed schemas: add `portfolio`.
4. `.env.local` and Vercel env: `GROQ_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `PORTFOLIO_DB_TOKEN`, `CRON_SECRET`; optional `GROQ_MODEL`, `GROQ_FALLBACK_MODEL`, `CHAT_MODEL_CALLS_PER_DAY`. `.env.example` lists them.
5. After deploy, Vercel → Firewall → one rate-limit rule: path `/api/chat`, 10 requests per 60 s per IP, action deny.

## Out of scope

- The site-wide language toggle and `<html lang>` switching (F-012).
