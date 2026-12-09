# WU05 acceptance and regression matrix
Revision 2 candidate; status reflects available evidence, not official acceptance. Fallback checks are not pinned test execution. Each ID is a requirement, not a claim of one test execution. Prior WU04 official 238 baseline remains accepted historical evidence. Record actual method, counts, versions, result and evidence by ID. Automated and manual results distinguished.

| ID | Area | Pass criterion | Method | Status |
|---|---|---|---|---|
| P01 | Context | Focused manifest exact files, SHA, clean HEAD and WU04 ancestry; original product docs, WU01–04 reports, source/locks/17 assets present | Preflight | Preflight passed (archive and owner Git log) |
| P02 | Baseline | Pinned npm run verify 238 prior executions/fixtures, actual graph/build/license/audit; no mandatory failure | Preflight/local | Owner official preflight passed |
| P03 | Artwork | 5 approved ZIP and file SHA, size, dimensions, static policy; pinned sandbox full decode exact bytes; no repo write | Preflight/local | Owner pinned candidate art preflight passed; admission pending |
| M01 | Line | Enumerate all inclusive subranges and positions 0–20; signed ±1/2/5 actions accepted iff within bounds; invalid integer/distance/direction rejected unchanged | Unit | Fallback unit passed; official pending |
| M02 | Line | Undo/Reset and multi-step signed displacement; bridge 10, reversals, overshoot and zero; distinguish net displacement/path length | Unit | Fallback unit passed; official pending |
| M03 | Line | Independent reachability oracle (bounded graph/BFS) across allowed jump sets; generated objective solvable; impossible restrictions rejected | Unit | Fallback unit passed; official pending |
| M04 | Equality | Enumerate left/right totals 0–20; equality and tilt sign exactly match relation; no color dependence | Unit + UI | Fallback unit passed; UI smoke; official pending |
| M05 | Equality | Bounded group count vectors and alternative solutions; stable IDs conserved across moves; duplicate/missing IDs rejected | Unit | Fallback unit passed; official pending |
| M06 | Equality | Protected givens, disallowed pan, overcapacity, supply return, undo/reset; invalid action unchanged | Unit | Fallback unit and drag smoke; official pending |
| M07 | Explorer | All integer pairs 0–20; compare greater/smaller including rejected ties in choice mode | Unit | Fallback unit passed; official pending |
| M08 | Explorer | Exhaustive 3/4 distinct bounded sets and permutations for ascending/descending; wrong membership, duplicates, partial placement rejected for completion | Unit | Fallback unit passed; official pending |
| M09 | Explorer | Enumerate feasible sequences and single gaps for lengths 4/5 and signed steps 1/2/5; rule/gap unique, choices distinct and exactly one answer | Unit | Fallback unit passed; official pending |
| C01 | Config | Strict JSON shape, unknown keys/types/NaN/unsafe objects/duplicate restrictions/out-of-range; no silent coercion | Unit | Fallback config tests passed; official pending |
| C02 | Generator | Default five-stage progression per game; seed 0/1/max repeatability, stable IDs, independent oracle, count 1/5/20 | Unit | Fallback generator tests passed; official pending |
| C03 | Generator | Restricted presets, range, modes, directions and piece values honored; reject unsolvable; no endless retries | Unit | Fallback restricted config tests passed; official pending |
| S01 | Lifecycle | Explicit check, valid wrong attempt feedback, retry, hints, undo/reset, correct lock, next and session completion | Unit + E2E | Fallback unit/session smoke; official pending |
| S02 | Lifecycle | Fresh replay; same explicit seed config repeats; rapid check/next and stale animation cannot double advance | Unit + E2E | Fallback replay smoke; official pending |
| I01 | Number Jump | Desktop/tablet signed jump choices, arcs/distance, zero/bounds, scroll/window no nonuniform steps, keyboard/tap parity | E2E + manual | Fallback session/layout smoke; official and manual pending |
| I02 | Balance It | Actual drag load/return, both editable-side patterns, locked givens, wrong/equal scale, alternative compositions, tap/keyboard | E2E + manual | Fallback mouse/touch/session smoke; official and manual pending |
| I03 | Explorer | All modes; gate choice, drag or select order, missing sequence, wrong/retry and correct feedback | E2E + manual | Fallback mouse/touch/session smoke; official and manual pending |
| I04 | Pointer | Cancel/release/outside drop, navigation/reset while drag, no duplicate action after pointer click, touch/pointer/keyboard same math | E2E | Fallback cancellation/return smoke; official pending |
| I05 | Hub | Seven cards, lazy navigation, browser back/forward/refresh, unknown route fallback, prior four games | E2E | Implemented; official route regression pending |
| V01 | Visual | Approved environments exact, Balance workshop not Factory, programmatic robot/scale/puzzles, countable canonical pieces | E2E + manual | Exact source art and fallback screenshots; manual pending |
| V02 | Visual | Distinct animations, accurate beam tilt/level, equal spacing, gate success only on correct Check; no embedded answers | E2E + manual | Implemented; full visual review pending |
| A01 | Accessibility | Native accessible names/roles, visible focus, keyboard-only complete sessions, optional controls discoverable; feedback live status | E2E + manual | Fallback controls smoke; official and manual pending |
| A02 | Accessibility | Touch target and pointer alternatives; reduced motion; 320px/portrait/landscape no clipping/trapped controls; actual zoom 200% | E2E + manual | Fallback width/touch smoke; official and manual pending |
| A03 | Accessibility | Windows Narrator real announcements, reading order, full contrast/focus/palette, physical touch/pen/device review | Manual | Manual pending |
| R01 | Graph | Actual graph plus old/new fixtures: narrow public exports and lazy directories; eager/private/cross-game imports refused | Official | Rules/fixtures implemented; pinned graph pending |
| R02 | Budget | Actual emitted and source exact 22 assets hashes; missing/extra/corrupt assets and missing/oversize routes rejected; no eager art | Official | Independent fixture passed; actual build pending |
| R03 | Budget | Shell and each transitive lazy JS plus route artwork caps; selected guide requests, no other game art or external network | Official + E2E | Gate implemented; actual production and request tests pending |
| R04 | Regression | Prior four games, all accepted WU01–04 behaviors and security/rollback fixtures remain covered; no skipped gates | Official | Fallback prior unit/tool subset passed; full official pending |
| R05 | Supply chain | No new dependency resolutions; installed licensing and vulnerability gate; all changes reviewed | Official | Lock unchanged; installed license/audit pending |
| R06 | Delivery | Exact independent scope, hash/manifest validation, preview then apply, pinned decoder repeats, no automatic commit | Official/local | Secure manifest supplied; owner preview/apply pending |
| R07 | Performance | Controlled low-end input-to-paint and navigation p50/p95, memory and idle behavior; distinguish smoke from target device | Manual/device | Controlled device test pending |
| E01 | Education | Educator reviews first-grade objective alignment, scaffolding, independent transfer and developmental suitability; no release claim | Release | Release review pending |
| E02 | Closeout | Owner manual review and known failure resolution; explicitly document any engineering-only deferral and future polish | Owner | Owner acceptance pending |

