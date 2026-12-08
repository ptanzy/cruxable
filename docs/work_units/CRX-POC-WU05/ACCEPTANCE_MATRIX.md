# WU05 acceptance and regression matrix
Revision 1 planning; all WU05 tests below PLANNED / NOT RUN. Each ID is a requirement, not a claim of one test execution. Prior WU04 official 238 baseline remains accepted historical evidence. Record actual method, counts, versions, result and evidence by ID. Automated and manual results distinguished.

| ID | Area | Pass criterion | Method | Status |
|---|---|---|---|---|
| P01 | Context | Focused manifest exact files, SHA, clean HEAD and WU04 ancestry; original product docs, WU01–04 reports, source/locks/17 assets present | Preflight | Planned |
| P02 | Baseline | Pinned npm run verify 238 prior executions/fixtures, actual graph/build/license/audit; no mandatory failure | Preflight/local | Planned |
| P03 | Artwork | 5 approved ZIP and file SHA, size, dimensions, static policy; pinned sandbox full decode exact bytes; no repo write | Preflight/local | Planned |
| M01 | Line | Enumerate all inclusive subranges and positions 0–20; signed ±1/2/5 actions accepted iff within bounds; invalid integer/distance/direction rejected unchanged | Unit | Planned |
| M02 | Line | Undo/Reset and multi-step signed displacement; bridge 10, reversals, overshoot and zero; distinguish net displacement/path length | Unit | Planned |
| M03 | Line | Independent reachability oracle (bounded graph/BFS) across allowed jump sets; generated objective solvable; impossible restrictions rejected | Unit | Planned |
| M04 | Equality | Enumerate left/right totals 0–20; equality and tilt sign exactly match relation; no color dependence | Unit + UI | Planned |
| M05 | Equality | Bounded group count vectors and alternative solutions; stable IDs conserved across moves; duplicate/missing IDs rejected | Unit | Planned |
| M06 | Equality | Protected givens, disallowed pan, overcapacity, supply return, undo/reset; invalid action unchanged | Unit | Planned |
| M07 | Explorer | All integer pairs 0–20; compare greater/smaller including rejected ties in choice mode | Unit | Planned |
| M08 | Explorer | Exhaustive 3/4 distinct bounded sets and permutations for ascending/descending; wrong membership, duplicates, partial placement rejected for completion | Unit | Planned |
| M09 | Explorer | Enumerate feasible sequences and single gaps for lengths 4/5 and signed steps 1/2/5; rule/gap unique, choices distinct and exactly one answer | Unit | Planned |
| C01 | Config | Strict JSON shape, unknown keys/types/NaN/unsafe objects/duplicate restrictions/out-of-range; no silent coercion | Unit | Planned |
| C02 | Generator | Default five-stage progression per game; seed 0/1/max repeatability, stable IDs, independent oracle, count 1/5/20 | Unit | Planned |
| C03 | Generator | Restricted presets, range, modes, directions and piece values honored; reject unsolvable; no endless retries | Unit | Planned |
| S01 | Lifecycle | Explicit check, valid wrong attempt feedback, retry, hints, undo/reset, correct lock, next and session completion | Unit + E2E | Planned |
| S02 | Lifecycle | Fresh replay; same explicit seed config repeats; rapid check/next and stale animation cannot double advance | Unit + E2E | Planned |
| I01 | Number Jump | Desktop/tablet signed jump choices, arcs/distance, zero/bounds, scroll/window no nonuniform steps, keyboard/tap parity | E2E + manual | Planned |
| I02 | Balance It | Actual drag load/return, both editable-side patterns, locked givens, wrong/equal scale, alternative compositions, tap/keyboard | E2E + manual | Planned |
| I03 | Explorer | All modes; gate choice, drag or select order, missing sequence, wrong/retry and correct feedback | E2E + manual | Planned |
| I04 | Pointer | Cancel/release/outside drop, navigation/reset while drag, no duplicate action after pointer click, touch/pointer/keyboard same math | E2E | Planned |
| I05 | Hub | Seven cards, lazy navigation, browser back/forward/refresh, unknown route fallback, prior four games | E2E | Planned |
| V01 | Visual | Approved environments exact, Balance workshop not Factory, programmatic robot/scale/puzzles, countable canonical pieces | E2E + manual | Planned |
| V02 | Visual | Distinct animations, accurate beam tilt/level, equal spacing, gate success only on correct Check; no embedded answers | E2E + manual | Planned |
| A01 | Accessibility | Native accessible names/roles, visible focus, keyboard-only complete sessions, optional controls discoverable; feedback live status | E2E + manual | Planned |
| A02 | Accessibility | Touch target and pointer alternatives; reduced motion; 320px/portrait/landscape no clipping/trapped controls; actual zoom 200% | E2E + manual | Planned |
| A03 | Accessibility | Windows Narrator real announcements, reading order, full contrast/focus/palette, physical touch/pen/device review | Manual | Planned |
| R01 | Graph | Actual graph plus old/new fixtures: narrow public exports and lazy directories; eager/private/cross-game imports refused | Official | Planned |
| R02 | Budget | Actual emitted and source exact 22 assets hashes; missing/extra/corrupt assets and missing/oversize routes rejected; no eager art | Official | Planned |
| R03 | Budget | Shell and each transitive lazy JS plus route artwork caps; selected guide requests, no other game art or external network | Official + E2E | Planned |
| R04 | Regression | Prior four games, all accepted WU01–04 behaviors and security/rollback fixtures remain covered; no skipped gates | Official | Planned |
| R05 | Supply chain | No new dependency resolutions; installed licensing and vulnerability gate; all changes reviewed | Official | Planned |
| R06 | Delivery | Exact independent scope, hash/manifest validation, preview then apply, pinned decoder repeats, no automatic commit | Official/local | Planned |
| R07 | Performance | Controlled low-end input-to-paint and navigation p50/p95, memory and idle behavior; distinguish smoke from target device | Manual/device | Planned |
| E01 | Education | Educator reviews first-grade objective alignment, scaffolding, independent transfer and developmental suitability; no release claim | Release | Planned |
| E02 | Closeout | Owner manual review and known failure resolution; explicitly document any engineering-only deferral and future polish | Owner | Planned |

Any mandatory failure blocks implementation acceptance; release-only manual evidence may be deferred by explicit owner engineering POC decision, not marked passed. Never bypass artwork decoder, graph or security gates. Existing fixture assertions may only be updated for intentional approved route/inventory additions; do not delete coverage. Record deferred cross-game polish separately.
