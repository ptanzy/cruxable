# CRX-POC — first-grade mathematics vertical slice
This plan is the authority for POC scope, work-unit order and prerequisite slices. Refer to [Project State](../../../PROJECT_STATE.md) for current status and to the applicable work request for implementation authority.

## Scope
Local Elementary shell; seven distinct math games; deterministic validated content; accessible controls and feedback; local profiles, bounded educational evidence and descriptive parent summaries; activity configuration and preview; private progression and a small cosmetic economy; offline and instructional/device verification. Large worlds, rooms, companions, missions, full teacher studio, cloud learner accounts, billing, school integration and multiplayer are future scope. Review number ranges, learning claims and economy values before release.

**Canonical remaining execution order:** WU07 → WU10 → WU08 → WU09 → WU11.

The order is owner-approved. Prerequisites in the table identify required work-unit outcomes and may span several modules. WU08 follows WU10 as a delivery decision and consumes WU06 completion evidence. See [Project State](../../../PROJECT_STATE.md) for the active candidate and acceptance status.

| Canonical WU | Broad outcome | Prerequisite WUs | Modules / slots | Required source and docs (logical until built) | Gate objective |
|---|---|---|---|---|---|
| WU00 | Engineering governance and atlas | — | All (planning) | v3.1 product pack, later decisions | Complete coherent docs; owner review |
| WU01 | Repository, shell, tests, small ZIP tooling | WU00 | CORE-01 R01–03; CORE-09 R01/03 | Toolchain docs, workspace/test configs, shell, archive fixtures, governance | Build/test/typecheck; safe export/apply, no future empty packages |
| WU02 | Math domain, content and activity foundations | WU01 | ACAD-01 R01; CORE-03 R01–02; CORE-04 R01–02; LEARN-01 R01 | Quantity domain, registry/config, seeded problem fixtures, skill IDs, input primitives | Valid problems, conservation, typed interfaces and invalid config tests |
| WU03 | Number Builder first working game | WU02 | ACAD-01 R02; CORE-03 R02–03 | Math domain, activity shell, quantity renderer, accessible move controls, evidence/completion contracts, tests | Running total and alternative compositions correct; direct add/remove and touch/keyboard; underlying regrouping preserved for later games |
| WU04 | The Factory: Build It Up, The Factory: Break It Down, Make Ten | WU03 | ACAD-01 R03 | Builder primitives, bounded group and frame models, feedback, seed fixtures | Distinct teaching methods; conservation, valid assembly/separation/complements |
| WU05 | Number Jump, Balance It, Number Explorer | WU04 | ACAD-01 R04 | Number line, equality, comparison, generators, runtime and regression fixtures | Distinct experiences, valid solutions, accessibility and reset |
| WU06 | Learner profiles, persistence and learning evidence | Accepted WU05 | CORE-05 R01–02; LEARN-02 R01; CORE-03 R03; partial CORE-08 R01/R02 and CORE-09 R03 | Adult test authentication, guest/self-managed, PIN recovery, local store, all seven game emitters, migrations, backup and diagnostics | Reload/isolation, independent vs guided evidence, event replay, privacy, bounded monitoring |
| WU07 | Staged Educational Intelligence (A–C) | WU06, WU04, WU05 | LEARN-01 R01 partial; LEARN-02 R02/R03/R04/R05/R06 partial; EDU-01 R01 partial; ACAD-01 R05 partial | A: versioned criteria, bounded local reports, synthetic protected Go and lab; B: relational equality cycle; C: two Concept Studies and revisable paths | Each stage separately authorized and accepted; contextual evidence, privacy, independent validation, fresh reassessment and no forced recommendations |
| WU10 | Activity Configuration and Authoring Foundations | WU07, WU04, WU05 | CORE-04 R03; EDU-03 R01 partial | Objective map, validated versioned schemas, generators, two activity template families and runtime preview | Same config runs in preview and activity, valid tasks remain solvable and invalid input is rejected |
| WU08 | Private Progression and Rewards | WU10, WU06 | PROG-01 R01–03 | Completion event, private XP, achievements, earned currency and durable ledger | Idempotent and private rewards, with independently interpreted educational evidence |
| WU09 | Shop, Inventory and Avatar Customization | WU08 | PROG-01 R04–05 | Compact catalog, approved assets, basic avatar, small private inventory and purchase fixtures | Atomic spend, ownership, reloading and no academic gates |
| WU11 | Offline Capability and Integrated POC Verification | WU07, WU10, WU08, WU09 | CORE-05 R03; CORE-09 R01/03; ACAD-01 R05 | Cache, versioned content, update/recovery fixtures, and gathered educator, accessibility and device evidence | Offline restart, update and recovery, full local gate and documented gaps |

### WU07 approved staged scope — SD-10

The owner approved the revised WU07 row above on 2026-12-11. The approved [WU07 A–C planning overview](../../work_units/CRX-POC-WU07/PLANNING_OVERVIEW.md) expands the umbrella into sequential engineering stages: trustworthy foundation, relational equality cycle, Concept Studies and short paths. A-only authorization would not authorize B/C. The [scope reconciliation](../../work_units/CRX-POC-WU07/SCOPE_RECONCILIATION.md) records the approved delta and historical scope. Preserve the canonical work-unit order, WU10 authoring boundary and WU11 integrated/offline/release gates. Do not insert A/B/C as separate canonical WU IDs or mark them accepted in advance.

