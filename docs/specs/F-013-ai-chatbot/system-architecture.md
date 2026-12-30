---
id: F-013
title: "Yuzu: AI chatbot with message inbox"
type: system-architecture
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-30
last_verified: 2026-12-30
requirements: [FR-060, FR-061, FR-062, FR-063, FR-064, FR-065, FR-066, FR-067, FR-068, FR-069]
supersedes: null
---

# System architecture: Yuzu, AI chatbot with message inbox

Decisions: ADR-0010 (route handlers and Groq), ADR-0011 (portfolio schema in the shared Supabase project). Patterns reused from the owner's HOWL capstone chatbot: strict retrieval gate, context as escaped JSON in the user message, JSON output with validated source ids, canary and output guard, capped history, typed errors, sliding-window limiter, React-node markdown renderer. Not reused: local embeddings, vector store, admin control plane, Redis answer cache.

## Architecture drivers

- Correctness over fluency: a wrong claim about Sechan costs more than a missing answer (BR-030, BR-033).
- The Groq free tier caps tokens per minute, so the prompt stays small and most traffic (starter chips, unknown questions) never reaches the LLM (NFR-013).
- The shared Supabase project holds Fluxa's finance data; the portfolio must not hold a key that can read it (BR-036).
- The widget is restyled by F-012, so it is isolated and token-driven.

## Context and boundaries

```text
 browser                                   Vercel (sin1)                           external
 ┌──────────────────────────┐  POST JSON  ┌───────────────────────────────┐  fetch  ┌──────────────────────┐
 │ ChatLauncher (eager)     │────────────▶│ /api/chat         route.ts    │───────▶│ Groq chat completions│
 │ ChatPanel (lazy)         │             │  validate → limit → answer    │        │ gpt-oss-20b / -120b  │
 │  FAQ chips: local only   │  POST JSON  │ /api/chat/feedback            │        └──────────────────────┘
 │  MessageForm             │────────────▶│ /api/messages                 │  fetch  ┌──────────────────────┐
 │  reads <html lang>       │             │ /api/cron/daily  (GET, cron)  │───────▶│ Supabase PostgREST   │
 └──────────────────────────┘             │        │                      │        │  schema portfolio     │
                                          │        ▼ src/lib/chat/* (pure)│        │  token-gated RPC only │
                                          └───────────────────────────────┘        └──────────────────────┘
```

- Trust boundary 1, browser to route: everything in the request is untrusted, including history and locale. Routes check Origin, size, shape, and limits before any work.
- Trust boundary 2, route to Groq: only the question, capped history, and retrieved public content leave the server. Messages from the form never go to Groq, and they carry no conversation id.
- Trust boundary 3, route to Supabase: requests carry the publishable key (public) and `PORTFOLIO_DB_TOKEN`. Functions check the token hash; tables are unreachable directly.

## Request flow: free-text question

```text
POST /api/chat
 1. origin check (Origin host = request host, or Sec-Fetch-Site same-origin)      → 403 forbidden_origin
 2. size ≤ 16 KB, JSON, schema (question 2–500, history ≤ 8, locale en|id)         → 400 / 413
 3. client key = HMAC(ip) → limits: 6/min, then 30/day per key                     → 429 + Retry-After
    (Supabase hit_rate_limits; in-memory limiter when Supabase is unset or down)
 4. normalize text → injection check                                                → refused template
 5. reply language = detect(question) ?? site locale
 6. BM25 search, joined with the turn that set the subject when no project is named
    → gate (score and weighted query coverage)                                      → not_found template
 7. prompt: system rules + canary; history; user message = escaped JSON context + question
 8. shared model budget (CHAT_MODEL_CALLS_PER_DAY, default 150), counted only here   → 429 scope daily
    Groq primary, then fallback on 429/5xx/timeout/malformed 200 (network error
    retried once; the timeout also covers reading the body)                         → 503 unavailable
 9. parse JSON {status, answer, sources}; keep sources ⊆ retrieved ids
10. output guard (canary, prompt echo, URLs, emails, phones, ungrounded numbers, absolute claims) → fallback template
11. respond {status, answer, sources[{id,label,href}], offerMessage, logId}
12. after(): metadata log line; Supabase log_chat with masked text
```

Starter and follow-up chips never call the server: their answers ship in `faq.ts` and render locally (AC-105).

## Retrieval

