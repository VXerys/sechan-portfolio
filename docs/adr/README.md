---
id: ADR-INDEX
title: Architecture Decision Records
status: template
owner: ""
last_updated: 2026-10-15
---

# Architecture Decision Records

## Rule

One expensive-to-reverse decision equals one ADR.

```text
ADR-0001-use-managed-backend-as-system-of-record.md
ADR-0002-enforce-tenant-isolation-at-the-data-layer.md
ADR-0003-adopt-offline-first-local-store.md
```

Do not create one `all-architecture-decisions.md`.

## When to create an ADR

- Changes system or trust boundaries.
- Introduces or replaces a framework, provider, data store, or major dependency.
- Changes authentication or authorization.
- Changes persistence, public APIs, or event contracts.
- Creates migration or compatibility obligations.
- Affects multiple features or is expensive to reverse.

## Size

Normally 30 to 80 lines. Review an ADR over 120 lines for multiple decisions.

## Lifecycle

```text
draft -> review -> approved -> superseded
```

Status vocabulary matches the template frontmatter. A proposal that is not taken is closed as `superseded` by the ADR that records what was chosen instead, with a one-line note. Never rewrite approved history; write a new ADR and set `supersedes`.

## Ownership

- Conversational AI may analyze alternatives and draft the ADR.
- The coding agent verifies feasibility and affected code.
- The human owner approves.
- Automation validates numbering, metadata, and links only.

## Index

| ADR | Status | Decision | Superseded by |
|---|---|---|---|
| [ADR-0010](ADR-0010-route-handlers-and-groq.md) | approved | Route handlers under `src/app/api/` and Groq (`gpt-oss-20b`, fallback `gpt-oss-120b`) for the chatbot | |
| [ADR-0011](ADR-0011-portfolio-schema-in-shared-supabase.md) | approved | Chatbot data in a `portfolio` schema of the shared personal Supabase project, behind token-gated functions | |

Use `docs/_templates/adr.md` for new records.
