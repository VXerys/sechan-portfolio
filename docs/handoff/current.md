---
status: active
owner: "M Sechan Alfarisi"
session_date: "2026-12-16"
branch: "feat/F-013-ai-chatbot"
base_commit: "aff510d"
current_commit: "7090c53"
feature_id: "F-013"
task_id: "T-079"
expires_after: "2026-12-22"
---

# Session Handoff

## Session objective

F-013 Yuzu: an AI chatbot on the portfolio that answers from site content (BM25 retrieval, Groq), explains each project like an honest sales assistant, follows the site language (`<html lang>`), and lets visitors leave a message stored in a `portfolio` schema inside the owner's shared Supabase project. Worktree `D:\Projects\sechan-portfolio-f013`.

## Completed

- Steering and ADRs: ADR-0010 (route handlers, Groq), ADR-0011 (portfolio schema in the shared Supabase project); `product.md`, `tech.md`, `structure.md`, new `database.md`; adapters synced.
- Spec `docs/specs/F-013-ai-chatbot/` (full tier), FAQ (12 entries, EN and ID) and widget copy.
- `src/lib/chat/`: retrieval, eval set, prompt, guard, PII masking, Groq client with fallback, limiter, validation, Supabase RPC client, env, HTTP helpers, server singletons, browser-safe widget logic.
- Routes: `/api/chat`, `/api/chat/feedback`, `/api/messages`, `/api/cron/daily`; `vercel.json` (`sin1`, daily cron); `.env.example`; `.gitignore` exception.
- Widget `src/components/chat/` mounted in `layout.tsx`; chat tokens in `globals.css`; avatar `public/chat/yuzu.webp` cropped from the design sprite.
- SQL file `supabase/migrations/20261215000000_portfolio_chatbot.sql` (not applied).

## Commands executed

- `npm run lint`, `npm run typecheck`: clean.
- `npm test`: 140/140.
- `npm run build`: passes; `/` static, API routes dynamic. Next printed a security advisory for 16.4.2 (no upgrade done).
- `npm run context:render`, `npm run context:validate`: 0 errors.
- Browser at 1280, 768, 360 px without key or store: EV-072.

## Uncommitted work

None. The owner approved the widget look on 2026-12-16; commits on `feat/F-013-ai-chatbot`: 46d7bee (spec, ADRs, steering), 7090c53 (implementation), then this evidence update. Not pushed.

## Blockers

- Owner's go to run the SQL on the shared Supabase project (T-071), then the owner's manual steps in `design.md` (token, hash insert, exposed schema, env).
- `.env.local` in the worktree, filled by the owner, for T-078.

## Exact next step

After the owner's go: run the SQL with `execute_sql`, run the grants query, then T-078 with the owner's `.env.local`.

Owner follow-ups:
- Update about-me with the new FAQ facts (design workflow, maintenance, international clients, reply time, price from USD 60).
- Update the inzta-website card: the owner designed the marketplace listing visuals.
- Note the foreign `portfolio` schema in the Fluxa project card.
- Next.js security advisory on 16.4.2: decide on an upgrade (dependency change).
- Rotate the clinic's old staging keys (commit e703484 in the clinic repo).
- Push or close `chore/F-008-renumber-ids`.

## Do not do next

- Do not read or print `.env*`; do not use the Fluxa secret key.
- Do not run `supabase db push` or `apply_migration` against the shared project.
- F-012 merges first; rebase F-013 over `_index.md`, `tech.md`, and `product.md` then.

## Validity

Valid until 2026-12-22 or the next commit.
