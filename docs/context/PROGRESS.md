<!-- GENERATED FILE — DO NOT EDIT. Rendered by `npm run context:render`.
Source: sdd.config.json, docs/steering/, docs/specs/F-*/, docs/context/ASSUMPTIONS.md, docs/handoff/current.md.
source_hash: 969e211b00bbaecae53627639f25f97ba53f86c52b1a5d8716a827e131d9e9c8 -->

# Project Progress

## F-001 — Portfolio site (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-001 Scaffold, SDD v2 init, motion foundation | done | FR-005 |  | EV-002 |
| T-002 Typed content and invariants test | done | FR-002, FR-003 | T-001 | EV-001 |
| T-003 Sections and motion | done | FR-001, FR-002, FR-003, FR-004, FR-005 | T-002 | EV-002, EV-003, EV-004 |
| T-004 Images and placeholders | done | FR-002 | T-003 | EV-004 |
| T-005 Verification and handoff | in_progress | FR-001, FR-002, FR-003, FR-004, FR-005 | T-003, T-004 | EV-001, EV-002, EV-003, EV-004 |
| T-006 Deploy to Vercel | deferred | FR-001 | T-005 |  |

## F-002 — Visual refresh and testimonials (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-007 Type system | done | FR-006 |  | EV-006, EV-007 |
| T-008 Reference-inspired motion | done | FR-007 | T-007 | EV-006, EV-007 |
| T-009 Testimonials and clinic naming | done | FR-008, FR-009 |  | EV-005, EV-006 |
| T-010 Verification | in_progress | FR-006, FR-007, FR-008, FR-009 | T-007, T-008, T-009 | EV-005, EV-006, EV-007 |

## F-003 — Intro, cursor, and scroll choreography (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-011 Opening sequence | done | FR-010 |  | EV-008, EV-009 |
| T-012 Pointer feedback | done | FR-011 |  | EV-008, EV-010 |
| T-013 Section choreography and layout fixes | done | FR-012, FR-013 | T-011 | EV-008, EV-010 |
| T-014 Verification | in_progress | FR-010, FR-011, FR-012, FR-013 | T-011, T-012, T-013 | EV-008, EV-009, EV-010 |
| T-015 Intro consistency | done | FR-010 | T-011 | EV-011 |
| T-016 Section spacing | done | FR-013 | T-013 | EV-011 |

## F-004 — Freelance-first copy, greeting intro, contact CTA (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-017 Freelance-first copy | done | FR-014 |  | EV-012 |
| T-018 Greeting intro | done | FR-015 |  | EV-013 |
| T-019 Contact CTA | done | FR-016 | T-017 | EV-012, EV-013 |
| T-020 Verification | in_progress | FR-014, FR-015, FR-016 | T-017, T-018, T-019 | EV-012, EV-013 |

## F-005 — Site identity and production deploy (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-021 Deploy to Vercel on sechanalfarisi.dev | done | FR-017 |  | EV-014 |
| T-022 Site icon and dev badge | done | FR-018 |  | EV-015, EV-016 |
| T-023 Canonical metadata | done | FR-019 | T-021 | EV-015, EV-016 |
| T-024 Verify on production after merge | planned | FR-017, FR-018, FR-019 | T-022, T-023 |  |

## F-006 — Testimonials with consent-aware attribution (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-027 Testimonial content model and view logic | review | FR-022, FR-023, FR-024, FR-026 |  | EV-019, EV-020 |
| T-028 Section and project quote | review | FR-022, FR-023, FR-024, FR-025 | T-027 | EV-020, EV-021 |
| T-029 Verification | review | FR-022, FR-023, FR-024, FR-025, FR-026 | T-027, T-028 | EV-019, EV-020, EV-021 |

## F-007 — Stack marquee redesign (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-025 Editorial band and motion | done | FR-020, FR-021 |  | EV-017, EV-018 |
| T-026 Reduced-motion check | planned | FR-021 | T-025 |  |

## F-008 — Content corrections: name, Mangcoding, project list (`implementing`, complete)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-027 Name and employer | done | FR-022, FR-023 |  | EV-019, EV-020 |
| T-028 Project list | done | FR-024 |  | EV-019, EV-020 |

## F-009 — Mobile polish, section indicator, motion set 2 (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-030 Section indicator | done | FR-027 |  | EV-023, EV-024 |
| T-031 Touch experience | done | FR-028 |  | EV-024, EV-028 |
| T-032 Slice transition and pill buttons | done | FR-029 | T-030 | EV-023, EV-024 |
| T-033 Horizontal Proof, footer scale | done | FR-029 |  | EV-023, EV-024 |
| T-034 Verification | review | FR-027, FR-028, FR-029 | T-030, T-031, T-032, T-033 | EV-022, EV-023, EV-024, EV-028 |

