# Dependency register — WU01 accepted; WU02 internal workspace delta
## WU06 R06 adult development delta

Pinned `@firebase/app@0.16.8` and `@firebase/auth@1.13.12` from the official Firebase JavaScript SDK under Apache-2.0. These modular packages add the App/Auth dependency closure for the lazy Account Center. The umbrella `firebase` npm package would install unrelated services. A hand-written OAuth exchange or an additional identity server would introduce avoidable authorization and maintenance scope. Keep both Firebase packages out of the initial learner load and the synthetic build. See [the R06 report](../work_units/CRX-POC-WU06/R06_GOOGLE_AUTHENTICATION.md) for actual closure, license and measured build results.

## Historical WU01 inventory
Authentic npm lockfile v3, SHA-256 `1291297bb32ac86f72c3cc615110d6f0356aea3c21d53c7a2293b907ed7ac09b`. Owner `npm run check:licenses` and `npm run check:audit` passed on 2026-12-05. Exact lock and archive inventory versions cross-checked: 143 external records (93 installed, 50 platform-optional not installed), 133 MIT, 5 Apache-2.0, 3 ISC, 1 BlueOak-1.0.0, 1 BSD-3-Clause. No stackback. picomatch locked at 4.0.4 and 4.0.7; dependency-cruiser 17.4.3. Inventory and actual notice evidence copied unchanged from the owner's `.exchange` output to `docs/state/dependency-evidence/`; owner reviewed and approved before WU02. Installed optional platforms must be rechecked on their own platform. No legal certification or blanket approval. Generated exchange files remain disposable; evidence copies are reviewable records.

| Dependency | Locked direct | License | Scope / rationale |
|---|---|---|---|
| React and React DOM | 19.2.7 | MIT | runtime; small shell with native controls; no server components |
| TypeScript | 5.9.3 | Apache-2.0 | dev only, strict static checking |
| Vite | 7.3.8 | MIT | dev/build; patched 7 line, no plugin suite |
| Vitest | 5.1.2 | MIT | dev only, isolated route tests |
| @playwright/test | 1.64.1 | Apache-2.0 | dev only, Chromium desktop and tablet emulation |
| dependency-cruiser | 17.4.3 | MIT | dev only, TS-aware import graph |
| yauzl | 3.4.0 | MIT | dev only, lazy bounded ZIP reader |
| yazl | 3.3.1 | MIT | dev only, ZIP writer |
| @types/node | 22.15.3 | MIT | dev only, minimum supported Node APIs |
| @types/react and @types/react-dom | 19.2.3 | MIT | dev only, React typing |

Reference toolchain Node 24.23.0 LTS / npm 11.21.3; actual owner Node v24.19.0 / npm 11.21.3 / Git 2.19.1.windows.1. Local successful verify establishes tested compatibility on that Windows installation, not all supported versions. Historical registry failure resolved locally. Vitest upgraded to eliminate missing stackback notice; same-version official dev-only esbuild 0.28.2 wrapper supplies binary notice with provenance. dependency-cruiser upgraded to remediate GHSA-3v7f-55p6-f55p and GHSA-c2c7-rcm5-vvqj; audit reports zero vulnerabilities at verification time. Fresh scratch npm ci and verify passed; npm warned esbuild 0.28.2 postinstall not covered by allowScripts. No blanket approval or configuration change proposed; record for future install-policy review. Keep external lock records exact and revisit on advisory, maintenance, license or measured performance changes.

Sources: https://nodejs.org/en/blog/release/v24.23.0 ; https://github.com/vitejs/vite/releases ; https://github.com/vitejs/vite/security/advisories ; https://github.com/vitest-dev/vitest/releases ; https://github.com/vitest-dev/vitest/security/advisories ; https://github.com/react/react/releases ; https://github.com/microsoft/playwright/releases ; https://github.com/thejoshwolfe/yauzl ; https://github.com/thejoshwolfe/yazl/blob/master/package.json ; https://www.npmjs.com/package/dependency-cruiser . Reconsider after measured build, actual dependency graph, licensing/advisory review or maintenance change. No external assets copied. Measured initial essential bundle: 63,468 bytes gzip (whole shell, not individual library attribution).

## WU02 accepted foundation dependency delta
New private workspace `@cruxable/learning-foundations@0.0.1` (original Cruxable code, no external dependency). Only workspace package and symlink records added to lock v3; every prior record byte-equivalent as JSON values, all 143 external records unchanged. New lock SHA-256 `372b7682f682b3d1026f1747d0ecacb163f89c9876dd6dcfd7d439fcedbaf6f2`. Actual `validateWorkspaceInputs` passed. No new asset/library or third-party obligations; WU01 retained owner-approved inventory/notices unchanged. Historical sandbox license/audit blocked by registry DNS; owner Windows full verify on 2026-12-06 inventoried 143 locked external packages (Windows esbuild notice from matching wrapper) and online npm audit reported zero vulnerabilities. No newly introduced external package or legal certification. Do not regenerate external lock resolutions.

## WU03 A accepted dependency impact
No package or lockfile changes (same SHA-256 `372b7682f682b3d1026f1747d0ecacb163f89c9876dd6dcfd7d439fcedbaf6f2`). Reuses already approved dev-only @playwright/test 1.64.1 and its installed Chromium for full pixel decode. No new runtime dependency, browser distribution or package approval. Local license/audit and installed browser tests passed; no fresh pinned sandbox inventory claimed.

## WU03 B r02 accepted dependency impact
Elementary declares already-existing `@cruxable/learning-foundations` 0.0.1 workspace link; matching single lock record edge. No external lock changes or new notices, no added package. Pinned local full verification including licensing/audit passed; no new external dependencies.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

## WU04 candidate dependency impact
No new external dependencies or lockfile changes. Existing workspace gains five public subpaths; package dependency declarations unchanged. Lockfile SHA-256 remains `54a15c889618ea57b427880b15426baa0e63f5f2e753df2a99c70deb055673f8`. Owner preflight inventoried 143 external packages and reported zero vulnerabilities before implementation; rerun licensing and audit for candidate. Offline restore unavailable in development sandbox. Offline fallback test tooling is not delivered or a runtime dependency.

Owner Windows candidate licensing/audit completed: 143 locked external packages inventoried, esbuild Windows notice from wrapper, zero vulnerabilities reported. External lockfile remains unchanged; no new dependency approval required. Historical sandbox limitations do not supersede local results.

## WU05 candidate
No new external dependency, no lock resolution change. Existing learning-foundations workspace adds six public subpaths; prior exports preserved. 143 locked external records at official preflight. Candidate installed licensing and audit pending.

## WU05 revision 4 — engineering POC closeout
Official r04 licensing inventory: 143 external packages; audit zero reported vulnerabilities; no added dependency or lock resolution. See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.
