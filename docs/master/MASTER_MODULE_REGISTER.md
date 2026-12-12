# Master module register
The [module index](MODULE_INDEX.json) records stable IDs and upstream capabilities. The [milestone plan](../milestones/POC/MILESTONE_PLAN.md) determines slice order. Consult [Project State](../../PROJECT_STATE.md) for the current candidate and accepted baseline. Module rows describe applicable slices only.
33 organizational modules, 167 provisional roadmap slots. Counts describe initial functional planning, not total grade/content coverage, estimates of time, or independent commitments. A single cross-module WU may advance several slots; do not sum counts as a project estimate. WU01 accepted: CORE-01 R01–03 and partial CORE-09 R01/03. WU02 accepted applicable foundation scope of ACAD-01, CORE-03, CORE-04 and LEARN-01; CORE-09 quality evidence advanced. Owner WU02 acceptance commit confirmed (`9fda5e0961fbef6807acc07e0033707ebe507221`). WU03 A tooling accepted; B r02 accepted and committed (`e1ed856a7e522e6f94cc0739eb7bc0f1627fd2f3`) for applicable engineering POC scope of ACAD-01 R02, CORE-03 R02–03, CORE-01 and CORE-09; no whole-module acceptance. Other modules remain planned. Grouped capability aliases and numbering are in `FRAMEWORK_DECISIONS.md`.

