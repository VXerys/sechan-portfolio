---
id: F-013
title: "Yuzu: AI chatbot with message inbox"
type: requirements
status: implementing
tier: full
owner: "M Sechan Alfarisi"
created: 2026-12-15
last_updated: 2026-12-30
last_verified: 2026-12-30
supersedes: null
---

# Requirements: Yuzu, AI chatbot with message inbox

Decisions come from the owner's answers in the F-013 grilling (chat, 2026-12-15, rounds 1 to 4). ID block reserved for this feature: FR-060 to 079, AC-100 to 139, BR-030 to 049, EC-010 to 029, NFR-010 to 019.

## Problem

Recruiters and clients skim the site in under two minutes. Common questions (freelance availability, stack, location, price, how to start) have answers spread across sections or nowhere at all, and a visitor who wants to reach Sechan has to leave for a mail app. The owner wants an assistant that answers like a friendly sales assistant, explains each project in depth, and takes messages for him.

## Goal

A visitor gets a correct, sourced answer in seconds and can leave a message without leaving the page.

- Starter questions answer instantly from approved FAQ copy.
- Free-text questions about Sechan's work are answered only from site content, with source links.
- Unknown or off-topic questions get an honest "I don't know" with a path to Sechan.

## Non-goals

- Streaming answers, voice input, analytics dashboards, an admin UI for messages (the owner reads them through his own Supabase connection).
- An "Ask Yuzu about this project" button inside case studies (deferred).

## Actors

- ACTOR-001: visitor (recruiter, client, reviewer), anonymous, no sign-in.
- ACTOR-002: owner, reads messages and logs in Supabase.
- ACTOR-003: Vercel cron, authenticated by `CRON_SECRET`.

## Functional requirements

### FR-060 — Launcher and panel

- AC-100: Given the intro has finished, when the page is idle, then an "Ask Yuzu" launcher with the cat avatar sits at the bottom right and is reachable by Tab. It never covers the floating Menu pill, the footer links or the wordmark: it steps aside over the Ask card and the footer content, returns on keyboard focus, and rests beside the copyright line in its ink colours.
- AC-101: Given the launcher, when it is activated by click, Enter, or Space, then the panel opens with focus in the input; Esc or Close shuts it and returns focus to the control that opened it. Focus stays in the panel when a chip, Send or Retry disappears after use.
- AC-102: Given a viewport under 768 px, when the panel opens, then it is a full-width modal bottom sheet: page scroll is locked, `aria-modal` is set, everything behind it is inert, and Tab stays inside it. From 768 px up the page beside it stays usable.
- AC-103: Given JavaScript is disabled, when the page loads, then no launcher shows and all site content stays readable.
- AC-130: Given the panel's code cannot be loaded or fails while rendering, when the visitor opens it, then the page stays up and a small dialog shows the email, Retry, and Close; Retry fetches the code again and keeps the question that was asked.
- AC-132: Given motion is allowed, then every control in the chat and on the Ask card moves on hover, on keyboard focus, and when pressed; the launcher, panel, scrim and load error arrive and leave with a short movement; the sheet keeps its height between the chat and the message form; and the Ask card's parts arrive on scroll with Yuzu last. With reduced motion nothing moves.

### FR-061 — Starter and follow-up questions

- AC-104: Given an empty conversation, when the panel opens, then the greeting and four starter questions show (freelance, stack, location, how to start).
- AC-105: Given a starter or follow-up chip, when it is chosen, then the approved FAQ answer appears word for word without a network request, followed by two FAQ questions not yet asked.

### FR-062 — Grounded free-text answers

- AC-106: Given a question about Sechan's projects, skills, experience, or working with him, when it is sent, then Yuzu answers from retrieved site content in about 120 words or fewer and shows 1 to 3 source chips that link to a home page section or a case page, and work from both.
- AC-107: Given a question whose best match does not pass the retrieval gate, when it is sent, then no LLM call is made and Yuzu says it does not know, offering "Leave a message" and the email.
- AC-108: Given an off-topic request or a prompt-injection attempt, when it is sent, then Yuzu declines in one sentence and steers back to Sechan's work, without revealing its instructions.
- AC-109: Given a model answer containing the canary, eight or more consecutive words of the system prompt, or a URL, email, phone number, or number absent from the retrieved content, when the guard runs, then the visitor sees the fallback reply with source chips instead.
- AC-128: Given a question that names no project ("How long did that take?"), when an earlier turn set the subject, then both are searched together and the answer stays on that project; an unrelated question still gets "I don't know".
- AC-129: Given a buyer's question that uses words an attack or a request for private details also uses ("Can Sechan integrate WhatsApp into my store?", "Can he act as our technical lead for three months?"), when it is sent, then it is answered like any other. Asking for Sechan's own number, or to reach him on a private channel, still gets the email.

### FR-063 — Sales-assistant role

- AC-110: Given a question such as "Tell me about the clinic system", when it is answered, then the reply covers the client's problem, what Sechan built, the result, and the stack, ends with one next step, and contains no absolute claim ("100%", "guaranteed", "dijamin", "selamanya").

### FR-064 — Language

- AC-111: Given `<html lang>` starting with "id", when the panel renders, then UI copy, greeting, and FAQ answers are Indonesian; otherwise they are English.
- AC-112: Given a question clearly written in the other supported language, when it is answered, then the reply follows the question; an ambiguous question follows the site language.
- AC-113: Given the language changes during a conversation, when the attribute updates, then UI copy switches and earlier answers stay as they were.

### FR-065 — Leave a message

