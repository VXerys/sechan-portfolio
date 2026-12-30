---
id: ADR-0010
title: "Add server route handlers and Groq as the chatbot's LLM provider"
type: adr
status: approved
tier: lite
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-15
last_verified: 2026-12-15
supersedes: null
---

# ADR-0010: Add server route handlers and Groq as the chatbot's LLM provider

## Context

The site was a static content site with no route handlers (`tech.md`). F-013 adds Yuzu, an AI assistant that answers visitor questions from the site's verified content and takes messages for the owner. Answering needs an LLM call with a secret key, which cannot run in the browser. The owner approved the change in chat on 2026-12-15 (F-013 grilling, Q1, Q4, Q11, Q17).

## Decision drivers

1. The API key never reaches the browser.
2. Zero new npm dependencies (dependency policy in `tech.md`).
3. Free-tier cost on Vercel Hobby and Groq.
4. Answers stay grounded in the site's content and are checked before a visitor sees them.

## Options

### Option A — Next.js route handlers plus Groq over `fetch`

- Advantages: runs in the same Vercel project; Groq's API is OpenAI-compatible, so plain `fetch` works and no SDK is needed; `openai/gpt-oss-20b` answers in well under a second.
- Disadvantages: the site gains a server surface that needs validation, rate limits, and abuse handling.

### Option B — A separate backend (Supabase Edge Function or another host)

- Advantages: keeps the Next.js app static.
- Disadvantages: a second deploy target, a second place for secrets, and cross-origin calls from the widget.

### Option C — A hosted chatbot vendor

- Disadvantages: no control over grounding or privacy, adds a third-party script, and usually costs money.

## Decision

We will add route handlers under `src/app/api/` (`chat`, `chat/feedback`, `messages`, `cron/daily`). The chat route calls Groq's chat completions endpoint (`https://api.groq.com/openai/v1/chat/completions`) with `fetch`: model `openai/gpt-oss-20b`, falling back to `openai/gpt-oss-120b` on 429, 5xx, or timeout. Responses are buffered (no streaming), so the output guard runs before the visitor sees the answer. The key lives only in the server environment variable `GROQ_API_KEY`.

Applies to: the F-013 chatbot. Does not apply to: the rest of the site, which stays statically rendered.

## Rationale

Option A meets every driver with the least moving parts. Model IDs were checked against Groq's docs on 2026-12-15: `llama-3.1-8b-instant` and `llama-3.3-70b-versatile` have a 16 August 2026 shutdown on the deprecations page, and the gpt-oss models are listed as production. Groq has no embeddings endpoint, which is why retrieval is lexical (F-013 design).

## Consequences

- Positive: the key stays on the server; no new dependency; one deploy.
- Negative or cost: every route handler must validate input and return typed errors (`tech.md` stack rule); the free-tier token limit caps how many questions the site can answer per minute.
- Operational: Vercel functions run in `sin1` (`vercel.json`), next to the Supabase project (ADR-0011).

## Risks

| Risk | Impact | Mitigation or verification |
|---|---|---|
| Groq retires a model ID | chat answers fail | model IDs come from env with code defaults; fallback model; FAQ chips keep working without the LLM |
| Prompt injection or invented facts | wrong or unsafe answer shown | strict retrieval gate, data-only prompt, output guard (F-013 design), guard tests |
| Quota exhaustion or abuse | answers unavailable | per-IP and global rate limits, gate before the LLM, Vercel WAF rule |

## Follow-up

F-013 `system-architecture.md`, `design.md`, tasks T-070 to T-079.

## Revisit when

- Groq changes its free tier or model lineup, or traffic outgrows the free limits.