| ID | Module | Slots | Est. delivery packages | Upstream capabilities | Status |
|---|---|---:|---:|---|---|
| CORE-01 | [Platform Foundation and Shared UI](../modules/CORE-01/MODULE_PLAN.md) | 4 | 3–6 | — | WU01 accepted (applicable slots) |
| CORE-03 | [Activity and Interaction Runtime](../modules/CORE-03/MODULE_PLAN.md) | 4 | 3–6 | CORE-01 | WU02 accepted (partial scope) |
| CORE-04 | [Content Packages and Configuration](../modules/CORE-04/MODULE_PLAN.md) | 4 | 3–6 | CORE-01, CORE-03 | WU02 accepted (partial scope) |
| CORE-05 | [Profiles, Persistence and Offline Sync](../modules/CORE-05/MODULE_PLAN.md) | 5 | 4–7 | CORE-01 | WU06 R01–02 accepted applicable engineering slices; WU11 offline slice planned |
| CORE-08 | [Security, Identity and Authorization](../modules/CORE-08/MODULE_PLAN.md) | 4 | 3–6 | CORE-01, CORE-05 | WU06 accepted local engineering slice; [passwordless direction](FUTURE_LEARNER_IDENTITY_AND_ACCESS.md#passwordless-provider-direction) |
| CORE-09 | [Accessibility, Localization, Performance and Operations](../modules/CORE-09/MODULE_PLAN.md) | 4 | 3–6 | CORE-01 | WU01 accepted (applicable slots) |
| LEARN-01 | [Curriculum and Standards Framework](../modules/LEARN-01/MODULE_PLAN.md) | 3 | 2–5 | CORE-04 | WU02 accepted (partial scope) |
| LEARN-02 | [Learning Intelligence and Analytics](../modules/LEARN-02/MODULE_PLAN.md) | 6 | 5–8 | CORE-03, CORE-04, CORE-05, LEARN-01 | WU06 accepted evidence slice; WU07 A–C design approved; implementation pending |
| ACAD-01 | [Mathematics](../modules/ACAD-01/MODULE_PLAN.md) | 7 | 6–9 | CORE-03, CORE-04, LEARN-01 | WU03 accepted (R02 partial); WU04 R03 accepted engineering POC; WU05 R04 engineering POC accepted (commit confirmed) |
| ACAD-02 | [English and Literacy](../modules/ACAD-02/MODULE_PLAN.md) | 6 | 5–8 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-03 | [Science](../modules/ACAD-03/MODULE_PLAN.md) | 6 | 5–8 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-04 | [History and Social Studies](../modules/ACAD-04/MODULE_PLAN.md) | 5 | 4–7 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-05 | [Geography](../modules/ACAD-05/MODULE_PLAN.md) | 4 | 3–6 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-06 | [Critical Thinking and Logic](../modules/ACAD-06/MODULE_PLAN.md) | 5 | 4–7 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-07 | [Computer Science](../modules/ACAD-07/MODULE_PLAN.md) | 6 | 5–8 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-08 | [Financial Literacy](../modules/ACAD-08/MODULE_PLAN.md) | 5 | 4–7 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-09 | [Interpersonal Skills](../modules/ACAD-09/MODULE_PLAN.md) | 5 | 4–7 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-10 | [Catholic Education](../modules/ACAD-10/MODULE_PLAN.md) | 4 | 3–6 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-11 | [Digital and Media Literacy](../modules/ACAD-11/MODULE_PLAN.md) | 4 | 3–6 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-12 | [Engineering and Design](../modules/ACAD-12/MODULE_PLAN.md) | 4 | 3–6 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-13 | [Philosophy and Ethics](../modules/ACAD-13/MODULE_PLAN.md) | 4 | 3–6 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-14 | [Practical Life Skills](../modules/ACAD-14/MODULE_PLAN.md) | 4 | 3–6 | CORE-03, CORE-04, LEARN-01 | Planned |
| ACAD-15 | [Career Readiness](../modules/ACAD-15/MODULE_PLAN.md) | 4 | 3–6 | CORE-03, CORE-04, LEARN-01 | Planned |
| BRAIN-01 | [Brain Gymnasium](../modules/BRAIN-01/MODULE_PLAN.md) | 8 | 7–10 | CORE-03, CORE-04, CORE-05 | Educational cognitive practice, M2 prototype planned |
| DISC-01 | [Discovery Workshop](../modules/DISC-01/MODULE_PLAN.md) | 6 | 5–8 | CORE-03, CORE-04, LEARN-01 | Planned |
| EXAM-01 | [Exam Academy](../modules/EXAM-01/MODULE_PLAN.md) | 6 | 5–8 | CORE-03, CORE-04, LEARN-02 | Planned |
| PROG-01 | [Personal Adventures and Virtual Economy](../modules/PROG-01/MODULE_PLAN.md) | 8 | 7–10 | CORE-03, CORE-05 | Limited POC WU08/WU09 slices planned |
| EDU-01 | [Parent Center](../modules/EDU-01/MODULE_PLAN.md) | 4 | 3–6 | CORE-05, LEARN-02 | WU07 descriptive reporting planned |
| EDU-02 | [Educator Center](../modules/EDU-02/MODULE_PLAN.md) | 6 | 5–8 | CORE-05, CORE-08, LEARN-02 | Planned |
| EDU-03 | [Teacher Builder](../modules/EDU-03/MODULE_PLAN.md) | 7 | 6–9 | CORE-03, CORE-04, CORE-08 | WU10 partial authoring foundations planned |
| EDU-04 | [Curriculum Studio](../modules/EDU-04/MODULE_PLAN.md) | 5 | 4–7 | CORE-04, LEARN-01 | Planned |
| EDU-05 | [Educator Library](../modules/EDU-05/MODULE_PLAN.md) | 4 | 3–6 | EDU-03, CORE-08 | Planned |
| INST-01 | [Institutional Services, Licensing and Interoperability](../modules/INST-01/MODULE_PLAN.md) | 6 | 5–8 | CORE-05, CORE-08 | Planned |

See `MASTER_DEPENDENCY_MAP.md` and `MASTER_ROADMAP.md`. No detailed future WUs have been created. Module directories contain plans, research, broad roadmap, context manifest and state only.

## Number-sense activity direction (owner-approved WU04 implementation; engineering closeout)
Number Builder: construct a requested number from ones, fives and tens; one active tray, direct add/remove, explicit check and optional alternative composition. The Factory: Break It Down: focused decomposition. The Factory: Build It Up: focused composition/grouping. Make Ten: ten-frame complements. Number Master: future combined practice after foundational concepts. Preserve the existing checked exchange and two-pile engine for future activities. WU04 replaces the original monolithic Factory slot with two games; seven-game POC. Number Builder and WU05 scope preserved.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

WU04 R03 engineering scope accepted for POC closeout; owner commit confirmed `3ce85bc05e644e66c4907320bc2307f88c1e1934`. Applies to ACAD-01 R03 and narrow CORE-01/03/04/09 and LEARN-01 extensions only. No entire module accepted.

WU05 R04 consolidated planning prepared; no further slot accepted.

Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Actual clean WU05 acceptance baseline confirmed by WU06 planning manifest: `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`; owner local ancestry still required. WU06 planning only; implementation not authorized. Earlier candidate/pending statements are historical.

## WU06 planning consolidation — 2026-12-09
Owner-approved design direction; revision 1 planning delivery only, actual planning commit pending. Origin accepted WU05 `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. See `docs/work_units/CRX-POC-WU06/WORK_REQUEST.md`, `TECHNICAL_SPEC.md`, `ACCEPTANCE_MATRIX.md`, `SECURITY_PRIVACY_RESOURCES.md`, `FIREBASE_SETUP.md`, `RECONCILIATION.md` and `FOCUSED_CONTEXT.md`. All seven activities remain accepted engineering POC; WU06 proposes local profiles, guest/self-managed mode, adult-only Firebase Auth in eligible test context, local PIN recovery, IndexedDB, typed evidence/completion, backup/restore and bounded diagnostics. No source, art, cloud learner data, analytics, reward or media implementation authorized. Google eligibility and adult origin/handoff, SDK/license/size, focused source and official baseline verification remain pending. Existing release limitations preserved.

## Retained future directions — December 2026
Use the [owner decisions](STRATEGIC_DECISION_REGISTER.md) and [milestone plan](../milestones/POC/MILESTONE_PLAN.md) for the approved slice boundaries and order. The earlier WU06 discussion and WU03 retrospective remain historical inputs.

## WU06 R06 engineering POC closeout — 2026-12-10

Owner-approved engineering scope only. See `docs/work_units/CRX-POC-WU06/ACCEPTANCE_REPORT.md` for final verification, owner attestations and open release checks. The acceptance commit is to be created locally; earlier candidate statements are historical. WU07 planning is next; no WU07 implementation authorized.

Current WU07 approved design scope: [planning overview](../work_units/CRX-POC-WU07/PLANNING_OVERVIEW.md). Module slots and status values are unchanged until authorized delivery and acceptance.
