# WU03 B candidate test evidence — 2026-12-07
Baseline owner accepted A `791573c8a82499b3d6e662501391ecb35943d938`. Owner Windows A results are baseline evidence, not B results. Sandbox Linux Node 22.16.0/npm 10.9.2, global TypeScript 5.8.3, system Chromium 144.0.7559.96. No project commit or push performed.

| Check | Actual candidate evidence |
|---|---|
| Context manifest | 124/124 source hashes verified |
| Artwork inputs | 13/13 exact SHA-256 and length; 1,975,188 bytes |
| Workspace closure / lock | project validator passed; only existing internal workspace dependency edge changed; no external lock entries changed |
| Pinned `npm ci --offline --no-audit --no-fund` | ENOTCACHED (yazl 3.3.1); pinned install unavailable |
| `npm run verify` | stopped at typecheck: missing node and vite/client type definitions; no official candidate gates claimed |
| Strict source-only TS check | passed for actual learning-foundations, session coordinator, route resolver using available TypeScript and source path aliases; not React/workspace typecheck |
| TS/TSX syntax | 23 source and test files parsed without diagnostics |
| Unit fallback | 40/40 actual test bodies (26 previous + route + 13 new) transpiled with available TS, Node test adapter for Vitest test/test.each and route toBe; no failures/skips; not official Vitest |
| Native tooling subset | 110/110 via node --test tests/tools/core.test.mjs tests/tools/bootstrap.test.mjs tests/tools/gates.test.mjs tests/tools/license-notices.test.mjs tests/tools/webp-policy.test.mjs; no failures/skips/cancellations; includes new budget fixture |
| Alternate WebP integration | 10/10 actual tests using bundled ZIP APIs and system Chromium with required sandbox; no failure/skip/cancel; not pinned dependencies |
| Isolated visual/interaction smoke | React 19.1.1 from installed Playwright trace viewer bundle, transpiled exact TS/TSX in temporary in-memory module harness, sandboxed Chromium, no project dependencies/source changes or bundled code delivered. Home/Math/Number Builder and completion visually inspected; keyboard, transfer, undo, hint/reset, five required checks, alternate, replay, 320px reflow, route unmount and no external requests passed. Real localhost navigation blocked by managed browser URL policy. Offline test harness embeds local assets for inspection only; no base64 in delivery/production. Not real production build, network loading, pinned E2E, physical touch, real zoom or screen reader. |
| New build-budget fixture | native test passes synthetic Vite inventory, rejects altered emitted hash, nonlazy entry and absent activity entry. Actual Vite output still pending. |

New expected official local counts: 40 Vitest; 125 infrastructure; actual graph + 15 fixtures; 22 Playwright executions (11 per desktop/tablet); no failed/cancelled/skipped tests. Production build, budgets, licenses, audit, true request traces and timings must run locally. Existing A and WU01/WU02 tooling and regression tests retained; WU01 math availability assertion updated for now-playable route. No dependency upgrades. Representative device timing/idle CPU, actual zoom, Narrator, physical tablet and visual owner acceptance remain pending. Educator review before instructional release. No full WCAG, school deployment or efficacy claim.

Known test-environment limits: offline npm cache lacks pinned packages; prior registry DNS failures documented; managed Chromium policy denies local URL navigation. Alternate React and ZIP libraries used only in sandbox verification, not copied into repository or delivery. Screenshots are provided externally, not included as forbidden binary reports. See delivery logs and owner instructions.

## Delivery revision 2 — owner-directed refinement (2026-12-07)
Prior B r01 Windows verification supplied by owner: 40 unit, 125 tooling, architecture graph + 15 fixtures, build and all resource budgets, 143 external packages, 21/22 browser tests (desktop native drag returned 0 = 0 instead of 5 = 5). Audit was not reached. This is historical candidate evidence, not r02 acceptance.

Actual r02 development results (Linux Node 22.16.0/npm 10.9.2, available TS 5.8.3; alternative React 19.1.1 and Chromium in isolated offline harness):
- npm ci --offline --no-audit --no-fund: ENOTCACHED for yazl 3.3.1. npm run verify stopped at missing node and vite/client types. Pinned full verify remains mandatory on Windows.
- Strict pure-source TS check passed for learning foundations, session and route resolver using temporary alias configuration.
- All 41 actual unit-test bodies passed in transpiled Node fallback (Vitest test/test.each and route toBe shim, original assertions). No skip/fail/cancel. This is not the pinned Vitest runner.
- Native infrastructure subset: node --test tests/tools/core.test.mjs tests/tools/bootstrap.test.mjs tests/tools/gates.test.mjs tests/tools/license-notices.test.mjs tests/tools/webp-policy.test.mjs: 110/110 passed; no fail/cancel/skip. No changes to exchange code. Archive and pinned integration tests not rerun in this subset.
- Actual integrated components via temporary offline browser harness (existing React from Playwright trace viewer, no substituted app logic), sandboxed Chromium. Mouse 1280x720, emulated touch 810x1080 and 1080x810: drag five into tray, drag back to supply, cancel drag, invalid destination, tap/click after drag, collapsed/open extra removal controls and no page errors passed. Earlier harness run revealed touch click suppression after invalid drop; pointer-up tap handling corrected and all three configurations passed on final run. This does not establish physical touch, pinned production E2E or representative hardware timing.
- Additional offline integrated browser smoke passed keyboard Enter/Space add and removal, unchanged tray height when controls expand, centered success panel and action row, five explicit successful challenges, optional alternative, replay and 320px reflow including expanded controls with reduced motion. No page errors.
- No new dependency or artwork; exact r01 image bytes and baseline tooling preserved. No new runtime dependency, persistent state or learning-data flow.

Expected local counts: 41 unit, 125 tooling, 15 architecture fixtures plus actual graph, 22 browser executions. Full official verify including audit and revised drag test; manual visual, physical tablet, Narrator, actual zoom, contrast and low-end timing checks remain pending. Educator review before instructional release. No WU03 acceptance/commit.

## Actual owner r02 verification (supersedes pending local automated gates)
Owner Windows full `npm run verify` for B delivery r02 on 2026-12-07 (11:37:40 local Vitest start): typecheck passed; Vitest 5.1.2 41/41 (3 files, 2.41 s); tooling 125/125 (65.143 s, zero failures/cancellations/skips); actual architecture graph and 15 fixtures passed; Vite 7.3.8 build (61 modules, 1.11 s); resource budgets passed; 143 locked external packages inventoried; Chromium 156.0.8078.4 E2E 22/22 (39.6 s; desktop and emulated tablet 11 each); npm audit reported zero vulnerabilities. Total 188 test executions plus 15 architecture fixtures = 203 passes; actual graph and other gates are separate. No additional external dependency. B r01 desktop drag failure resolved by the r02 pinned E2E run.

Production measurements: shell 203,698 raw / 64,794 gzip bytes, JS 197,780 raw / 62,558 gzip; lazy Number Builder JS 9,619 gzip; approved artwork 1,975,188 bytes; route art home 583,450, math 513,744, activity boy 705,444, girl 749,732 bytes. Browser harness P50/P95 desktop 191.547/469.123 ms, tablet 182.474/294.375 ms; concurrent automation overhead, not controlled device latency. Generation and transition benchmark medians per 10k 38.938 and 70.663 ms. No hardware or WCAG certification inferred. Owner reviewed revised game and judged it good enough for POC, with further polish deferred. Historical sandbox limitations remain part of evidence, not current official test failures.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.