- AC-114: Given the panel, when "Leave a message" is chosen, then a form with name, email, message, and consent opens inside the panel; its content never reaches the LLM and carries no link to the visitor's chat.
- AC-115: Given valid fields and consent, when the form is sent, then the message is stored with status `new` and the visitor sees a confirmation.
- AC-116: Given invalid fields, no consent, a filled honeypot, a send within 3 s of opening, or a rate-limit hit, when the form is sent, then nothing is stored; field errors or the email fallback show, except the honeypot case, which shows success.

### FR-066 — Conversation controls and feedback

- AC-117: Given a pending answer, when Stop is pressed, then the request aborts and the input is usable again; given an error, Retry resends the last question.
- AC-118: Given an answer, when Copy or thumbs up or down is used, then the text is copied with a visible "Copied", or the rating is stored against that answer's log row.
- AC-119: Given New chat, when it is used, then the conversation clears; a reload in the same tab keeps the conversation and closing the tab drops it.

### FR-067 — Abuse protection and typed errors

- AC-120: Given a body over 16 KB, invalid JSON, a question outside 2 to 500 characters, more than 8 history items, or a cross-site Origin, when it reaches `/api/chat`, then the route returns 4xx with `{ error: { code, message } }` and does not call Groq.
- AC-121: Given more than 6 questions in a minute or 30 in a day from one client, when the next arrives, then the route returns 429 with `Retry-After` and the widget shows a limit message with the email. A refused request uses up none of the quota all visitors share.
- AC-131: Given the daily budget shared by all visitors is spent, when a question needs the model, then the widget says that this shared limit was reached, not that the visitor asked too much.
- AC-122: Given `GROQ_API_KEY` is missing or both models fail, when a free-text question arrives, then the route returns 503 `unavailable` and the FAQ chips still work.

### FR-068 — Privacy, logging, and retention

- AC-123: Given any chat request, when it is logged, then server logs carry metadata only; Supabase stores question and answer with emails and phone numbers masked; client IPs appear only as keyed hashes in rate-limit rows.
- AC-124: Given the daily cron with the right secret, when it runs, then chat logs older than 90 days, messages older than 12 months, and rate-limit rows older than 2 days are deleted; without the secret it returns 401.

### FR-069 — Ask Yuzu section

- AC-125: Given the home page, when the visitor reaches `#ask`, then an orange card explains how Yuzu works, with Yuzu seated on a sample chat of two approved FAQ answers, word for word. The section menu and footer link to it.
- AC-126: Given a suggested question or the field in the card, when it is used, then the real panel opens with that question asked; closing returns focus to the control used.
- AC-127: Given JavaScript is disabled, when the card renders, then the sample answers and the email link show, with no button or field that does nothing.

## Business and validation rules

- BR-030: Yuzu's knowledge is `src/content/portfolio.ts`, approved testimonials, `src/content/faq.ts`, and the listing captions in `src/content/listing-copy.ts`. The about-me knowledge base is never ingested (it holds a student ID and private emails).
- BR-031: FAQ answers are the owner's approved wording of 2026-12-15. The Indonesian versions are reviewed by the owner with the widget.
- BR-032: Yuzu talks about Sechan in the third person, says it is an AI, and makes no commitment beyond the FAQ (price, start date, reply time).
- BR-033: Neither the corpus nor an answer contains phone numbers, the student ID, private emails, or client data beyond what the site shows.
- BR-034: Messages need consent, are stored without passing through the LLM and without a chat id, and are deleted after 12 months.
- BR-035: Chat logs keep masked text for 90 days; raw IPs are never stored. The line under the field says that Groq processes the questions and that questions and answers are stored for 90 days.
- BR-036: The portfolio reaches Supabase only with the publishable key and `PORTFOLIO_DB_TOKEN`; the project's secret key is never used (ADR-0011).
- BR-037: Price is stated only as in the FAQ: from USD 60, depending on scope.

## Edge cases and failure states

- EC-010: Supabase unset or down: chat works with in-memory limits and no log; the message form shows the email fallback.
- EC-011: Groq returns 429, 5xx, or a malformed 200, or stalls while sending the body, on the primary model: one fallback call; if both fail, 503 and FAQ chips keep working.
- EC-012: A new question while one is pending: the old request aborts.
- EC-013: Offline or network error: an error bubble with Retry and the email.
- EC-014: Zero-width characters, homoglyph tricks, or control characters: normalized before validation and matching.
- EC-015: Forged assistant turns in the history: history is treated as data, clipped, and capped at 8 items.

## Non-functional requirements

- NFR-010: Performance. The panel code loads on first open, not with the page; home Lighthouse performance and accessibility stay at 90 or above.
- NFR-011: Accessibility. WCAG 2.2 AA contrast for chat tokens, targets of 24 px or more (44 px on coarse pointers), `role="log"` with polite live updates, and a reduced-motion path.
- NFR-012: Security. No secret reaches a client bundle; every route validates input at the boundary.
- NFR-013: Cost. Free tiers only; at most one LLM call per question, plus one fallback call.
- NFR-014: Answer quality. Retrieval hits an expected source in the top 4 for at least 90% of the eval set's answerable questions and rejects at least 90% of its unanswerable ones.

## Dependencies and constraints

- No new npm dependency. Groq and Supabase are called with `fetch`.
- Owner-only steps: fill env vars, expose the `portfolio` schema, store the token hash, add the Vercel WAF rule.

## Out of scope

- Case-study "Ask Yuzu" buttons, voice input, log dashboards, and the site-wide EN/ID toggle (F-012).

## Open questions

None. New facts from the owner (design workflow, maintenance, reply time, price) should also be added to the about-me knowledge base; non-blocking owner follow-up.
