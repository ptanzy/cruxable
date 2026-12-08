# CRX-POC-WU04 — The Factory and Make Ten
Revision 1 | planning specification prepared for owner approval; gameplay NOT authorized | originating accepted WU03 commit `e1ed856a7e522e6f94cc0739eb7bc0f1627fd2f3` (planning commit to be recorded after owner applies and commits this package).
Milestone: first-grade math POC, ACAD-01 R03; applicable CORE-01/03/04/09 and LEARN-01 extensions only. No whole-module acceptance.

## Goal and authority
Deliver three independent playable activities: The Factory: Build It Up, The Factory: Break It Down and Make Ten. Replace the original monolithic Number Factory slot, not the theme. Seven-game POC: Number Builder; the two Factory games; Make Ten; Number Jump; Balance It; Number Explorer. The last three remain WU05. Number Master is deferred. Owner approved feasibility, gradual introduction of all ten values, VD01–11, and exact artwork r01 including machine-only thumbnail crops. This document consolidates those approvals; its detailed implementation defaults and acceptance criteria require owner review. Planning approval is not implementation authorization. No game code, tooling, dependency, binary or Git index change in this delivery.

## Required documents
`TECHNICAL_SPEC.md`, `GAMEPLAY_AND_VISUAL_SPEC.md`, `ACCEPTANCE_MATRIX.md`, `ARTWORK_APPROVAL.json`, `RECONCILIATION.md`, `FOCUSED_CONTEXT.md` in this directory are normative once approved. Existing product constitution, architecture, quality, static WebP and exchange policies remain binding. In conflicts this WU's explicitly approved scope delta supersedes only affected older requirements; unresolved conflicts block implementation. WU03 acceptance report remains authoritative about historical manual evidence.

## Requirements
- F01 Build It Up: finite supply, select at least two strictly smaller groups to assemble one requested group (2–10); all feasible selections accepted; meaningful drag/load and explicit activation.
- F02 Break It Down: load group (2–10), deliberately choose one internal boundary, operate machine, produce two nonempty groups; either order accepted; wrong pair is mathematically valid but not fulfilled; retry restores exact original.
- F03 Make Ten: given 1–9 fixed counters in 2×5 frame, add/remove learner counters, check explicitly; teach complement, retain individual green counters; no removal of given counters or >10.
- F04 Each game default five required successful challenges; config 1–20; independent sessions, seeded solvable challenges, replay, hints, undo/reset and clear progress. No timer, penalty or hidden mastery claim.
- F05 Progressive introduction: familiar 1/5/10 grouping before other values; restrict displayed types, do not show ten simultaneous choices. Preserve WU03.
- T01–T06: bounded pure models, strict versioned configuration, deterministic generation, lifecycle, trusted adapter/public boundaries, explicit regression/quality requirements (technical spec).
- V01–V09/I01–I09: canonical number palette, countable pieces, shared environment, distinct machines, drag-first interactions, accessibility and motion (visual spec and matrix).
- P01–P04/S01–S04: exact approved art, resource closure, measured performance, security/architecture/licensing/audit (technical spec and matrix).

## Workstreams and gates
1. Preflight: verify focused manifest, planning commit ancestry, source/lock/fixtures and artwork input hashes; inspect actual exports, dependencies, script gates and prior reports. Run pinned baseline verify where possible. Resolve source conflicts and obtain explicit authorization before code changes.
2. Domain/content: number groups and ten-frame; deterministic validated presets; exhaustive conservation/solvability tests. Keep Quantity v1 unchanged.
3. Presentation: narrowly reuse proven piece/pointer/feedback helpers; implement three independent activities, machines and frame. Complete domain and interaction tests per game.
4. Integration: direct math-hub cards and lazy routes, artwork admission, approved budget/graph revisions and negative fixtures; no runtime dependencies.
5. Verification: full applicable suite, inspect build/route closure and accessibility, record exact logs and limitations; deliver full replacements with independent scope and hashes. Do not mark accepted or commit. Owner preview/apply, official Windows verify, manual review, document release deferrals, then accept/commit separately.

## Exclusions
Number Builder denominations/layout/gameplay change; new 100s or products over 10; multiple orders or multiple cuts; all-pieces Number Builder; generalized framework; prediction-first Make Ten; persistence, accounts, real records, rewards, analytics, adaptive mastery, Teacher Builder UI, sound, narration, timers, cloud, multiplayer, 3D renderer, broad polishing. Future flexibility is not permission to implement. Educator/physical-device review remains required before instructional release.

## Delivery scope
Logical code scope: existing `packages/learning-foundations/` and `apps/elementary/` narrowly affected modules; approved four artwork paths; affected architecture/budget scripts, tests, configs and living docs. Resolve exact files after focused source review; changes outside scope require separate approval. Preserve old 13 artwork hashes and external lock entries. Use existing v1 applicator, clean Git, explicit independent owner scope, no silent overwrite/delete or automatic commit. Planning-only revision 1 here; future implementation delivery uses distinct revision 2 or later against committed planning baseline. Test reports must distinguish actual execution, fallback, and pending. Do not ship source originals or transport ZIPs in repo.

## Revision 2 execution record
Planning r01 committed at `3c961c2452ef799b3ae28359e7b261b329fa0e26`. Owner approved proposed API, skill, difficulty, replay decisions, reported official baseline and exact candidate decoder passes, and explicitly authorized complete implementation. This supersedes planning-only status statements; specifications remain binding. Revision 2 is implementation candidate only, not accepted; see IMPLEMENTATION_REPORT, TEST_RESULTS and acceptance evidence below.

## Final engineering POC disposition
Owner-directed engineering POC closeout (2026-12-07); official local verification passed. Manual gameplay, additional artwork/visual refinement and manual accessibility/device checks are explicitly deferred, not passed. Educational and release gates remain open. Final acceptance commit must be recorded from actual Git; WU05 planning only after that commit. See ACCEPTANCE_REPORT.md, TEST_RESULTS.md and the final evidence table in ACCEPTANCE_MATRIX.md. No WU05 implementation authorized.
