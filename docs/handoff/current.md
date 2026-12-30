---
status: active
owner: "M Sechan Alfarisi"
session_date: "2026-12-30"
branch: "feat/F-013-on-staging"
base_commit: "92fcc60"
current_commit: "a57498d"
feature_id: "F-013"
task_id: "T-080"
expires_after: "2027-01-13"
---

# Session Handoff

## Session objective

Bring the Yuzu chatbot (F-013) onto the cat-studio design on `staging`, fix the ten findings of its code review, and give every chat control a motion of its own.

## Completed

- F-013 merged onto `staging` with the Ask Yuzu section, the launcher, the panel (sheet on phones), and the message form.
- Ten review findings fixed with tests: input filters that refused buyers, one address using up the message quota, consent text, follow-up questions, load failure, daily-limit text, malformed model replies, modal on phones only, function grants, fallback id.
- Spec: AC-128 to AC-132, T-081, EV-075, EV-076.

## Commands executed

- `npm run lint`, `npm run typecheck`: exit 0. `npm test`: 185/185.
- `npm run build`: compiles and prerenders, then exits 1 once with Next.js's security advisory for 16.4.2; the rerun exits 0.
- Headless Chrome on the production build at 360, 768, 1024, and 1440 px, and with reduced motion: no failures (EV-076).

## Uncommitted work

None in `D:/Projects/sechan-portfolio-yuzu`.

## Blockers

- The chat answers from the prepared FAQ only until the owner fills `GROQ_API_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `PORTFOLIO_DB_TOKEN`, and `CRON_SECRET`.
- The migration in `supabase/migrations/` has never been executed. It needs the owner's approval, then the live test (T-078).
- Next.js 16.4.2 has a security advisory. Upgrading needs the owner's approval.

## Exact next step

Merge F-014 (`feat/F-014-motion`) into `staging` on top of this, then run its quality gate (T-096).

Owner follow-ups carried over:
- Name the grey cat (A-020); copy says "the grey cat" until then.
- Review how Yuzu looks and moves (T-080), and decide how to be told about new messages.
- Rotate the clinic's old staging keys (commit e703484 in the clinic repo).
- Update about-me 07:534 and 07:132.
- Push or close `chore/F-008-renumber-ids`.

## Notes

- Lighthouse for F-012 (EV-056) and the LCP follow-up (T-069) are still open.
- The testimonials section stays hidden until an entry has a consent date (A-003).

## Do not do next

- Do not run the migration, `supabase db push`, or anything with a real key without the owner's go.
- Do not hide entrance content with `visibility`: it drops links from the tab order. Use opacity, as `scene.tsx` does.
- Do not split the hero headline into hidden words: it moves LCP to the end of the reveal.

## Validity

Valid until 2027-01-13 or the next commit.
