---
inclusion: always          # always | fileMatch | manual
---

# Tech

Stack and commands. `npm run init` fills every `PRESET_` placeholder from the chosen app and database presets (`scripts/init/presets/`); everything else is filled from the real repository. A command listed here must exist and run.

## Stack

| Concern | Technology | Reason or constraint |
|---|---|---|
| Language and runtime | TypeScript 5 on Node 22+ (developed on Node 24) | |
| Application framework | Next.js 16.4 (App Router, Turbopack), React 19.3 | static content pages plus route handlers under `src/app/api/` (chat, feedback, messages, daily cron) for the F-013 chatbot (ADR-0010) |
| LLM provider | Groq chat completions over `fetch`, `openai/gpt-oss-20b` with fallback `openai/gpt-oss-120b` | no SDK; key `GROQ_API_KEY` is server-only; buffered responses so the output guard runs first (ADR-0010) |
| Styling | Tailwind CSS v4 (`@tailwindcss/turbopack`) | design tokens in `src/app/globals.css` |
| Motion | GSAP 3 + `@gsap/react` (`useGSAP`), ScrollTrigger, SplitText | one animation engine; no Framer Motion alongside it |
| Smooth scroll | Lenis, driven by the GSAP ticker | one scroll engine; disabled under `prefers-reduced-motion` |
| Data store | Supabase Postgres, schema `portfolio` in the owner's shared personal project (`ap-southeast-1`) | chatbot messages, masked chat logs, rate limits only; reached through token-gated RPC over `fetch`, never the secret key (ADR-0011); portfolio content stays typed data in `src/content/` |
| Test framework | Node test runner with type stripping (`node --test`) | content invariants; no browser test runner yet |
| Deployment target | Vercel Hobby, project `sechan-portfolio`, production branch `main` | canonical https://www.sechanalfarisi.dev; apex 308-redirects to www; DNS at name.com (A `@`, CNAME `www`); functions in `sin1` and one daily cron (`vercel.json`) |
| Source and test paths | `src/**`, `public/**` | globs used by `fileMatch` steering rules |

## Commands

Run these before claiming any task done. Report a command that cannot run; never claim its success. `none` means the preset has no command for that purpose; replace it when the project gains one.

| Purpose | Command |
|---|---|
| Install | `npm ci` |
| Analyze or lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Format check | `none` |
| Test | `npm test` |
| Build | `npm run build` |
| Run locally | `npm run dev` |
| Data store change check | `none` (SQL in `supabase/migrations/` is reviewed by hand and applied with the SQL editor or `execute_sql`; see `database.md`) |
| Context validation | `npm run context:validate` |

## Stack rules

- Server Components by default; client components opt in with `'use client'` and stay leaf-sized.
- Secrets are read in server code only; a variable reaches the browser only with the `NEXT_PUBLIC_` prefix.
- Route handlers validate every request body at the boundary and return typed errors.
- `npm run typecheck` at 0 errors and `npm run lint` clean before a task is done.
- `npm run typecheck` runs `next typegen` first: `next-env.d.ts` and `.next/types` (route props such as `LayoutProps`, static image modules) are generated, not committed, so a clean checkout has to create them before `tsc`.
- Next.js 16 differs from older versions; read the matching guide in `node_modules/next/dist/docs/` before using an unfamiliar API. `agentRules: false` in `next.config.ts` stops `next dev` from appending its own block to the rendered `AGENTS.md`.
- Every GSAP animation lives in a client component inside `useGSAP` (scoped, auto-reverted). Register plugins once in `src/lib/motion/`.
- Every animation has a `prefers-reduced-motion` path built with `gsap.matchMedia()`; content is readable with JavaScript disabled.
- Animate `transform` and `opacity` only; no layout properties in scroll-linked tweens.
- One exception (ADR-0012): illustrations may cycle a stepped SVG displacement filter (line boil) on fine pointers from 768 px; never on text, never scroll-linked, off under reduced motion.

## Environment and secrets

- Secrets come from the environment or a secret manager; `.env*`, key files, and store credentials are never read, printed, or committed by an agent.
- Example-config files (`.env.example` or equivalent) document required variables without values.
- Server-only variables (F-013): `GROQ_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `PORTFOLIO_DB_TOKEN`, `CRON_SECRET`; optional `GROQ_MODEL`, `GROQ_FALLBACK_MODEL`, `CHAT_MODEL_CALLS_PER_DAY` (default 150). None uses the `NEXT_PUBLIC_` prefix. The owner fills `.env.local` and the Vercel environment.

## Dependency policy

Before adding or replacing a dependency, state the problem it solves, the native alternative considered, maintenance health, runtime or bundle impact, and license. Approval rule: the owner approves every new or replaced dependency; record the approval in the task that adds it.

## Data store changes

Schema, rules, index, or migration changes are versioned files in the repository, reviewed like code. Append-only; destructive changes need explicit approval. The store's own rules are in the `database.md` steering file when a database preset was chosen.
