---
inclusion: fileMatch
fileMatchPattern: ["supabase/**", "src/lib/chat/supabase.ts"]
---

# Database: Supabase (PostgreSQL), shared project

Rules for every change under `supabase/**` and the portfolio's Supabase client. Adapted from the template's `supabase` preset for a schema that lives inside the owner's shared personal project (ADR-0011).

- Project: the owner's personal Supabase project, which also hosts the Fluxa app. The portfolio owns only the `portfolio` schema; every other schema belongs to Fluxa and is never read, altered, or dropped from this repository.
- Migration files: `supabase/migrations/<timestamp>_<name>.sql`, versioned and reviewed like code.
- Apply: paste into the Supabase SQL editor, or run through the Supabase connector's `execute_sql`, only after the owner's explicit go for that change. Never `supabase db push`, `supabase db reset`, or `apply_migration` against the shared project: they would write into Fluxa's migration history.

## Rules

- An applied migration file is never edited; a change is a new file.
- Every table has RLS enabled in the same file that creates it.
- Deny-all exception to the preset's "policies in the same migration" rule: portfolio tables have RLS on, no policies, and no grants to `anon` or `authenticated`. They are reached only through `security definer` functions with `set search_path = ''`, which check the SHA-256 of `PORTFOLIO_DB_TOKEN` against `portfolio.settings` before doing anything. Execute on those functions is revoked from `public` and granted to `anon` only.
- The project's secret (service role) key is never used by the portfolio and never appears in the repository or its environment.
- The token itself never enters the database or the repository; only its hash is stored, set by the owner.
- Destructive changes (drop, type narrowing, removing a token check) need owner approval. Removing everything is one statement: `drop schema portfolio cascade`.
- After applying, record a grants check in the feature's `verification.md`: `anon` may execute only the portfolio functions and has no table privileges.
- Retention is enforced in SQL by `portfolio.daily_maintenance`: chat logs 90 days, messages 12 months, rate-limit rows 2 days.
