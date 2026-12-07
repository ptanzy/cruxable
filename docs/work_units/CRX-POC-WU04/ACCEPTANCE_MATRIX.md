# WU04 acceptance and regression matrix — revision 1
All cases PLANNED / NOT RUN. No implementation has begun. Test actual outcomes, not screenshots alone. Existing WU03 accepted evidence: 41 unit, 125 tooling, 15 architecture fixtures, 22 browser executions (203 total) plus typecheck, graph, build, budget, licensing, audit zero reported vulnerabilities. New totals determined after test implementation. Every required failing gate blocks acceptance; unperformed manual checks remain pending or expressly deferred with rationale and release restriction. No silent skips.

| ID | Requirement | Method | Expected outcome |
|---|---|---|---|
| M01 | F01/F02,T01,V05 | Unit + render | Every integer 1–10 countable/labeled; invalid negative, zero group, fractional, NaN, infinity, >10 rejected. |
| M02 | F01,T01 | Exhaustive bounded domain | Enumerate legal input multisets and selected submultisets within cap; exact output sum, all legal alternatives accepted; <2 groups/target input/overdraw/duplicate ID rejected. |
| M03 | F02,T01 | Exhaustive domain | All 45 internal boundaries for n=2..10 preserve sum; both orientations; endpoints/noninteger rejected; wrong pair yields no success, retry exact original. |
| M04 | F03,T01 | Exhaustive domain | For each initial 1..9 exercise every learner cell occupancy subset; given immutable, invalid/duplicate moves no effect, exact complement and explicit check. |
| M05 | F01–F03,T03 | Unit | Invalid/over-cap actions leave state unchanged; undo/reset preserve inventory and completed count, reset does not erase assistance; bounded history. |
| G01 | F04,T02 | Unit/property | Same validated config/seed reproduces identity and sequence; test boundary seeds 0, 2^32−1 and representative range, no consecutive repeats when feasible. |
| G02 | F05,T02 | Unit/property | Every generated challenge solvable by independent enumeration; intro familiar grouping, developing broader values, standard selected types; cap and distractors valid. |
| G03 | F04,T02 | Unit | Strict unknown-field/type/range/size/duplicate/impossible config rejection; count 1,5,20 valid; 0,21 invalid; no hostile executable content. |
| G04 | F04,T03 | Unit + browser | Exactly count successful explicit checks; no duplicate completion or advancement on wrong answer, double activate or repeated animation; replay clean, documented seed behavior. |
| G05 | F04,T03 | Unit | Hints and attempts separate from completion and independent success; bounded in-memory only; no persistence/rewards. |
| UI01 | F01,I01 | Desktop + tablet browser | Drag supply→machine and return; correct/wrong/over-target/over-cap, alternate combination, actual mouse and touch pointer events, no duplicate click. |
| UI02 | F02,I02 | Desktop + tablet browser | Load original, drag separator snaps, unset cannot operate, wrong split retry, both pair orders accepted; invalid boundary cancels. |
| UI03 | F03,I03 | Desktop + tablet browser | Drag to empty, drag back, tap/click cell, fixed counter cannot remove, incomplete check fails, complete explicit check succeeds. |
| UI04 | I04–I06 | Browser | Equivalent non-drag pointer controls; invalid drop, pointercancel, lost capture, touch tap following cancellation, consistent preview and target indication. |
| UI05 | I07,I09,T03 | Browser | Rapid repeated activation, animation interruption, navigation during operation, reduced motion and replay preserve committed mathematical result and no duplicate outcome; no stale event handlers. |
| UI06 | V01–V09,I04 | Browser + owner visual | Four hub cards correct labels/routes; back/refresh/history; guide stable; centered feedback; canonical colors/geometry/counts, approved art and distinct machines; optional controls collapsed and no resize. |
| A01 | I04,I08 | Browser + manual | All three games keyboard-only from entry to completion/replay; focus visible and logical; native Enter/Space/arrow handling, no trap. |
| A02 | I04,I08 | Manual AT | Windows Narrator or documented equivalent announces instruction, controls, totals, selected boundary, results; focus returns predictably; report actual OS/browser/AT and observations. |
| A03 | V06,I08 | Computed + manual | Normal text >=4.5:1, large/nontext >=3:1; focus/hover states and non-color cues; inspect palette distinguishability, target sizes aim 48×48. |
| A04 | I08,I09 | Browser + physical manual | 1280×800,1024×768,768×1024,320 CSS px; no horizontal overflow; actual 200% zoom and reduced motion; physical touch/pen if available; no required precise drag. |
| P01 | T04,T05 | Build/graph/browser | Shell excludes eager game logic/art; transitive route JS budgets, exact 17 assets and hashes; aggregate <=2.6MB, each route <=1MB; old bounds retained; negative fixtures for added/missing/corrupt art and eager import. |
| P02 | T05 | Measure | Record raw/gzip sizes, cold/warm routes, input-to-paint p50/p95, idle/animation/transfer/decode; target <100ms feedback/<250ms warm navigation on low-end hardware; distinguish harness overhead, defer physical measurements only explicitly. |
| P03 | T05,T06 | Browser | No external requests on all routes and gameplay; no new runtime service, idle loops or hidden animation on unmount. |
| S01 | T06 | Tooling | Existing static WebP path/size/metadata/animation/actual sandbox decode, exact four approved hashes plus old 13, refuse mismatches and no policy bypass. |
| S02 | T04 | Architecture | Actual graph + old and new positive/negative fixtures, public exports, domain purity, no cycles, no eager shell imports; new narrow allowlists. |
| S03 | T06 | Tooling | Existing archive/rollback/symlink/path/secret-scan/lock closure tests unchanged; no new dependencies; license and npm audit pass; actual restore recorded. |
| R01 | F05,T01,T04 | Full regression | All prior WU03 Number Builder behaviors, single tray, 1/5/10, drag/touch/accessibility, alternatives, five challenges, replay, guide, exact artwork, route performance preserved. |
| R02 | T04,T06 | Full regression | WU01/WU02 and all prior 41 unit/125 tools/15 graph fixtures/22 browser executions minimum coverage; legitimate changed hub assertions documented, no weakening. |
| E01 | F01–F05 | Educator/learner | Review developmental progression, terminology, representations, feedback and transfer before instructional release; synthetic engineering only. |
| D01 | All | Owner acceptance | Full Windows npm run verify and actual reports, manual results/deferrals, no known functional/accessibility failures; explicit engineering POC approval and separate Git commit. |

## Execution and evidence
Preflight clean committed planning baseline, `npm ci` if needed, `npx playwright install chromium` if pinned browser absent; stop servers 5175/5176; `npm run verify` (typecheck, tests, architecture, build, budget, licenses, E2E, audit); targeted `npm run test:unit`, `npm run test:tools`, `npm run test:architecture`, `npm run test:e2e` as appropriate. `npm run preview` on 127.0.0.1:5175 for manual cases. Record exact commands, toolchain, environment, seed/case counts, pass/fail/skip, logs, actual device/AT versions, screenshots as external evidence, size and timing results. Official owner Windows gate mandatory; fallback tests not substitutes. Any local dependency/browser restriction recorded explicitly. Do not mark educator/device certification from emulation or code tests. Report acceptance by requirement ID with evidence links. No changes to acceptance until owner decision.
