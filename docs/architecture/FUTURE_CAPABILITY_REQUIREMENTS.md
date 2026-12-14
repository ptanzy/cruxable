# Future compatibility checklist

Test a trusted activity descriptor for validation, versions, lazy entry and typed evidence through the [M2 prototypes](../master/MASTER_ROADMAP.md#m2-architecture-reuse-validation). Keep subject-specific interactions and observations in their own engines. Review accessibility, educational validity and device cost before generalizing.
Do not implement capabilities solely because they appear here. Preserve a credible extension path; review at design of every consequential contract. Mark direct support, extension, migration or conflict and justify. Extensions are acceptable; unnecessary rewrites or violations require alternatives/ADR.

| Future requirement | Preserve now | Later proof |
|---|---|---|
| Three grade-band apps | product-agnostic domain/config, no Elementary imports | second shell reuses engine |
| All grade levels/remediation | stable skill IDs, configurable ranges and age skin | cross-grade content in age-respectful UI |
| Literacy/accessible media | evidence supports typed payload variants, not numeric only | text/audio activities |
| Brain Gymnasium and Arcade | targeted cognitive practice separate from recreational success | educator-reviewed puzzle objective and accessible progression; Arcade outcomes stay private and separate |
| Interpersonal | branching state, contextual feedback, multiple valid responses | story slice |
| Science/engineering | bounded stateful simulations and model/view boundary | model tests, optional graphics |
| Computer science | specialized sandbox execution boundary | constrained Robot Rescue; no arbitrary code |
| Discovery | open-ended artifacts and qualitative evidence | project/rubric flow |
| Exams | policy-controlled hints/timing/accommodations; no fabricated scores | independent assessment mode |
| Teacher Builder/Studio | validated declarative configs, stable versions, preview runtime | new config without code change |
| Private progression | event consumers and profile-scoped data, no peer endpoints | privacy/ledger replay tests |
| Offline/sync | stable IDs, versioning, idempotency, explicit conflict handling | offline restart and future multi-device test |
| Institutions | data ownership, role and entitlement boundaries separate from activity | tenant isolation and assignment checks |
| Localization | strings/content separate, text/audio optional, layout flexibility | alternate locale and accessible input |
| Business/access flexibility | licensing/entitlements independent from game rules | school bundles/subsidy policy |

Use a small reusability milestone after math POC: recreational puzzle, branching story and simple robot/programming activity. Validate assumptions with actual implementations before scaling. Avoid generic plug-in system or cloud infrastructure unless these slices justify it.

## December 2026 retained compatibility checks
- Stable learner identity across devices, guardians, school and provider changes; explicit authorization scopes, no automatic email/alias merge. Versioned portable semantic records, idempotency, revision conflicts and deletion semantics; see `docs/master/FUTURE_CLOUD_CONTINUITY.md`.
- Stable educator-reviewed skill IDs and evidence provenance, configurable verified activity engines, independent/assisted observations and accessible preferences. Enable future differentiated assignment recommendations and concept graph without implementing them prematurely; see `docs/master/FUTURE_CRUXABLE_INTELLIGENCE.md`.
- Keep age skin, guides, mascot and private learner avatar distinct; professional adult interfaces and game-like age bands; see `docs/master/FUTURE_VISUAL_AND_BRAND_DIRECTION.md`.
- Recheck applicable requirements at every work unit; no future capability listed here is automatic implementation authorization.

## B3 R06 architectural amendment — 2026-12-13 (retained design; historical candidate)

Owner authorized response-attempt provenance design and programmatic integration in B3 after independent review of the preceding candidates. Earlier B3 descriptions are historical where they describe v1 as the only interface or defer all provenance work to B4. The versioned v2 fictional evidence contract explicitly separates task, presentation, response event, feedback, evaluation, rubric and evidence identities; learning-event order is separate from evaluation and ingestion order. Both versions use one protected subject-independent reasoning core. Legacy records retain conservative interpretation; no synthesized attempt linkage. Structural consistency is not actual producer authority. B4 retains real producer/evaluator and scoped-snapshot binding, replay/recovery and persistence design, integrated qualification and unresolved release gates. No production runtime, migration, actual learner processing, product UI or new dependency is authorized. Acceptance is recorded in [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md).


## Historical B3 R07 corrective engineering update

R06 was independently verified but remains held. R07 preserves its provenance architecture and corrects active-evidence inference and criterion selection without expanding runtime or B4 scope. Current status and exchange parameters are governed by the [current B3 delivery route](../work_units/CRX-POC-WU07B/FOCUSED_CONTEXT.md#current-b3-delivery-route); see the B3 technical contract and acceptance matrix there. Historical results are not current acceptance evidence.

## B3 R08 verification-only supplement

R07 remains historical and unaccepted: native reasoning checks and semantic documentation review passed in the tested scope, but two independent response-guard weaknesses blocked acceptance. Owner approved R08 verification hardening. The R06 provenance architecture and R07 shared reasoner remain unchanged. Independent verification must detect omitted unresolved criteria beside a valid hypothesis and unjustified limited results, while preserving legitimate coverage/resource bounds, appropriate closure, catalog independence and audit separation. The owner approved the full serial profile and documentation checker for B3 engineering. The native verification and owner disposition are recorded in [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md). No B4 authority/persistence, actual learner processing, migration, UI or release qualification is established.
