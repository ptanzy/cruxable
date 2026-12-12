# WU01 test baseline — 2026-12-05

For the current accepted engineering scope see [Project State](../../PROJECT_STATE.md) and the [WU06 R06 verification evidence](../work_units/CRX-POC-WU06/R06_STRATEGIC_RECONCILIATION.md#verification). The dated results below are historical.
Owner Windows final `npm run verify` output supplied in conversation (15:24 local). All commands completed, zero failing gates. Earlier sandbox registry failures are historical and resolved locally. Owner subsequently confirmed Node v24.19.0, npm 11.21.3 and Git 2.19.1.windows.1. Chromium 156.0.8078.4 (desktop and emulated iPad gen 7 via Chromium).

| Command | Observed result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run test:unit` | Vitest 5.1.2: 8 passed, 0 failed, 303 ms |
| `npm run test:tools` | 69 total: 67 passed, 2 skipped, 0 failed, 43.193 s |
| `npm run test:architecture` | Actual graph + 6 fixtures passed |
| `npm run build` | Vite 7.3.8, 33 modules, 836 ms |
| `npm run check:budget` | 200,840 raw / 63,468 gzip bytes; JS 196,526 raw / 61,818 gzip; CSS 3,910 / 1,368; HTML 404 / 282 |
| `npm run check:licenses` | 143 locked external packages inventoried; esbuild 0.28.2 parent supplies Windows binary notice |
| `npm run test:e2e` | 6 passed, 12.5 s, desktop 3 and tablet 3 |
| `npm run check:audit` | 0 vulnerabilities reported |

87 passed when counting the six architecture fixtures in addition to 81 test cases; actual graph check separate. Two skipped Windows test cases: extracted bootstrap linked-payload fixture and tracked-file symlink tree preflight, Windows symlink privilege unavailable. Other link/path tests passed on Windows. Historical skips resolved: subsequent owner Windows `npm run test:tools` passed all 69 tests, 0 failed, 0 skipped, 48.376 s; both named link fixtures passed. No exception requested. Consolidated latest baseline: 83 test cases plus 6 architecture fixtures = 89 passes; actual graph check separate. Owner checked all nine functional manual acceptance items: desktop, tablet/narrow layout, 320px, 200% zoom, responsive navigation, keyboard focus, readable contrast, reduced motion, no unexpected behavior/console errors. Visual identity not accepted. No physical device or learner efficacy claim.

Closeout review (isolated Linux Node 22.16.0, npm 10.9.2, Git 2.47.3): `node --test tests/tools/*.test.mjs` **69 passed, 0 failed, 0 skipped** using the four supplied pure-JS ZIP packages (not fresh npm install). Path/secret scan and workspace-lock consistency passed for 289 source files. Full exporter round-trip evidence separately recorded in `CLOSEOUT_VERIFICATION.md`. Original sandbox 51 dependency-free tests and 8 direct route assertions were historical, not added to owner totals. Closeout adjusts only preview configuration and docs; owner post-closeout browser rerun passed 6/6 (10.6 s). Windows fresh exported scratch npm ci/full verify and wrapper checks passed; see CLOSEOUT_VERIFICATION.md. Owner subsequently confirmed standalone preview, formal acceptance, ancestry, baseline verify and licensing approval before WU02.

## WU02 owner Windows baseline — 2026-12-06
Owner Windows `npm run verify` on 2026-12-06 (00:41 local start) passed all official gates: typecheck; 26 Vitest cases; 69 infrastructure cases (zero failed/skipped); actual dependency graph + 14 fixtures; Vite build/budget; 143 external dependency records; 12 Chromium desktop/tablet executions; audit zero vulnerabilities. `git diff --check` produced no output. 121 counted passes (26 + 69 + 14 + 12); actual graph and other quality gates separate. The historical sandbox fallback results are not added to this count. Vitest 5.1.2, Vite 7.3.8, Chromium 156.0.8078.4. Node/npm/Git versions not reprinted in this run; historical WU01 versions above.
- Vitest 2 files, 26/26, 2.30 s total (18 WU02 + 8 WU01).
- Node infrastructure 69/69, 46.155 s, zero skipped.
- Architecture graph + 14 fixtures; Vite 33 modules, build 909 ms.
- Budget 200,840 raw / 63,468 gzip bytes; JS 196,526 / 61,818; CSS 3,910 / 1,368; HTML 404 / 282; unchanged from WU01.
- Chromium 12/12, 38.5 s (6 desktop + 6 tablet; six WU02 plus six WU01).
- Generation median 39.663 ms / max 42.962 ms; transitions median 70.732 ms / max 72.911 ms for 10k operations, five repetitions.
- Owner viewed the completed synthetic fixture (target 10, total 10, ten ones) and, after the Narrator and actual 200% browser-zoom instructions, reported that everything appeared to be working. Record this as owner-reported manual smoke, not independently observed or item-by-item evidence. Narrator version, exact announcements, individual reduced-motion/offline-in-memory checks and physical device results were not supplied. No full WCAG or instructional-release claim.
See WU02 TEST_RESULTS and ACCEPTANCE_REPORT for evidence, scope and limitations. No new code verification is claimed for the documentation-only closeout.

## WU03 preflight owner Windows baseline — 2026-12-07
Owner provided fresh complete `npm run verify` output: typecheck, 26 Vitest, 69 tooling (zero failed/skipped), actual graph + 14 fixtures, 33-module Vite build 860 ms, 200,840 raw / 63,468 gzip (JS 61,818 gzip), 143 external package records, 12 Chromium executions 23.7s, audit zero vulnerabilities. Generation median 43.453 ms and transitions 77.917 ms for 10k operations. Owner clean status and ancestry exit 0, HEAD `17d4dad92d8d03808b7ee662cd75b5c852cc4a6c`; WU02 acceptance `9fda5e0961fbef6807acc07e0033707ebe507221`. This is pre-Checkpoint A evidence only; rerun all gates after applying A.

## WU03 A accepted owner baseline
Owner Windows verification: 26 unit, 124 tooling (no failures/cancellations/skips), graph + 14 fixtures, 12 E2E, build/budget, 143 dependency records, audit zero vulnerabilities. Actual 13 assets/1975188 bytes passed hashes/headers/full sandboxed decode. Clean accepted commit `791573c8a82499b3d6e662501391ecb35943d938`. B is separate candidate; see WU03 CHECKPOINT_B_TEST_RESULTS.

## WU03 B r01 owner results (not accepted)
Owner Windows npm run verify: 40 unit, 125 tooling, graph + 15 fixtures, build/budgets, licensing 143 external records, 21/22 E2E; desktop drag-to-tray failed (expected 5 = 5; actual 0 = 0). Audit not reached. Shell 203,698 raw / 64,798 gzip; JS 62,563 gzip; lazy activity 9,435 gzip; art 1,975,188 bytes. r02 changes UI/session and tests; rerun official gates, do not reuse r01 result as r02 acceptance.

## WU03 B r02 owner Windows baseline — 2026-12-07
Owner Windows full `npm run verify` for B delivery r02 on 2026-12-07 (11:37:40 local Vitest start): typecheck passed; Vitest 5.1.2 41/41 (3 files, 2.41 s); tooling 125/125 (65.143 s, zero failures/cancellations/skips); actual architecture graph and 15 fixtures passed; Vite 7.3.8 build (61 modules, 1.11 s); resource budgets passed; 143 locked external packages inventoried; Chromium 156.0.8078.4 E2E 22/22 (39.6 s; desktop and emulated tablet 11 each); npm audit reported zero vulnerabilities. Total 188 test executions plus 15 architecture fixtures = 203 passes; actual graph and other gates are separate. No additional external dependency. B r01 desktop drag failure resolved by the r02 pinned E2E run.

Production measurements: shell 203,698 raw / 64,794 gzip bytes, JS 197,780 raw / 62,558 gzip; lazy Number Builder JS 9,619 gzip; approved artwork 1,975,188 bytes; route art home 583,450, math 513,744, activity boy 705,444, girl 749,732 bytes. Browser harness P50/P95 desktop 191.547/469.123 ms, tablet 182.474/294.375 ms; concurrent automation overhead, not controlled device latency. Generation and transition benchmark medians per 10k 38.938 and 70.663 ms. No hardware or WCAG certification inferred. Owner reviewed revised game and judged it good enough for POC, with further polish deferred. Historical sandbox limitations remain part of evidence, not current official test failures.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

## WU04 planning baseline and candidate evidence
Owner official Windows preflight: 41 unit / 125 tooling / 15 architecture fixtures / 22 browser executions = 203, all gates passed including exact prior build budgets, 143 dependency records, audit zero. Four exact approved new WebPs also passed actual sandbox decode. Candidate evidence separately in WU04 TEST_RESULTS; expected official candidate totals 55 unit / 126 tooling / 19 fixtures / 38 browser executions = 238 tests and fixtures, not yet executed in pinned environment. Accepted baseline remains WU03 until WU04 owner acceptance.

## WU04 revision 2 verified engineering baseline
Owner Windows `npm run verify` after secure preview/apply of revision 2, 2026-12-07 (Vitest start 18:37:18 local): typecheck passed; Vitest 5.1.2 55/55 (4 files, 3.63 s); tooling 126/126 (74.566 s, zero fail/cancel/skip/todo); actual dependency graph + 19 fixtures passed; Vite 7.3.8 (80 modules, 1.39 s); budget passed; 143 locked external packages inventoried; Chromium 156.0.8078.4 E2E 38/38 (19 desktop, 19 emulated tablet, 1.1 min); npm audit zero reported vulnerabilities. 219 test executions plus 19 architecture fixtures = 238; graph/typecheck/build/budget/license/audit are separate gates. No dependency reinstall recorded or needed. The approved four exact WebPs passed pinned sandbox decoding before implementation and normal applicator admission succeeded. `git diff --check` had no output before verification.

Production shell 204,537 raw / 65,052 gzip bytes (JS 198,619 raw / 62,815 gzip). WU03 shell 203,698 raw / 64,794 gzip; delta +839 raw / +258 gzip. Transitive lazy JS gzip: home 1,338; math 1,002; Number Builder 10,415; Factory Build 12,278; Factory Break 12,542; Make Ten 11,280 bytes. Artwork 17 files / 2,390,238 bytes (209,762 headroom under 2,600,000). Route artwork bytes: home 583,450; math 664,812; Number Builder boy 705,444 / girl 749,732; both Factory boy 677,904 / girl 733,798; Make Ten boy 413,922 / girl 469,816. All measured route and shell budgets passed.

WU02 deterministic microbenchmark medians per 10k: generation 46.587 ms, transitions 79.041 ms. Browser feedback-and-harness samples across 24 WU04 game/viewport/run entries range 43.852–242.608 ms; navigation-and-harness 68.302–957.859 ms. Not measured input-to-paint or controlled cold/warm target-device benchmarks. No owner manual gameplay, visual acceptance, Narrator, physical tablet/pen, actual 200% zoom, full rendered contrast/focus/palette review, or controlled low-end input-to-paint/warm navigation/decode-memory measurements were supplied for WU04. Owner explicitly elected to continue the functional work-unit sequence and defer comprehensive gameplay/visual refinement until later; engineering-only closeout records those checks as deferred. Complete manual interaction/accessibility/device verification and educator review before learner-facing instructional release; no known functional or accessibility defect may be waived as cosmetic. Reopen WU04 if defects emerge. No WCAG, offline install, educational efficacy or pilot-readiness claim.

See `docs/work_units/CRX-POC-WU04/ACCEPTANCE_REPORT.md`.

## WU05 candidate (not accepted baseline)
Official owner preflight repeated 238 passes (55 unit,126 tools,19 fixtures,38 browser), all five new art decoded. Candidate fallback 69 unit bodies +112 tooling subset and three full-session browser smokes passed. Expected official candidate 69/127/26/52 =274. Full pinned candidate verification pending; WU04 remains accepted engineering baseline. See WU05 TEST_RESULTS.

## Revision 3 candidate
Owner confirmed revision 2 full Windows verification (274 passes including architecture fixtures). Revision 3 corrective scope and evidence supersede the candidate presentation details; see `docs/work_units/CRX-POC-WU05/REVISION_03.md`. Fresh pinned verification and owner manual acceptance pending. No acceptance or commit.

## WU05 revision 4 — engineering POC closeout
Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Actual clean WU05 acceptance baseline confirmed by WU06 planning manifest: `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`; owner local ancestry still required. WU06 planning only; implementation not authorized. Earlier candidate/pending statements are historical.

Official owner Windows run, 2026-12-08 (Vitest start 19:03:55 local; supplied console log):
- Revision 4 preview validated 63 revision 3 operations and 273 hashes; apply verified all 11 text corrections. Post-apply `git diff --check` produced no output.
- TypeScript typecheck passed; Vitest 5.1.2: 71/71, five files, 4.44 s. Tooling: 127/127, zero failed/cancelled/skipped/todo, 96.169 s. Actual dependency graph and 28 architecture fixtures passed.
- Vite 7.3.8: 101 modules, final verify build 1.38 s. Budget passed. 143 locked external packages inventoried; esbuild Windows notice inherited from matching wrapper. npm audit reported zero vulnerabilities.
- Chromium 156.0.8078.4: 58/58 (29 desktop, 29 emulated tablet), 1.7 min. R3 factory alignment/target pair, camera and resize, grouped Balance It inventory, and R4 overfill/exact check/recovery/narrow layout passed on both projects.
- Total 256 test executions plus 28 architecture fixtures = 284. Other gates and actual graph counted separately. Earlier fallback and pending pinned toolchain statements are historical; owner official run supersedes them.
- Shell 205,567 raw / 65,392 gzip bytes; JS 199,649 raw / 63,154 gzip. Lazy JS gzip bytes: home 1,340; math 1,191; Number Builder 11,066; Factory Build 13,739; Factory Break 13,419; Make Ten 12,545; Number Jump 12,304; Balance It 14,211; Number Explorer 12,559. Approved 22 WebPs total 2,940,688 bytes (359,312 headroom under 3,300,000); largest route art 841,750 bytes (math). All resource gates passed. No new external dependencies or artwork in revisions 3/4.
- WU02 benchmark medians per 10k: generation 51.044 ms; transitions 96.524 ms. Browser harness timing is not controlled device latency. No physical device or performance certification inferred.
See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.

## WU06 planning
No new runtime tests executed. Preserve WU05 accepted counts, actual graph and resource evidence. Fresh official baseline verify after planning commit, then WU06 acceptance matrix.

## WU06 refinement engineering candidate — 2026-12-09
Authorized integrated work began from `827e7f070b128b4541191323c731ffc1338d3315`. Prior owner verification applied integrated r01 with the local Uint8Array salt correction; owner reported full serial browser rerun and audit passing. Manual testing exposed learner context loss on refresh and chooser opening; the cumulative refinement candidate addresses these with tab-local non-credential hints, PIN-safe re-entry, separate navigation and activity launch controls. See `docs/work_units/CRX-POC-WU06/REFINEMENT_SPEC.md` and `REFINEMENT_REPORT.md`. New source, migration and tests remain pending pinned local verification and manual acceptance; live Google eligibility/integration remains blocked, no production data. Earlier planning-only statements are historical; no acceptance or commit of WU06. Future documentation reconciled without authorizing cloud/AI or new assets.

## WU06 r02 owner evidence and r03 candidate
Owner Windows r02 verification: typecheck passed, 76 unit and 128 tooling tests, actual graph + 28 fixtures, Vite build and resource budget, 143 package inventory; 62/64 initial E2E pass, both protected-refresh scenarios then passed after owner inserted unlock synchronization and used actual plus-button interaction. Thus all 64 scenarios passed across runs; not a single complete green run, audit not confirmed. Shell JS 206970 raw / 65651 gzip. r03 incorporates corrections and changes UI/tests; fresh full verification and manual acceptance pending.

## WU06 revision 3 independent audit and r04 candidate — 2026-12-10
R03 independent unchanged Windows verify passed 76 unit, 128 tools, 66 browser, 28 graph fixtures (298), plus actual graph, typecheck, build, budgets, licenses 143, audit zero. Shell 219175 raw / 69324 gzip, JS 208558 raw / 66029 gzip. Independent focus containment probe failed. R04 source checks only; 48 native tooling core tests, strict dependency-free TS subset, syntax checks; pinned npm restoration and Chromium navigation blocked in container. Expected 72 browser executions; no official r04 result yet. See R04_VERIFICATION.md; live A03 and manual gates open.

## WU06 r04 incremental exchange tooling
The original r04 application payload is retained. Native Linux Node 22.16.0 focused tooling run: 48 existing core + 18 new incremental tests = 66 passed. Expected full suite after adding 18 tests: 76 unit, 146 tooling, 72 browser, 28 architecture fixtures (322 counted executions); all pinned Windows gates still require execution. No new application dependencies. See secure incremental exchange governance and R04_VERIFICATION.md.

## WU06 r04 actual evidence and r05 expectation
Owner reports Windows r04 76 unit, 146 tooling, 28 graph fixtures and 72 browser executions across two runs (322 counted); full command stopped at 4 browser failures, corrected selector/cleanup focused rerun passed 4/4; audit not reported. Build/budgets/licensing passed; shell 69,747 gzip. R05 expected 76 unit, 146 tools, 28 graph fixtures, 86 browser executions (336 total); local pinned verification pending. Native focused core/incremental tooling 66/66 and strict dependency-free repository fixture subset passed in delivery environment. No final acceptance. See R04_VERIFICATION and R05_VERIFICATION.

## WU06 R06 engineering POC closeout — 2026-12-10

Owner-approved engineering scope only. See `docs/work_units/CRX-POC-WU06/ACCEPTANCE_REPORT.md` for final verification, owner attestations and open release checks. The acceptance commit is to be created locally; earlier candidate statements are historical. WU07 planning is next; no WU07 implementation authorized.

Owner reported successful final Windows `npm run verify` after correcting both ambiguous Number Explorer gate locators to exact accessible-name matching. 80 unit, 152 tooling, 30 architecture fixtures and 98 browser executions (360 total); typecheck, actual graph, build, budgets, auth isolation, license inventory and audit passed; zero audit vulnerabilities. Earlier failed run had 97/98 browser executions; audit not reached. Full final stdout not supplied; owner attestation and successful audit tail recorded in acceptance report.

## WU06 stabilization baseline — 2026-12-11
Owner supplied full Windows verify log, 80 unit / 157 tools / 30 architecture fixtures / 98 browser = 365, all other pipeline gates passed, audit zero reported vulnerabilities. Test-specific 15 s WU06 timeout; observed integrated test 7.701 s. Essential JS 212133 B raw/67554 B gzip; essential app 71087 B gzip; artwork 2940688 B; initial Firebase zero; additional lazy Firebase JS 29714 B gzip. Stabilization commit owner-reported 0cb0e55f2aa09945daee44c820f7bb781278f69c. New documentation-only closeout still requires local preview/verification/commit; no WU07 implementation pass. Existing release restrictions remain.
