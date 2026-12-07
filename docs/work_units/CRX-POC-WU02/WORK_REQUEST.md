# CRX-POC-WU02 — Mathematics domain, content and activity foundations
Status: revision 1 authorized by owner; implemented and accepted foundation scope; owner commit pending | planning baseline: `1f394f9e87c2846d668793020caf313f98052c87` | milestone: CRX-POC | revision: 1

## Goal and authority
Deliver one integrated, tested foundation enabling WU03 Number Builder without implementing that game. Source of scope: `docs/milestones/POC/MILESTONE_PLAN.md` WU02 row; `NEXT_WORK_UNIT.md`; ACAD-01 R01, CORE-03 R01 and initial R02, CORE-04 R01–02, LEARN-01 R01 (initial grade-1 subset). Slots are not separate WUs; CORE-03 R02 continues in WU03 and R03 in WU03/WU06. The POC roadmap remains unchanged. Read AGENTS, constitution, ADR-001–004, contracts, fitness tests, quality gates, and the companion documents in this folder. Requirements here were authorized deltas; accepted implementation contract is in FUNCTIONAL_SPEC.md. See FUNCTIONAL_SPEC.md, IMPLEMENTATION_REPORT.md and HANDOFF.md for actual implementation.

## Preflight (G0; before source changes)
- Verify archive exact inventory/hashes, clean planning commit descended directly from the supplied Git baseline (or explicitly reconciled successor), source/lock/workspace closure, actual npm scripts, architecture rules and tests. Planning manifest has 174 hashed payloads, no missingRequired, no sourceSelectors and a clean baseline; does not prove WU01 acceptance. PROJECT_STATE, module registry and NEXT_WORK_UNIT still say WU01 candidate. Owner must confirm accepted commit, standalone preview/notice review and any remaining closeout gates; do not invent acceptance SHA. Record evidence or block. Preserve stale historical evidence; reconcile live status in implementation handoff only with owner evidence.
- Read omitted original `docs/master/product_v3.1/` and applicable WU01 reports/protocol, plus module context manifests if present, from focused archive. Compare first-grade ranges and methods to this proposal; escalate real conflicts. No package.json, lockfile or source supplied in planning ZIP, so proposed package paths, public interfaces and exact dependency graph require source inspection before edits. Confirm lockfile and `npm run verify` on accepted baseline; if network unavailable record blocked, not pass.
- Research outcome: existing stack/native controls, no new external dependencies; see RESEARCH_AND_DECISIONS. Reuse registry-listed Panel, ActionLink only where useful, semantic tokens, route behavior, and all quality/exchange tools. Do not retrofit a game framework or runtime schema library. If material dependency/contract/scope change needed, stop and seek owner approval.

## Workstreams and sequence
| Gate | Workstream | Output | Exit |
|---|---|---|---|
| G1 | A — ACAD-01 quantity kernel | bounded counts, immutable actions, legal exchange and deterministic state helpers | M01–M05 |
| G2 | B — LEARN-01 + CORE-04 | stable skill catalog, bounded schema, seeded composition problems, version metadata | C01–C06, L01–L02 |
| G3 | C — CORE-03 | registry, generic lifecycle with typed results, test-only semantic input harness | R01–R04, U01–U03 |
| G4 | D — QA/architecture/release | fitness tests, integration/regression, evidence and handoff | Q01–Q05, S01–S02, P01–P02 |
A and skill catalog can develop in parallel; B depends on quantity kernel and skill IDs; registry contracts can be drafted early, wired after validated content; C integrates one synthetic adapter and controls. One delivery revision, not four independent ZIPs. Keep dependency edges acyclic.