WU identifiers are `CRX-POC-WU00` through `CRX-POC-WU11`. Begin educator review, accessibility, device testing and offline preparation as relevant slices become usable. WU11 integrates the evidence and tests installed/offline behavior. POC WUs accept only their applicable module slices.

## POC exit
Engineering exit requires seven valid activities, evidence/reward independence, durable private profiles and ledger, offline capability within the supported scope, approved rights, measured device performance, full technical verification and owner manual acceptance. Instructional release additionally requires educational review and appropriate supervised evaluation. Household and school pilots and production each have separate [readiness gates](../../master/FUTURE_BUSINESS_AND_LICENSING.md). The [M2 reuse milestone](../../master/MASTER_ROADMAP.md#m2-architecture-reuse-validation) follows the math POC.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

WU04 detailed planning: `docs/work_units/CRX-POC-WU04/WORK_REQUEST.md`. Number Master deferred.

## Historical WU04 closeout and WU05 planning
Owner-directed engineering POC closeout (2026-12-07); official local verification passed. Manual gameplay, additional artwork/visual refinement and manual accessibility/device checks are explicitly deferred, not passed. Educational and release gates remain open. WU04 engineering POC accepted and committed at `3ce85bc05e644e66c4907320bc2307f88c1e1934`; WU05 revision 1 consolidated planning prepared, no gameplay implementation authorized. Four of seven games implemented. Future cross-game visual-polish checkpoint after WU05 creates seven playable POC activities (separate scope/approval): inspect all games and gameplay feedback, refine Factory assembly/separation housings, press/separator/conveyors, Make Ten dedicated lab/frame/dispenser, artwork/animation consistency, guide feedback, spacing/typography and accessibility. Additional asset inventory, hashes, WebP admission, measured resource budgets and regressions must be approved; no additional artwork budget or implementation authorized by closeout.

WU05 revision 1 planning: `docs/work_units/CRX-POC-WU05/WORK_REQUEST.md`; approved design/art, separate preflight and implementation authorization required.

## WU05 revision 4 — engineering POC closeout
Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Actual clean WU05 acceptance baseline confirmed by WU06 planning manifest: `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`; owner local ancestry still required. WU06 planning only; implementation not authorized. Earlier candidate/pending statements are historical.

Manual approval is owner-reported overall gameplay/visual review, not itemized accessibility certification. Actual Narrator/assistive technology, physical tablet/pen, actual 200% zoom, comprehensive rendered contrast/focus review, controlled low-end input-to-paint, warm/cold navigation and memory, installed offline verification and educator review remain open before learner-facing release. No known functional or accessibility failure may be waived. No WCAG, educational efficacy, full module or pilot readiness claim.

See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.

## Historical WU06 planning consolidation — 2026-12-09
Owner-approved design direction; revision 1 planning delivery only, actual planning commit pending. Origin accepted WU05 `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. See `docs/work_units/CRX-POC-WU06/WORK_REQUEST.md`, `TECHNICAL_SPEC.md`, `ACCEPTANCE_MATRIX.md`, `SECURITY_PRIVACY_RESOURCES.md`, `FIREBASE_SETUP.md`, `RECONCILIATION.md` and `FOCUSED_CONTEXT.md`. All seven activities remain accepted engineering POC; WU06 proposes local profiles, guest/self-managed mode, adult-only Firebase Auth in eligible test context, local PIN recovery, IndexedDB, typed evidence/completion, backup/restore and bounded diagnostics. No source, art, cloud learner data, analytics, reward or media implementation authorized. Google eligibility and adult origin/handoff, SDK/license/size, focused source and official baseline verification remain pending. Existing release limitations preserved.

## Historical WU06 refinement engineering candidate — 2026-12-09
Authorized integrated work began from `827e7f070b128b4541191323c731ffc1338d3315`. Prior owner verification applied integrated r01 with the local Uint8Array salt correction; owner reported full serial browser rerun and audit passing. Manual testing exposed learner context loss on refresh and chooser opening; the cumulative refinement candidate addresses these with tab-local non-credential hints, PIN-safe re-entry, separate navigation and activity launch controls. See `docs/work_units/CRX-POC-WU06/REFINEMENT_SPEC.md` and `REFINEMENT_REPORT.md`. New source, migration and tests remain pending pinned local verification and manual acceptance; live Google eligibility/integration remains blocked, no production data. Earlier planning-only statements are historical; no acceptance or commit of WU06. Future documentation reconciled without authorizing cloud/AI or new assets.

## WU06 R06 engineering POC closeout — 2026-12-10

Owner-approved engineering scope only. See `docs/work_units/CRX-POC-WU06/ACCEPTANCE_REPORT.md` for final verification, owner attestations and open release checks. The acceptance commit is to be created locally; earlier candidate statements are historical. WU07 planning is next; no WU07 implementation authorized.

## WU07B validation-first checkpoint
B0/B1 lab foundation authorized; B2–B4 gated, C later. See [B1 work request](../../work_units/CRX-POC-WU07B/WORK_REQUEST.md). WU12 Adaptive Challenge and Instructional Scaffolding is a proposed future WU (suggested after WU10, before rewards); not an approved change to the canonical order. Restore relevant help at each harder challenge, fade according to readiness, preserve accessibility, separate game progression from educational evidence.