Any mandatory failure blocks implementation acceptance; release-only manual evidence may be deferred by explicit owner engineering POC decision, not marked passed. Never bypass artwork decoder, graph or security gates. Existing fixture assertions may only be updated for intentional approved route/inventory additions; do not delete coverage. Record deferred cross-game polish separately.

## Revision 3 candidate
Owner confirmed revision 2 full Windows verification (274 passes including architecture fixtures). Revision 3 corrective scope and evidence supersede the candidate presentation details; see `docs/work_units/CRX-POC-WU05/REVISION_03.md`. Fresh pinned verification and owner manual acceptance pending. No acceptance or commit.

## Revision 4 — Make Ten only

| ID | Area | Requirement | Verification | Status |
|---|---|---|---|---|
| R4-T01 | Make Ten | Fifteen cells (ten-frame plus five-cell extra row), all movable cells usable; given cells protected; original ten-frame domain unchanged | Unit + browser | Fallback unit passed; pinned browser pending |
| R4-T02 | Make Ten | No success until explicit check at exactly ten; underfill/overfill remain editable; hint handles excess; undo/reset and supply capacity follow all fifteen cells | Unit + browser | Fallback unit passed; pinned browser pending |

## WU05 revision 4 — engineering POC closeout
Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Acceptance commit pending actual local Git commit; do not invent SHA. WU06 planning only after clean acceptance commit. Earlier candidate/pending statements are historical.

Official pinned checks supersede all earlier automated pending entries; P03/R06 secure admission and overlays completed. R4-T01 and R4-T02 passed pinned unit and both browser projects. E02 owner overall manual approval and engineering closeout recorded, not per-item manual evidence. R07/E01 and any actual device/AT/zoom/contrast manual release criteria remain open. Manual approval is owner-reported overall gameplay/visual review, not itemized accessibility certification. Actual Narrator/assistive technology, physical tablet/pen, actual 200% zoom, comprehensive rendered contrast/focus review, controlled low-end input-to-paint, warm/cold navigation and memory, installed offline verification and educator review remain open before learner-facing release. No known functional or accessibility failure may be waived. No WCAG, educational efficacy, full module or pilot readiness claim.
See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.
