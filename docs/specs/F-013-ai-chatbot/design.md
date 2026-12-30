---
id: F-013
title: "Yuzu: AI chatbot with message inbox"
type: design
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-30
last_verified: 2026-12-30
requirements: [FR-060, FR-061, FR-062, FR-063, FR-064, FR-065, FR-066, FR-067, FR-068, FR-069]
supersedes: null
---

# Design: Yuzu, AI chatbot with message inbox

## Summary

Framework-free logic in `src/lib/chat/` (text pipeline, corpus, BM25, prompt, guard, Groq and Supabase clients, limiter, validation, orchestration), thin route handlers in `src/app/api/`, content in `src/content/` (`faq.ts`, `chat-copy.ts`), and a lazy client widget in `src/components/chat/`. It follows the existing split: content modules hold copy, `src/lib` holds testable logic, components take props and read no secrets.

## Current state

- F-013 was built on the old dark site and merged into the F-012 cat-studio design (T-080). F-012's design system wins everywhere. The footer gained an Ask Yuzu link, and its copyright row moved left to leave the launcher a resting place.
- Pages: the home page and `/work/[slug]`. Both mount the root layout, so the launcher is on both. Only the home page mounts `Intro`; a case page opened directly carries the boot script's `intro-skip` class, which the widget reads.
- Cache Components keeps the page you left in the document, hidden, so an id can match twice. Section lookups go through `findShown` in `src/lib/dom.ts`, also in F-012's `goToSection`.
- An independent review of the merged branch found ten problems; T-081 fixes them and gives every control its motion.
- `<html lang="en">` is hard-coded; F-012 will set it from the language toggle.

## Component changes

| Path | Change | Responsibility after change |
|---|---|---|
| `src/content/faq.ts` | new | the one source of FAQ facts: `faq` (12 approved entries, third person, EN and ID, for the chat) and `pageQuestions` (the six on the page, first person). `sameAs` names the chat entry a page question repeats; tests keep the two free of contradictions |
| `src/content/chat-copy.ts` | new | widget copy and reply templates in EN and ID; Ask card copy; section labels for source chips |
| `src/lib/chat/text.ts` | new | normalize, tokenize, synonyms, language detection |
| `src/lib/chat/corpus.ts`, `aliases.ts` | new | documents with ids, labels, site-absolute links (`/#section`, `/work/slug`), retrieval aliases |
| `src/lib/chat/bm25.ts` | new | index, search, gate |
| `src/lib/chat/retrieve.ts` | new | documents for one question; joins the turn that set the subject when the question names no project |
| `src/lib/chat/eval-set.ts` | new | labelled questions for NFR-014 |
| `src/lib/chat/prompt.ts` | new | system prompt, context framing, history window, canary |
| `src/lib/chat/guard.ts`, `redact.ts` | new | input heuristics, output guard, PII masking |
| `src/lib/chat/groq.ts` | new | fetch client, error map, fallback, JSON parsing |
| `src/lib/chat/supabase.ts` | new | PostgREST RPC client for the `portfolio` functions |
| `src/lib/chat/rate-limit.ts` | new | in-memory sliding window, client key hashing, limit rules; counts rules in order and stops at the first that blocks |
| `src/lib/chat/validate.ts` | new | request and message validation with typed errors |
| `src/lib/chat/answer.ts` | new | orchestration of one free-text question |
| `src/lib/chat/env.ts`, `http.ts` | new | env parsing; JSON error responses, origin and size checks |
| `src/lib/chat/server.ts` | new | per-instance singletons for the routes: index, store, limiter, canary |
| `src/lib/chat/client.ts` | new | browser-safe widget logic: language, chips, history, session restore, Markdown subset |
| `src/app/api/chat/route.ts`, `chat/feedback/route.ts`, `messages/route.ts`, `cron/daily/route.ts` | new | boundaries |
| `src/components/chat/*` | new | launcher (eager), panel, answer renderer, message form, hooks; `open-chat.ts` lets any control on the page open the panel with a question; `ask-controls.tsx` holds the card's client parts; `chat-panel-error.tsx` is the error boundary around the lazy panel; `use-phone.ts` is the one place that knows the sheet's breakpoint |
| `src/components/sections/ask.tsx` | new | Ask Yuzu card (Server Component) |
| `src/lib/dom.ts` | new | `findShown`: the match for a selector on the page in view |
| `src/components/sections/footer.tsx`, `src/app/page.tsx`, `src/components/sections/build.tsx` | Ask link and menu entry, `#build` anchor | targets for the menu and source chips |
| `src/app/layout.tsx` | mount `ChatWidget` | site-wide launcher |
| `src/app/globals.css` | chat tokens and keyframes | chat styling on the F-012 palette |
| `src/assets/art/yuzu-face.webp`, `yuzu-seat.webp` | reused from F-012 | avatar and seated Yuzu; the separate `public/chat/yuzu.webp` is gone |
| `supabase/migrations/20261215000000_portfolio_chatbot.sql` | new | schema `portfolio` |
| `vercel.json`, `.env.example`, `.gitignore` | new or changed | region `sin1`, daily cron, env names, `!.env.example` |

