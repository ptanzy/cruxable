# Preliminary contract map
These are logical responsibilities, not final TypeScript APIs. Specify fields and invariants at first use; record public version and tests. No unsupported future schema variants need implementation today.

| Contract | Producer → consumer | Stable responsibilities |
|---|---|---|
| Activity definition/lifecycle | content + registry → shell/activity | stable activity/config/version IDs; start, action, suspend/resume, complete, reset; validation; lazy load; support independent activity types |
| Learning evidence | activity → learning intelligence | profile/attempt/skill/content identity, typed observations, assistance, outcome, version; distinguish observation from mastery inference |
| Completion event | activity → progression | unique event/attempt, profile, activity identity, eligible outcome; replay idempotence; no reward amount decided by activity |
| Content package | authoring → runtime | version, validation, assets/license/provenance, dependencies, compatibility; no executable teacher content |
| Persistence | domains → local adapter | scoped reads/writes, atomic operations, schema migration, explicit errors, recovery; future sync separate |
| Progression | eligible events → ledger/shop/UI | rules, XP, integer coin ledger, ownership, purchase atomicity, catalog version; private, no monetary interface |
| Skill graph | curriculum → evidence/adaptive | stable skill identity, prerequisite edges, versions, validation, provenance; no arbitrary hard grade lock |
| Assessment policy | assignment/exam → activity | assistance rules, timing/accommodations when appropriate, independent evidence; not reward or grade conflation |
| Identity/entitlement (later) | auth/admin → access adapter | authorized tenant/profile/role and access policies; no coupling to academic score or coins |

Rules: publish small public surface; no import from dependent app; no direct writes to another module’s storage; avoid circular imports and synchronous global event buses with hidden effects. Make event processing explicit/testable. Backward compatibility via versioned migrations or documented atomic upgrade. Review downstream consumers before modifying an established interface. Prefer types and tests to speculative abstraction. For local POC do not claim a profile alias is authenticated. Shared dependencies use focused exports and lazy load where possible.

## WU02 accepted foundation contract delta (v1; owner commit confirmed (`9fda5e0961fbef6807acc07e0033707ebe507221`))
`@cruxable/learning-foundations` publishes four subpaths. Quantity `Quantity`, `Piles`, `Constraints`, `QuantityAction`, `checkedTotal`, `applyQuantityAction`, `createHistory`/`advance`/`undo`/`reset` are pure, bounded, immutable at validated entry. `total`/`decimal` take trusted checked quantities. `Envelope<C>` defines the current fixture metadata; `validateEnvelope` uses trusted `KindDescriptor<C>` and explicit `EnvelopePolicy`, with strict `plainJson` copy and skill catalog. `generateProblem` takes the validated composition envelope and uint32 seed; `validateComposition`/`createComposition` are unknown-input boundaries. Runtime `Registry`, `ActivityDescriptor<C,S,A,O>`, `Activity<S,A,O>`, `Snapshot`, `Command<A>`, `Result<T>` define deterministic lifecycle, explicit complete and reset. Descriptors are trusted implementation code; state/outcome immutability is their responsibility. Registry exposes immutable metadata, verifies descriptor identity and original validator. Math adapter keeps definition/problem/history and exposes `observe` separately from completed outcome. No generic numeric answer, grade gate, timing, persistence or score. Future evidence: versioned observation (action, context, assistance, profile/attempt identity) vs eligible completion outcome (event/attempt, profile, content, outcome); later LEARN-02/PROG-01 consumers independently decide mastery/reward policy. Neither event contract nor consumer implemented here. See WU02 FUNCTIONAL_SPEC for details.

## WU03 B accepted engineering contract delta
Compatible public composition adapter addition `createNumberBuilderComposition(unknown, seed)` and `NumberBuilderAction` (adds reset-piles). Generic runtime remains unchanged. App-local session config 1–20, immutable observations and separate explicit outcome; synthetic identities only, no cross-module event pipeline. No future schema or reward contract inferred.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

## WU04 planned contract delta (not implemented)
Separate bounded number-group (1–10) and ten-frame models, validated activity-specific configurations and stable identities; preserve Quantity v1 and composition adapter. New narrow lazy app boundaries, no eager shell imports, no new external dependencies. See WU04 TECHNICAL_SPEC; exact APIs pending focused review.