## Functional requirements (normative; see TECHNICAL_DESIGN and CONTENT_AND_FIXTURES)
| ID | Requirement |
|---|---|
| M01 | Represent whole-number quantities as counts of units, five-groups and tens; hundreds optional only if original scope explicitly requires, otherwise deferred. Five is grouping, not base-five place value. Bound states, safe integers, canonical decimal view separate from manipulatives. |
| M02 | Pure checked totals and decomposition; accept alternative legal groupings, distinguish numerical equality from representation-specific teaching constraint. |
| M03 | Add/remove/transfer operations have explicit semantics; transfer conserves source+destination, exchange conserves total, add/remove change total by exactly stated amount. Atomic rejection, no mutation. |
| M04 | Legal exchanges (5 ones ⇄ 1 five, 2 fives ⇄ 1 ten, 10 ones ⇄ 1 ten); reverse allowed, no forced greedy solution; enforce allowed denominations and supply/cap. |
| M05 | Reset from immutable initial snapshot; undo successful domain actions only (bounded in-memory history or pure inverse/snapshot test helper); illegal actions never consume history. No game-level undo UI required. |
| C01 | Versioned declarative content envelope, trusted registry kind lookup, validated unknown input, typed result with path/code; fail closed. No executable config. |
| C02 | Original synthetic composition target fixtures, configurable inclusive min/max and denominations; no full games, worksheet bank, or curriculum claims. |
| C03 | Seeded versioned generation, deterministic across fresh runs and input property order; valid range and constructive solution, no unbounded rejection. |
| C04 | Reject malformed, oversized, unsupported, unknown or unsatisfiable configs before generation; bounded resource use. |
| C05 | Alternative valid configurations run through same engine without code edits, including limited-denomination edge cases. |
| C06 | Content IDs/version/provenance, skill refs, locale, instructions/feedback keys and optional asset manifest boundary; no loading remote assets, teacher authoring or migration service. |
| L01 | Stable internal skill IDs, subject, grade mapping, version and source/review status; no grade gating. |
| L02 | Validate unique IDs and known skill refs; provisional Georgia mappings reviewed before instructional release, not mastery or prerequisite inference. |
| R01 | Explicit type/kind registry with duplicate/unknown/unsupported-version rejection and narrow public entrypoints; no global mutable singleton or dynamic path from config. |
| R02 | Typed activity lifecycle: validated create/start, action, suspend/resume in memory, complete and reset; illegal transitions fail safely; no persistence. |
| R03 | Generic runtime not math-specific; only synthetic adapter and math integration proof; distinguish completion and observation from assessment/reward. Document future event boundary; do not implement CORE-03 R03 event pipeline. |
| R04 | One action path shared by keyboard and tap/click controls; renderer consumes domain result, does not recompute pedagogy. Test-only harness, not public game or route. |
| U01 | Native labeled controls, logical focus order, visible focus, single pointer alternative to drag, 44px target where feasible (minimum WCAG 2.2 AA 24px with permitted exceptions). No actual drag implementation required. |
| U02 | Concise text and polite status feedback, meaningful error, no color-only or timer dependency, reduced motion, usable 320px and 200% zoom; no child-facing branding approval. |
| U03 | Verify desktop/tablet Chromium keyboard, mouse, emulated touch, reset, invalid actions and focus; manual screen reader smoke; no claim of physical device or full conformance. |
| S01 | No PII, persistence, network/telemetry, remote resources, arbitrary scripts/HTML/URLs, eval or unbounded inputs. Validate at boundary before use. |
| S02 | No new packages by default; preserve lock integrity and audited/license evidence; never weaken ZIP or quality guards. |
| P01 | Keep production shell unchanged by default, no eager activity imports; no continuous loops; record raw/gzip delta and domain workload timings, see design. |
| P02 | No runtime network dependency; pure core works without DOM/storage; installed offline restart deferred WU11. |
| Q01 | Enforce actual FIT-01/02/03/04/05/09/11/12 relevant subset and negative import fixtures; no hidden event bus or private package paths. |
| Q02 | Deterministic exhaustive/sampled properties and known-answer fixtures; tests assert invariants independently of implementation. |
| Q03 | All WU01 regressions and full owner `npm run verify` green; no skipped required checks or weakened assertions. |
| Q04 | Update living specs, module states, registry, tests and dependency evidence, explicitly mark partial slots, baseline and deferred risks. |
| Q05 | Return safe WU01-format delivery, exact touched files/hashes, explicit deletions (none expected), tests, manual acceptance and handoff; no auto-commit. |

## Scope exclusions
No Number Builder screen/game, running student-facing total, drag/drop animation, Number Factory, Make Ten, Jump, Balance It, Explorer, full curriculum, advanced arithmetic engines, skill graph/adaptive/mastery, profiles, storage/sync, formal events/grade/reward ledgers, avatars/coins/XP, teacher preview/editor, account/cloud/AI, other shells, visual identity work or PWA install/cache. No general plugin system, generic math expression evaluator, arbitrary code, or empty future modules. A test-only fixture is not a game or route; if harness requires build changes, isolate from production graph. No changes to WU01 ZIP tools unless a verified blocker is separately authorized.

## Allowed change surface
Logical until actual source reviewed: new pure domain/content/skill/runtime files under existing npm workspace conventions; new used UI input primitive only if needed; tests and synthetic fixtures; narrowly necessary workspace/typecheck/test/architecture/build configuration; work-unit docs, public contract notes, relevant module states, component registry, architecture/test baseline and state. Root lockfile only if necessary for workspace links, no external resolution churn. Existing app routes/skin/strings not expected to change, except separately justified minimal test isolation. No unrelated dependency upgrades, generated dist/node_modules, broad formatting, or changes to existing instructional roadmap. Record exact allowed repo-relative scope and dependency closure before edits, seek approval for expanded scope.

## Acceptance and delivery
Use ACCEPTANCE_MATRIX as executable gate. Run focused tests then full verify from repo root; record counts, commands, versions, dates, failures/skips and measured deltas. Educator review is an explicit pending gate for content used with children; foundations can be accepted as synthetic-only with owner recording deferred educator review (not instructional release). Required failing tests block acceptance. Return `replacement_files/`, `DELIVERY_MANIFEST.json` per actual WU01 protocol, implementation/test/acceptance reports and handoff. Exact preview/apply scope and revision in implementation README; owner alone applies/accepts/commits. No code implementation during this planning stage.

## Subsequent Git reconciliation (WU03 preflight, 2026-12-07)
The owner supplied Git history confirming WU02 acceptance commit `9fda5e0961fbef6807acc07e0033707ebe507221` and current WU03 planning HEAD `17d4dad92d8d03808b7ee662cd75b5c852cc4a6c`, clean status and ancestry exit 0. Any earlier “commit pending” statements above describe the historical closeout state, not current status. No historical test results, scope or instructional-release limitations are changed. Do not reapply WU02.