## Contracts

`POST /api/chat`. Request: `{ question: string, history?: { role: "user" | "assistant", content: string }[], locale: "en" | "id", conversationId?: uuid }`. Response 200: `{ status: "answered" | "not_found" | "off_topic" | "refused" | "private" | "small_talk" | "fallback", answer: string, sources: { id, label, href }[], offerMessage: boolean, replyLanguage: "en" | "id", logId: uuid | null }`; `logId` is null when no store is configured, and the widget then hides the rating buttons.

`POST /api/chat/feedback`: `{ logId: uuid, rating: "up" | "down" }` → 204.

`POST /api/messages`: `{ name, email, message, consent: true, website: "", elapsedMs: number, locale }` → 201 `{ ok: true }`. No conversation id: it would tie a name to a chat stored as masked. Validation errors 400 with `details: { field, code }[]`.

`GET /api/cron/daily` with `Authorization: Bearer <CRON_SECRET>` → 200 `{ deleted: {...} }`; otherwise 401.

Errors everywhere: `{ error: { code, message, details? } }`, codes `invalid_request`, `payload_too_large`, `forbidden_origin`, `rate_limited` (with `Retry-After`; `/api/chat` adds `details.scope`, `client` or `daily`), `unavailable`, `unauthorized`, `internal_error`.

## Data and state

- Widget state lives in `ChatPanel` (`useReducer`): messages, pending request, view (`chat` or `message`), feedback per log id. Persisted to `sessionStorage` key `yuzu:v1` (AC-119); nothing else is stored client-side.
- Locale: `useHtmlLang()` reads `document.documentElement.lang` on mount and observes it; values starting with `id` map to Indonesian (AC-111, AC-113). Earlier messages keep the text they were rendered with.
- Storage change: additive only, new schema in the shared project (ADR-0011).

## Error handling and security

| Failure | Detection | Handling | Visitor result |
|---|---|---|---|
| Rate limit | `hit_rate_limits` or memory limiter | 429 + `Retry-After`, scope `client` or `daily` | one message for "you asked a lot", another for the shared daily limit |
| Panel code blocked, or a render error | `catchError` boundary | the page stays; Retry makes a new import, because React keeps the failed one | dialog with email, Retry, Close |
| Gate miss | `bm25.gate` | template, no LLM | "I don't know" + Leave a message |
| Guard failure | `guard.checkAnswer` | fallback template with top sources | short reply + source chips |
| Groq down, malformed 200, stalled body | `LlmError`, then both models fail | 503 | error bubble, Retry, email |
| Supabase down | RPC timeout (3 s) or error | memory limiter, skip log; messages 503 | chat works; form shows email |
| Network or abort | fetch reject in widget | keep question, show Retry | error bubble |

## Styling

Chat classes use the tokens below, aliases of the F-012 palette in the `@theme` block of `globals.css`. Raw colours stay in that block (`tokens.test.ts`).

| Token | Value |
|---|---|
| `--color-chat-surface` / `-ink` / `-muted` | paper / ink / muted |
| `--color-chat-user-bg` / `-user-fg`, `--color-chat-bot-bg` | ink / paper, sand |
| `--color-chat-accent` / `-accent-fg`, `--color-chat-input-bg` | orange / ink, cream |
| `--color-chat-border`, `--color-chat-field` | `#e2cfc2`, `#9a8475` (form outlines, 3:1 on paper) |
| `--color-chat-launcher-bg` / `-fg`, `-bg-alt` / `-fg-alt` | orange / ink, ink / paper over the footer |
| `--radius-chat-panel` / `-sheet` / `-bubble` / `-tail` / `-pill` / `-field` | 36 / 30 / 20 / 6 / 999 / 16 px |

