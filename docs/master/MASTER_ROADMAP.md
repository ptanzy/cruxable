# Product milestone roadmap
| Stage | Scope | Gate |
|---|---|---|
| M0 documentation | WU00, planning baseline | owner review |
| M1 first-grade math POC | shell, seven games, evidence, parent summary, private rewards, config, offline | local verified build, educational/device review; not school-ready |
| M2 architecture reuse validation | four bounded [cross-subject prototypes](#m2-architecture-reuse-validation) | compare shared and subject-specific runtime, config and evidence needs |
| M3 first-grade product | reviewed coverage, literacy/science/social studies, early teacher authoring | curriculum and usability review |
| M4 Catholic school pilot | identity, tenant/roles, roster, teacher assignments/reports, sync, access | legal/security review, pilot agreement and support; no real student data before gate |
| M5 Elementary | Pre-K–5 expansion, integrated recreational/workshop content and educator tools | reviewed coverage, accessible devices, sustainable pricing |
| M6 Middle | Grades 6–8, mature shell, finance/coding/social skills, HSPT/PSAT 8/9 | age and content validation |
| M7 High | Grades 9–12, advanced subjects, career/portfolio, PSAT/SAT/ACT/AP as warranted | reviewed subject/exam content and scoring validity |
| M8 institutional scale | diocesan administration, access program, interoperability, support | sustainable measured costs and privacy/security operations |

The [POC milestone plan](../milestones/POC/MILESTONE_PLAN.md) owns work-unit order. [Project State](../../PROJECT_STATE.md) owns implementation and acceptance status. Later stages convey direction and release gates. Test cross-subject reuse before integrated significant single-subject expansion. The owner-approved [parallel G1-01 exception](#parallel-g1-01-educational-development-2026-12-15) permits bounded standalone engineering after separate authorization, not integration or release.

## M2 architecture reuse validation

After the mathematics POC, use four bounded prototypes to test reusable contracts for objectives, versioned configuration, accessible input, feedback and evidence. Retain activity-specific learning engines and record architecture changes through reviewed decisions.

| Module | Bounded experiment | Questions to resolve |
|---|---|---|
| [ACAD-02 Literacy](../modules/ACAD-02/MODULE_PLAN.md) | Sound–symbol or decoding task with rights-cleared, language-specific audio and text | Foundational phonics validity, emerging-reader accessibility, observation by a qualified adult |
| [ACAD-09 Character and interpersonal skills](../modules/ACAD-09/MODULE_PLAN.md) | Short branching story with private printable reflection | Decisions and consequences, cultural and educator review, and reflection without a virtue score. Explore honesty, responsibility, perseverance, generosity, empathy, cooperation, respect, self-discipline and conflict resolution across future scenarios. |
| [ACAD-07 Computer science](../modules/ACAD-07/MODULE_PLAN.md) | Bounded programmable robot or puzzle | Sequencing, execution, debugging, planning and deterministic replay with accessible controls and constrained instructions |
| [BRAIN-01 Brain Gymnasium](../modules/BRAIN-01/MODULE_PLAN.md) | One accessible, solvable cognitive-practice puzzle | Objective, observation, progression and resource cost for the targeted skill |

## Historical milestone notes

Owner direction (WU03 refinement): prioritize small, focused games, particularly for PK–5; prefer direct manipulation with accessible alternatives kept out of the way. Future number-sense game concepts: Break It Down (decompose), Build It Up (combine), Number Master (integrate practiced concepts). WU04 planning now replaces the monolithic Factory with The Factory: Build It Up and The Factory: Break It Down, retains Make Ten and defers Number Master. Seven-game POC; WU04 implementation subsequently authorized and verified; no timeline change.

WU04 three-game implementation verified locally and accepted for engineering POC closeout (committed `3ce85bc05e644e66c4907320bc2307f88c1e1934`). Four of seven games implemented; WU05 planning next, not authorized to implement. Future cross-game visual-polish checkpoint after WU05 creates seven playable POC activities (separate scope/approval): inspect all games and gameplay feedback, refine Factory assembly/separation housings, press/separator/conveyors, Make Ten dedicated lab/frame/dispenser, artwork/animation consistency, guide feedback, spacing/typography and accessibility. Additional asset inventory, hashes, WebP admission, measured resource budgets and regressions must be approved; no additional artwork budget or implementation authorized by closeout.

WU05 R04 planning: Number Jump, Balance It (existing workshop), Number Explorer. Owner approved design/art; implementation not authorized. See `docs/work_units/CRX-POC-WU05/WORK_REQUEST.md`.

## WU05 revision 4 — engineering POC closeout
Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Actual clean WU05 acceptance baseline confirmed by WU06 planning manifest: `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`; owner local ancestry still required. WU06 planning only; implementation not authorized. Earlier candidate/pending statements are historical.

Manual approval is owner-reported overall gameplay/visual review, not itemized accessibility certification. Actual Narrator/assistive technology, physical tablet/pen, actual 200% zoom, comprehensive rendered contrast/focus review, controlled low-end input-to-paint, warm/cold navigation and memory, installed offline verification and educator review remain open before learner-facing release. No known functional or accessibility failure may be waived. No WCAG, educational efficacy, full module or pilot readiness claim.

See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.

## WU06 planning consolidation — 2026-12-09
Owner-approved design direction; revision 1 planning delivery only, actual planning commit pending. Origin accepted WU05 `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. See `docs/work_units/CRX-POC-WU06/WORK_REQUEST.md`, `TECHNICAL_SPEC.md`, `ACCEPTANCE_MATRIX.md`, `SECURITY_PRIVACY_RESOURCES.md`, `FIREBASE_SETUP.md`, `RECONCILIATION.md` and `FOCUSED_CONTEXT.md`. All seven activities remain accepted engineering POC; WU06 proposes local profiles, guest/self-managed mode, adult-only Firebase Auth in eligible test context, local PIN recovery, IndexedDB, typed evidence/completion, backup/restore and bounded diagnostics. No source, art, cloud learner data, analytics, reward or media implementation authorized. Google eligibility and adult origin/handoff, SDK/license/size, focused source and official baseline verification remain pending. Existing release limitations preserved.

## Retained future directions — December 2026
The [owner decision register](STRATEGIC_DECISION_REGISTER.md) supersedes earlier scope and sequencing assumptions. Living guidance: [Visual and Brand Direction](FUTURE_VISUAL_AND_BRAND_DIRECTION.md), [Cloud Continuity](FUTURE_CLOUD_CONTINUITY.md), [Cruxable Intelligence](FUTURE_CRUXABLE_INTELLIGENCE.md), and [Learner Identity and Access](FUTURE_LEARNER_IDENTITY_AND_ACCESS.md).

## WU06 R06 engineering POC closeout — 2026-12-10

Owner-approved engineering scope only. See `docs/work_units/CRX-POC-WU06/ACCEPTANCE_REPORT.md` for final verification, owner attestations and open release checks. The acceptance commit is to be created locally; earlier candidate statements are historical. WU07 planning is next; no WU07 implementation authorized.

## Current WU07 planning direction

Within M1, the [WU07 planning overview](../work_units/CRX-POC-WU07/PLANNING_OVERVIEW.md) defines the approved staged protected/local Intelligence, including a bounded equality cycle and two Concept Studies, without moving WU10/WU08/WU09/WU11 or M2. Owner approved the staged scope on 2026-12-11; implementation and each stage acceptance remain separate. Broader grade/subject coverage, school readiness and real learner data processing remain separate later milestones.

## B3 R06 architectural amendment — 2026-12-13 (retained design; historical candidate)

Owner authorized response-attempt provenance design and programmatic integration in B3 after independent review of the preceding candidates. Earlier B3 descriptions are historical where they describe v1 as the only interface or defer all provenance work to B4. The versioned v2 fictional evidence contract explicitly separates task, presentation, response event, feedback, evaluation, rubric and evidence identities; learning-event order is separate from evaluation and ingestion order. Both versions use one protected subject-independent reasoning core. Legacy records retain conservative interpretation; no synthesized attempt linkage. Structural consistency is not actual producer authority. B4 retains real producer/evaluator and scoped-snapshot binding, replay/recovery and persistence design, integrated qualification and unresolved release gates. No production runtime, migration, actual learner processing, product UI or new dependency is authorized. Acceptance is recorded in [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md).


## Historical B3 R07 corrective engineering update

R06 was independently verified but remains held. R07 preserves its provenance architecture and corrects active-evidence inference and criterion selection without expanding runtime or B4 scope. Current status and exchange parameters are governed by the [current B3 delivery route](../work_units/CRX-POC-WU07B/FOCUSED_CONTEXT.md#current-b3-delivery-route); see the B3 technical contract and acceptance matrix there. Historical results are not current acceptance evidence.

## B3 R08 verification-only supplement

R07 remains historical and unaccepted: native reasoning checks and semantic documentation review passed in the tested scope, but two independent response-guard weaknesses blocked acceptance. Owner approved R08 verification hardening. The R06 provenance architecture and R07 shared reasoner remain unchanged. Independent verification must detect omitted unresolved criteria beside a valid hypothesis and unjustified limited results, while preserving legitimate coverage/resource bounds, appropriate closure, catalog independence and audit separation. The owner approved the full serial profile and documentation checker for B3 engineering. The native verification and owner disposition are recorded in [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md). No B4 authority/persistence, actual learner processing, migration, UI or release qualification is established.

## Grade 1 educational expansion — planning direction (2026-12-15)

See the [Educational Expansion Master Specification](EDUCATIONAL_EXPANSION_MASTER_SPECIFICATION.md) and [SD-11](STRATEGIC_DECISION_REGISTER.md#sd-11--educational-expansion-planning-direction-2026-12-15). Preserve the seven-game M1 POC and canonical WU07 A–C → WU10 → WU08 → WU09 → WU11 order. M2 retains all four bounded reuse experiments before significant single-subject expansion. The proposed G1-01–08 mathematics packages and BG-01 Block World / BG-02 Shape Forge (last two game packages) are future planning labels, not canonical WUs or new module slots. Plan now; production implementation requires applicable gates and separate authorization. This is not full M3 coverage or pilot approval. WU10 authoring, WU08/WU09 progression, WU11 offline verification and final accepted Intelligence contracts remain the relevant boundaries. The M2 table's module labels/links now match the existing index and module register; experiments are unchanged.

## Parallel G1-01 educational development (2026-12-15)

[SD-12](STRATEGIC_DECISION_REGISTER.md#sd-12--parallel-g1-01-educational-development-2026-12-15) approves the G1-01 R02 timing amendment; see the [planning package](../work_units/CRX-G1-01/README_FIRST.md). G1-01 is the next educational expansion work unit on `math/grade1-expansion`, with a provisional expansion label, not a new canonical POC WU or module slot. Standalone engineering may precede WU07 completion, WU10, WU08/09, WU11 and M2 after accepted documentation, fresh baseline/context, dependency and scope preflight, and separate implementation authorization. The earlier Grade 1 scheduling paragraph is superseded only to this extent. Later G1/BG packages need separate review and authorization.

Preserve the canonical M1 sequence WU07 A–C → WU10 → WU08 → WU09 → WU11, seven-game obligations and all four M2 experiments. M2 remains an integration/architecture qualification gate before integrated significant subject expansion; educational/device/accessibility/privacy/offline and release gates remain intact. No new release permission. Reuse accepted validated configuration and runtime contracts; no competing authoring system, new Intelligence producer or reasoning, teacher assignment/permission service or currency ledger. Reconcile actual accepted upstream contracts, shared-file changes and full existing-game regressions before integration. Standalone engineering acceptance is not combined product acceptance. Active POC status pointers remain unchanged.

## Batch 1 parallel educational development (2026-12-15)

[SD-13](STRATEGIC_DECISION_REGISTER.md#sd-13--batch-1-parallel-development-2026-12-15) extends the SD-12 standalone timing exception to G1-02 after G1-01 internal review. See [G1-02 work request](../work_units/CRX-G1-02/WORK_REQUEST.md). Both work units have separate implementation evidence and one cumulative delivery; final qualification remains open. No change to M1 canonical sequence, M2 experiments, release requirements, active POC status or later-package authority.
