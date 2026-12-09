# Product milestone roadmap
| Stage | Scope | Gate |
|---|---|---|
| M0 documentation | WU00, planning baseline | owner review |
| M1 first-grade math POC | shell, seven games, evidence, parent summary, private rewards, config, offline | local verified build, educational/device review; not school-ready |
| M2 architecture reuse validation | small Brain Gymnasium puzzle, branching interpersonal story, Robot Rescue | actual cross-type runtime/config and evidence fit, update ADRs |
| M3 first-grade product | reviewed coverage, literacy/science/social studies, early teacher authoring | curriculum and usability review |
| M4 Catholic school pilot | identity, tenant/roles, roster, teacher assignments/reports, sync, access | legal/security review, pilot agreement and support; no real student data before gate |
| M5 Elementary | Pre-K–5 expansion, integrated recreational/workshop content and educator tools | reviewed coverage, accessible devices, sustainable pricing |
| M6 Middle | Grades 6–8, mature shell, finance/coding/social skills, HSPT/PSAT 8/9 | age and content validation |
| M7 High | Grades 9–12, advanced subjects, career/portfolio, PSAT/SAT/ACT/AP as warranted | reviewed subject/exam content and scoring validity |
| M8 institutional scale | diocesan administration, access program, interoperability, support | sustainable measured costs and privacy/security operations |

Order and scope provisional beyond POC. Select vertical slices across atlas modules; do not complete a full module's entire grade range before testing a product experience. No timelines or pricing approved. Current milestone plan: `../milestones/POC/MILESTONE_PLAN.md`.

Owner direction (WU03 refinement): prioritize small, focused games, particularly for PK–5; prefer direct manipulation with accessible alternatives kept out of the way. Future number-sense game concepts: Break It Down (decompose), Build It Up (combine), Number Master (integrate practiced concepts). WU04 planning now replaces the monolithic Factory with The Factory: Build It Up and The Factory: Break It Down, retains Make Ten and defers Number Master. Seven-game POC; WU04 implementation subsequently authorized and verified; no timeline change.

WU04 three-game implementation verified locally and accepted for engineering POC closeout (committed `3ce85bc05e644e66c4907320bc2307f88c1e1934`). Four of seven games implemented; WU05 planning next, not authorized to implement. Future cross-game visual-polish checkpoint after WU05 creates seven playable POC activities (separate scope/approval): inspect all games and gameplay feedback, refine Factory assembly/separation housings, press/separator/conveyors, Make Ten dedicated lab/frame/dispenser, artwork/animation consistency, guide feedback, spacing/typography and accessibility. Additional asset inventory, hashes, WebP admission, measured resource budgets and regressions must be approved; no additional artwork budget or implementation authorized by closeout.

WU05 R04 planning: Number Jump, Balance It (existing workshop), Number Explorer. Owner approved design/art; implementation not authorized. See `docs/work_units/CRX-POC-WU05/WORK_REQUEST.md`.

## WU05 revision 4 — engineering POC closeout
Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Actual clean WU05 acceptance baseline confirmed by WU06 planning manifest: `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`; owner local ancestry still required. WU06 planning only; implementation not authorized. Earlier candidate/pending statements are historical.

Manual approval is owner-reported overall gameplay/visual review, not itemized accessibility certification. Actual Narrator/assistive technology, physical tablet/pen, actual 200% zoom, comprehensive rendered contrast/focus review, controlled low-end input-to-paint, warm/cold navigation and memory, installed offline verification and educator review remain open before learner-facing release. No known functional or accessibility failure may be waived. No WCAG, educational efficacy, full module or pilot readiness claim.

See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.

## WU06 planning consolidation — 2026-12-09
Owner-approved design direction; revision 1 planning delivery only, actual planning commit pending. Origin accepted WU05 `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. See `docs/work_units/CRX-POC-WU06/WORK_REQUEST.md`, `TECHNICAL_SPEC.md`, `ACCEPTANCE_MATRIX.md`, `SECURITY_PRIVACY_RESOURCES.md`, `FIREBASE_SETUP.md`, `RECONCILIATION.md` and `FOCUSED_CONTEXT.md`. All seven activities remain accepted engineering POC; WU06 proposes local profiles, guest/self-managed mode, adult-only Firebase Auth in eligible test context, local PIN recovery, IndexedDB, typed evidence/completion, backup/restore and bounded diagnostics. No source, art, cloud learner data, analytics, reward or media implementation authorized. Google eligibility and adult origin/handoff, SDK/license/size, focused source and official baseline verification remain pending. Existing release limitations preserved.
