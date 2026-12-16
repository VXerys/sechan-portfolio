---
id: ADR-0011
title: "Store chatbot data in a portfolio schema of the shared personal Supabase project, behind token-gated functions"
type: adr
status: approved
tier: lite
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-15
last_verified: 2026-12-15
supersedes: null
---

# ADR-0011: Store chatbot data in a `portfolio` schema of the shared personal Supabase project, behind token-gated functions

## Context

F-013 needs a small data store for visitor messages, chat logs (redacted, 90 days), feedback, and rate-limit counters that work across Vercel instances. The owner chose to reuse his existing personal Supabase project (named "Fluxa", region `ap-southeast-1`) instead of creating a new one (chat, 2026-12-15). That project also holds the Fluxa finance app's data and its own Supabase CLI migration history.

## Decision drivers

1. A leak of the portfolio's environment must not expose any Fluxa data.
2. No change to Fluxa's tables, policies, or migration history.
3. Zero new npm dependencies.
4. The portfolio data can be moved out later without touching Fluxa.

## Options

### Option A — Secret key (service role) from the portfolio server

- Disadvantages: the secret key bypasses every RLS policy in the project, so a leaked portfolio env exposes all Fluxa data. Rejected.

### Option B — Tables in `public` with RLS policies for the publishable key

- Disadvantages: Fluxa's publishable key is public, so anyone could write directly and skip the site's rate limits; it also mixes portfolio objects into Fluxa's `public` schema.

### Option C — A dedicated `portfolio` schema reached only through token-gated SECURITY DEFINER functions

- Advantages: the server sends the publishable key plus a portfolio-only token; each function checks the token's SHA-256 against `portfolio.settings` before it writes. Tables have RLS enabled, no policies, and no grants to `anon` or `authenticated`, so nothing can be read through the API. One `drop schema portfolio cascade` removes everything.
- Disadvantages: one dashboard setting (expose the `portfolio` schema in the Data API); SQL is applied by hand.

## Decision

We will create schema `portfolio` with tables `settings`, `chat_logs`, `messages`, and `rate_limits`, and functions `log_chat`, `record_feedback`, `submit_message`, `hit_rate_limits`, and `daily_maintenance`. Each function is `security definer`, uses `set search_path = ''`, checks the token, and grants execute only to `anon`. The portfolio server calls them over PostgREST (`POST /rest/v1/rpc/<fn>` with `Content-Profile: portfolio`) using `fetch`, the publishable key, and `PORTFOLIO_DB_TOKEN`. The project's secret key is never used by the portfolio.

The SQL lives in `supabase/migrations/` in this repository and is applied with the SQL editor or the connector's `execute_sql`, never with `supabase db push` or `apply_migration`, so Fluxa's migration history stays untouched. The owner generates the token locally and stores only its hash in the database.

Applies to: F-013 data. Does not apply to: Fluxa's own schemas.

## Rationale

Option C gives least privilege: a leaked token lets an attacker add log or message rows and nothing else.

## Consequences

- Positive: Fluxa data is out of reach from the portfolio; no dependency; easy to move.
- Negative or cost: functions carry the validation; the database is shared, so a Fluxa outage also stops message storage (the chat itself keeps working with in-memory limits).
- Operational: a daily Vercel cron calls `daily_maintenance` for retention and keeps the free project from pausing after a week of inactivity.

## Risks

| Risk | Impact | Mitigation or verification |
|---|---|---|
| A function is left executable by `public` | anyone could call it without the token check | every function revokes `public` and checks the token first; verified with a grants query after applying |
| Fluxa's CLI later diffs the database | portfolio objects show up as drift | separate schema, recorded in Fluxa's card as a known foreign schema |
| Project paused for inactivity | messages fail | daily cron; the form falls back to email |

## Follow-up

`docs/steering/database.md`, F-013 design, T-071, and a note for the Fluxa project card.

## Revisit when

- The portfolio gets its own Supabase project, or the shared project nears the free-plan limits.