- Launcher: `.chat-dock` is a page-tall box that ends above the wordmark (`--wordmark-band`), and the launcher is sticky inside it, so it comes to rest without scroll code. An `IntersectionObserver` on the bottom 14% of the viewport sets `data-over="footer"` and `data-aside` (over anything marked `data-launcher-yields`).
- Panel: 400 px from 768 px up, below the Menu pill; a modal bottom sheet with a scrim on phones. Yuzu sits on its top edge and hides on short screens or with the keyboard up. While it is open, the card's Yuzu is hidden, so there is one on screen.
- Motion is CSS only. `.chat-button`, `.chat-chip`, `.chat-icon-button` and their siblings lift on hover and `:focus-visible`, their icon tilts or slides, and they shrink to 0.94 when pressed; hover sits inside `(hover: hover)` so it cannot stick after a tap. The panel, scrim, launcher and load error arrive and leave through transitions (`@starting-style`, `display` with `allow-discrete`), not keyframes: a browser starts no transition on a property a keyframe still drives, so closing during the entrance would jump. A browser without them opens and closes at once. New bubbles, chips and form notes share `.chat-enter`.
- The Ask card's entrance uses the shared `Scene` attributes. GSAP leaves an inline transform and opacity on what it moves, so the slot carries the entrance, `.ask-card` inside it the tilt and lift, and Yuzu's `data-pop` sits inside the seat that empties while the panel is open.
- Loading is a text line ("Yuzu is checking the site") with a gentle shimmer, never dots, circles, or counters; answers fade in block by block. Both are off under reduced motion.
- Differences from the canvas: the intro says "how to work with Sechan" (it said "when Sechan is free", which the site does not publish); no drag handle and no "sits bottom right" note; form outlines are darker for contrast; Yuzu sits 52 px further left so the Menu pill does not cover her paw.

## Testing

| Requirement or risk | Test | Layer |
|---|---|---|
| NFR-014, AC-106, AC-107 | `eval.test.ts`: hit@4 and gate rates over `eval-set.ts` | unit |
| AC-105, BR-031, BR-037 | `faq.test.ts`: 12 entries, EN and ID, 4 starters, email matches profile, price wording; page questions keep their order and state no name or number the chat FAQ lacks | unit |
| BR-030, BR-033, AC-106 | `corpus.test.ts`: unique ids, every link matches a real section id or case page, no student ID, phone, or private email | unit |
| AC-108, AC-109, AC-110 | `guard.test.ts`, `answer.test.ts` with a fake model | unit |
| AC-112 | `text.test.ts`: language detection; `answer.test.ts`: reply language | unit |
| AC-116, AC-120 | `validate.test.ts` | unit |
| AC-121 | `rate-limit.test.ts` with injected clock: one flooding client leaves the shared quota alone | unit |
| AC-128 | `retrieve.test.ts`, `answer.test.ts`: follow-ups keep their subject, unrelated questions do not pass | unit |
| AC-129 | `guard.test.ts`: buyer questions in both languages pass, private and injection sentences stay blocked | unit |
| AC-116, BR-034 | `store.test.ts`: RPC parameters match the migration, every function is revoked by name, no chat id in `messages` | unit |
| BR-035 | `faq.test.ts`: the privacy line names Groq and the storage time in both languages | unit |
| EC-011, NFR-012 | `groq.test.ts`: fallback, retry, timeout, malformed 200, stalled body, key never in errors | unit |
| AC-123 | `redact.test.ts` | unit |
| AC-100 to AC-104, AC-111, AC-113, AC-114 to AC-119 | browser check at 360, 768, 1024, 1440 px, reduced motion, keyboard only | manual, recorded as EV |
| AC-125 to AC-127, AC-103 | browser check of the card, its chips and field, and JavaScript off | manual, recorded as EV |
| AC-130 to AC-132 | browser check with the panel's chunk blocked, a faked daily limit, and the computed style of every control at rest, focused, hovered and pressed | manual, recorded as EV |
| AC-115, AC-118, AC-124 | local run against the applied schema with the owner's env | manual, recorded as EV |

## Owner setup (once)

1. Generate the token locally: `node -e "const c=require('crypto');const t=c.randomBytes(32).toString('base64url');console.log('PORTFOLIO_DB_TOKEN='+t);console.log('hash '+c.createHash('sha256').update(t).digest('hex'))"`.
2. Supabase SQL editor (Fluxa project): `insert into portfolio.settings (id, token_sha256) values (true, '<hash>') on conflict (id) do update set token_sha256 = excluded.token_sha256, updated_at = now();`. Only the hash goes into the database.
3. Supabase dashboard → Project Settings → Data API → Exposed schemas: add `portfolio`.
4. `.env.local` and Vercel env: `GROQ_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `PORTFOLIO_DB_TOKEN`, `CRON_SECRET`; optional `GROQ_MODEL`, `GROQ_FALLBACK_MODEL`, `CHAT_MODEL_CALLS_PER_DAY`. `.env.example` lists them.
5. After deploy, Vercel → Firewall → one rate-limit rule: path `/api/chat`, 10 requests per 60 s per IP, action deny.

## Out of scope

- The site-wide language toggle and `<html lang>` switching (F-012).
