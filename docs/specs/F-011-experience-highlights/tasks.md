---
id: F-011
title: "Experience highlights and clinic naming"
type: tasks
status: verification
tier: lite
owner: "M Sechan Alfarisi"
created: 2026-10-17
last_updated: 2026-12-23
last_verified: 2026-12-23
requirements: [FR-033, FR-034, FR-035]
supersedes: null
---

# Tasks: Experience highlights and clinic naming

> Re-verified 2026-12-23 against the F-012 code. The UI of T-038 was replaced by F-012 (AC-098, AC-147). Statuses are unchanged.

This file is the master for task status. `state.yaml`, `BRIEF.md`, and the progress views are rendered from it and never edited by hand.

Run with subagent-driven development: one implementer per task, a task review after each, then a whole-branch review. Ships before F-010.

## Tasks

### T-037 — Content and tests
- status: done
- requirements: [FR-033, FR-034, FR-035]
- depends_on: []
- evidence: [EV-029]

`program` and `education` with their types, the clinic name in the project and the freelance entry, the updated tests, and A-001 confirmed. Facts come from about-me 03, 09, 16 (VERIFIED only). Acceptance: AC-055, AC-057, AC-059, AC-060.

### T-038 — Experience UI and project chips
- status: done
- requirements: [FR-033, FR-034]
- depends_on: [T-037]
- evidence: [EV-029, EV-030, EV-031]

Highlight card, education row, `ProjectChip`, ids on case studies and More work rows, and the `project:open` listener. Acceptance: AC-054, AC-056, AC-058.

### T-039 — Verification
- status: done
- requirements: [FR-033, FR-034, FR-035]
- depends_on: [T-037, T-038]
- evidence: [EV-029, EV-030, EV-031]

Lint, typecheck, test, build; browser at 360, 768, 1280 px including every chip; record EV blocks from EV-029.

## Deferred

None.