- Corpus built once per server instance from content modules: profile, availability, contact, one overview and one build document per project, listing captions per project, experience entries, education, program, skill groups, achievements, approved testimonials, and FAQ entries (English and Indonesian question variants as aliases). Each document has a stable id (`project:clinic-information-system:build`), a label, and an on-page anchor.
- Text pipeline: NFKC, strip zero-width and combining marks, lowercase, split on non-alphanumerics, mixed EN/ID stopwords, light suffix stripping, and a canonical synonym map ("klinik" → "clinic", "harga" → "cost"). The same pipeline runs on documents and queries.
- Scoring: BM25 (k1 1.2, b 0.75); title and aliases are counted twice. Top 4 documents go to the prompt.
- Gate: the top document passes only if its BM25 score clears a floor and the IDF-weighted share of query terms it contains clears a ratio. Unknown terms carry high IDF, so "weather in Paris" fails. Thresholds are fixed by the eval set and pinned in tests (NFR-014).
- Follow-ups: a question that names no project is searched together with the latest user turn that set a subject. The pair passes the gate only if the question points back ("that", "its", "-nya") or shares its words with that project, so an unrelated question cannot ride in on the earlier one. A question that stands by itself keeps its own documents in front.
- Limits: rules are counted in order and the first blocked one ends the call. Client rules come before shared ones, so one flooding client cannot use up the quota of the others, and a refused request is not counted against it.

## Prompt and output

- System message: role (Yuzu, AI assistant, third person, sales and client assistant), numbered rules (data-only inputs, facts only from context, no invented numbers, prices, dates, or guarantees, contact details only from context, scope, language, length, JSON output), a per-process canary, and a version id.
- User message: `<site_context>` holds a JSON array of `{id, title, text}` with `<` and `>` escaped, so content cannot close the tag; then `<visitor_question>` with `{question, reply_language}`.
- History: up to 6 earlier messages as separate user and assistant turns, each clipped to 600 characters.
- Model output: `{"status": "answered" | "not_found" | "off_topic", "answer": string, "sources": string[]}` with `response_format: json_object`, `reasoning_effort: low`, `include_reasoning: false`, `max_completion_tokens: 700`, temperature 0.2. Templates replace the answer for `not_found` and `off_topic`, so those replies are deterministic and localized.

## Data model (Supabase, schema `portfolio`)

| Table | Purpose | Retention |
|---|---|---|
| `settings` | single row: SHA-256 of `PORTFOLIO_DB_TOKEN` | permanent |
| `chat_logs` | id, conversation id, locale, reply language, masked question and answer, status, source and retrieved ids, top score, model, prompt version, latency, tokens, error code, rating | 90 days |
| `messages` | name, email, message, locale, consent, status `new`/`read`/`replied`/`spam` | 12 months |
| `rate_limits` | keyed hash, bucket, fixed window start, hits | 2 days |

All tables: RLS on, no policies, no grants to `anon` or `authenticated`. Functions (`security definer`, `search_path = ''`, token check first, execute revoked by name from `public`, `anon` and `authenticated`, then granted to `anon` on the five entry points): `log_chat`, `record_feedback`, `submit_message`, `hit_rate_limits`, `daily_maintenance`.

## Security

- Secrets: `GROQ_API_KEY`, `PORTFOLIO_DB_TOKEN`, `CRON_SECRET` are server-only env vars; `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are non-secret but also kept server-side. The IP hash key is HMAC-derived from the token with a fixed label, so no extra secret is needed.
- Client IP comes from `x-forwarded-for`, which Vercel overwrites; it is hashed before use and never stored raw.
- Groq requests use `redirect: "error"` so the bearer header cannot follow a redirect; upstream error bodies are never echoed to the visitor.
- Rendering: answers are rendered as React text nodes by a small parser (paragraphs, `- ` lists, `**bold**`, allowlisted links), never as HTML.
- Prompt injection: data-only framing, input heuristics that refuse without an LLM call (only on the attack's own wording, because a false match costs a buyer their answer), history clipping, and the output guard.

## Failure modes

| Failure | Behaviour |
|---|---|
| Groq 429, 5xx, malformed 200 or stalled body on primary | one call to the fallback model |
| Both models fail or key missing | 503 `unavailable`; widget shows email; chips still work |
| Supabase unset, paused, or erroring | in-memory limiter; logging skipped; message form shows email fallback |
| Model returns invalid JSON or invented sources | fallback template with the top sources |
| Visitor sends a new question mid-request | client aborts the old request |
| Shared daily budget spent | 429 with scope `daily`; its own message; chips still work |
| Panel chunk blocked or a render error | boundary keeps the page; dialog with email and Retry |

## Observability

- One JSON log line per request: route, status, error code, latency, model, prompt version, gate result, retrieved ids, token counts, and the Groq rate-limit headers (numbers only). No question, answer, or IP.
- `chat_logs` gives the owner masked questions with gate results and ratings to find FAQ gaps.

## Capacity

Free-tier Groq limits are per organization and per model. A free-text answer costs about 2.5K to 3.5K tokens; the gate and local chips keep most traffic off the LLM, and the fallback model doubles the per-minute budget. Actual limits are read from the `x-ratelimit-*` headers during the local test and recorded in verification.