## F-010 — Project listing images (`verification`, complete)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-040 Listing kit | done | FR-036 |  | EV-040 |
| T-041 Gunung Puyuh WebGIS listing | done | FR-037 | T-040 | EV-040, EV-041 |
| T-042 ArtConnect listing | done | FR-037 | T-040 | EV-041 |
| T-043 Klinik Cikidang Medika listing | done | FR-037 | T-040 | EV-041 |
| T-044 VisualKain Finance listing | done | FR-037 | T-040 | EV-041 |
| T-045 InztaMoto ERP listing | done | FR-037 | T-044 | EV-041 |
| T-046 BookMate listing | done | FR-038 | T-040 | EV-042 |
| T-047 Welling and Ayah Hebat listing | done | FR-038 | T-040 | EV-042 |
| T-048 Site gallery and notice | done | FR-039 | T-041 | EV-043 |
| T-049 Verification | done | FR-036, FR-037, FR-038, FR-039 | T-042, T-043, T-045, T-046, T-048 | EV-040, EV-041, EV-042, EV-043 |
| T-050 Marketiv listing | deferred | FR-037 | T-040 |  |

## F-011 — Experience highlights and clinic naming (`verification`, complete)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-037 Content and tests | done | FR-033, FR-034, FR-035 |  | EV-029 |
| T-038 Experience UI and project chips | done | FR-033, FR-034 | T-037 | EV-029, EV-030, EV-031 |
| T-039 Verification | done | FR-033, FR-034, FR-035 | T-037, T-038 | EV-029, EV-030, EV-031 |

## F-012 — Cat studio redesign (`verification`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-056 Tokens, fonts, and ADR-0012 | done | FR-045, FR-046 |  | EV-047, EV-048, EV-049, EV-050 |
| T-057 Art set | done | FR-048, FR-054, FR-055, FR-056, FR-057 | T-056 | EV-049 |
| T-058 Art primitives and loops | done | FR-048, FR-058 | T-057 | EV-051, EV-052 |
| T-059 Content additions | done | FR-053, FR-054, FR-055, FR-056, FR-057 | T-056 | EV-048 |
| T-060 Header and menu | done | FR-047 | T-058 | EV-050 |
| T-061 Hero, intro, and ribbon | done | FR-048, FR-049, FR-050 | T-058, T-059, T-060 | EV-051, EV-052, EV-053 |
| T-062 Selected work and case studies | done | FR-052 | T-061 | EV-053, EV-054 |
| T-063 About and What I can build | done | FR-051, FR-053 | T-061 | EV-052, EV-053 |
| T-064 Experience and Proof | done | FR-054, FR-055 | T-061 | EV-048, EV-053 |
| T-065 Questions, testimonials, and footer | done | FR-056, FR-057 | T-061 | EV-050, EV-052, EV-053 |
| T-066 Line boil | done | FR-058 | T-058 | EV-052 |
| T-067 Retire old pieces | done | FR-059 | T-062, T-063, T-064, T-065 | EV-049 |
| T-068 Phase verification and quality gate | review | FR-045, FR-046, FR-047, FR-048, FR-049, FR-050, FR-051, FR-052, FR-053, FR-054, FR-055, FR-056, FR-057, FR-058, FR-059 | T-066, T-067 | EV-047, EV-048, EV-049, EV-050, EV-051, EV-052, EV-053, EV-054, EV-055 |
| T-069 Bring home-page LCP under 2.5 s (NFR-020) | planned | FR-045, FR-048 | T-068 |  |
| T-090 Fix the review findings on staging | done | FR-047, FR-048, FR-049, FR-052, FR-056, FR-057, FR-058 | T-068 | EV-057 |

## F-013 — Yuzu: AI chatbot with message inbox (`implementing`, in_progress)

| Task | Status | Requirements | Depends on | Evidence |
|---|---|---|---|---|
| T-070 Steering, ADRs, and spec | review | FR-060, FR-067, FR-068 |  | EV-070 |
| T-071 Supabase schema `portfolio` | planned | FR-065, FR-066, FR-067, FR-068 | T-070 |  |
| T-072 FAQ and widget copy | review | FR-061, FR-064 | T-070 | EV-070, EV-071 |
| T-073 Retrieval and eval set | review | FR-062 | T-072 | EV-070, EV-071 |
| T-074 Prompt, guard, Groq client, orchestration | review | FR-062, FR-063, FR-064 | T-073 | EV-070 |
| T-075 Limits, validation, Supabase client | review | FR-065, FR-067, FR-068 | T-070 | EV-070 |
| T-076 Route handlers and platform config | review | FR-062, FR-065, FR-066, FR-067, FR-068 | T-074, T-075 | EV-070 |
| T-077 Yuzu widget | review | FR-060, FR-061, FR-064, FR-065, FR-066 | T-072, T-076 | EV-070, EV-072 |
| T-078 Local end-to-end with the owner's environment | planned | FR-062, FR-065, FR-066, FR-067, FR-068 | T-071, T-076, T-077 |  |
| T-079 Verification and handoff | in_progress | FR-060, FR-061, FR-062, FR-063, FR-064, FR-065, FR-066, FR-067, FR-068 | T-078 | EV-070, EV-072 |
| T-080 Yuzu in the cat-studio design, Ask Yuzu section | review | FR-060, FR-061, FR-062, FR-065, FR-069 | T-077 | EV-073, EV-074 |
| T-081 Review fixes and motion for every control | review | FR-060, FR-062, FR-065, FR-067, FR-068, FR-069 | T-080 | EV-075, EV-076 |
