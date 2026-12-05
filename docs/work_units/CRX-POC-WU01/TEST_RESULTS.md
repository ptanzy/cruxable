# WU01 test baseline — 2026-12-05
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

Closeout review (isolated Linux Node 22.16.0, npm 10.9.2, Git 2.47.3): `node --test tests/tools/*.test.mjs` **69 passed, 0 failed, 0 skipped** using the four supplied pure-JS ZIP packages (not fresh npm install). Path/secret scan and workspace-lock consistency passed for 289 source files. Full exporter round-trip evidence separately recorded in `CLOSEOUT_VERIFICATION.md`. Original sandbox 51 dependency-free tests and 8 direct route assertions were historical, not added to owner totals. Closeout adjusts only preview configuration and docs; owner post-closeout browser rerun passed 6/6 (10.6 s). Windows fresh exported scratch npm ci/full verify and wrapper checks passed; see CLOSEOUT_VERIFICATION.md. Standalone interactive preview confirmation remains unreported.

See `CLOSEOUT_VERIFICATION.md` for the additional isolated archive checks and `ACCEPTANCE_REPORT.md` for the 21 gate dispositions.