## WU04 candidate extension
Public `/number-groups`, `/ten-frame`, `/factory-build`, `/factory-break`, `/make-ten` subpaths complement (not replace) Quantity v1. Trusted adapters register one descriptor and validate strict bounded synthetic configurations. Three new lazy subtrees share only WU04 presentation and pointer helpers; no eager shell imports of activity code or learning foundations. New narrow architecture rules and fixtures; actual dependency graph requires pinned owner tooling. No new dependency or service.

## WU04 owner verification
The revised narrow boundaries and actual dependency graph + 19 fixtures passed on owner Windows; no new external dependency. See `docs/work_units/CRX-POC-WU04/ACCEPTANCE_REPORT.md`.

## WU05 proposed extension (planning only)
Separate bounded number-line, equality and number-relationships domains, trusted adapters and narrow lazy route boundaries; preserve accepted contracts. See `docs/work_units/CRX-POC-WU05/TECHNICAL_SPEC.md`. Exact APIs and graph changes require focused source review. No new dependency.

## WU05 candidate
Add checked number-line/equality/number-relationships and number-jump/balance-it/number-explorer public subpaths; private adventure adapter. Separate lazy game directories and adventure-shared; narrow WU04 art/piece/CSS reuse only. Existing math contracts unchanged. Graph and route gates extended; official execution pending.

## WU06 approved direction (planning only)
Identity/account, learner ID, local management relationship, provisioning and entitlement are distinct. Local auth adapter maps provider namespace+UID to account; stable learner ID independent; local device controls are not production authorization. Guest state ephemeral. Pure activities produce checked typed evidence and unique completions via scoped persistence port; atomic checkpoint/event commit, versioned migration and backup. Local diagnostics separate, sanitized and bounded. See `../work_units/CRX-POC-WU06/TECHNICAL_SPEC.md`. Real adult-only dev provider is narrow exception to earlier no-identity POC direction, subject to provider eligibility; no child/guest network or cloud learner store.

## Approved WU07 cross-language seam
See [technology and validation](../work_units/CRX-POC-WU07/TECHNOLOGY_AND_VALIDATION.md). Preserve current contracts. The planned evidence projection and analysis result carry explicit schema, criterion/task/evaluator versions, purpose/scope, coverage, support context, uncertainty and freshness fences. No raw history upload; closed bounded types and actual authority checked on read and use. Public local reports and private synthetic execution are distinct lanes. Exact version, fields, validation and compatibility are defined in the authorized WU07A request; no schema migration or new public export assumed.

## B3 R06 architectural amendment — 2026-12-13 (retained design; historical candidate)

Owner authorized response-attempt provenance design and programmatic integration in B3 after independent review of the preceding candidates. Earlier B3 descriptions are historical where they describe v1 as the only interface or defer all provenance work to B4. The versioned v2 fictional evidence contract explicitly separates task, presentation, response event, feedback, evaluation, rubric and evidence identities; learning-event order is separate from evaluation and ingestion order. Both versions use one protected subject-independent reasoning core. Legacy records retain conservative interpretation; no synthesized attempt linkage. Structural consistency is not actual producer authority. B4 retains real producer/evaluator and scoped-snapshot binding, replay/recovery and persistence design, integrated qualification and unresolved release gates. No production runtime, migration, actual learner processing, product UI or new dependency is authorized. Acceptance is recorded in [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md).


## Historical B3 R07 corrective engineering update

R06 was independently verified but remains held. R07 preserves its provenance architecture and corrects active-evidence inference and criterion selection without expanding runtime or B4 scope. Current status and exchange parameters are governed by the [current B3 delivery route](../work_units/CRX-POC-WU07B/FOCUSED_CONTEXT.md#current-b3-delivery-route); see the B3 technical contract and acceptance matrix there. Historical results are not current acceptance evidence.

## B3 R08 verification-only supplement

R07 remains historical and unaccepted: native reasoning checks and semantic documentation review passed in the tested scope, but two independent response-guard weaknesses blocked acceptance. Owner approved R08 verification hardening. The R06 provenance architecture and R07 shared reasoner remain unchanged. Independent verification must detect omitted unresolved criteria beside a valid hypothesis and unjustified limited results, while preserving legitimate coverage/resource bounds, appropriate closure, catalog independence and audit separation. The owner approved the full serial profile and documentation checker for B3 engineering. The native verification and owner disposition are recorded in [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md). No B4 authority/persistence, actual learner processing, migration, UI or release qualification is established.
