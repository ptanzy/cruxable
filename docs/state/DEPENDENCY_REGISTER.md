# WU01 dependency register — locked and verified candidate
Authentic npm lockfile v3, SHA-256 `1291297bb32ac86f72c3cc615110d6f0356aea3c21d53c7a2293b907ed7ac09b`. Owner `npm run check:licenses` and `npm run check:audit` passed on 2026-12-05. Exact lock and archive inventory versions cross-checked: 143 external records (93 installed, 50 platform-optional not installed), 133 MIT, 5 Apache-2.0, 3 ISC, 1 BlueOak-1.0.0, 1 BSD-3-Clause. No stackback. picomatch locked at 4.0.4 and 4.0.7; dependency-cruiser 17.4.3. Inventory and actual notice evidence copied unchanged from the owner's `.exchange` output to `docs/state/dependency-evidence/`; owner review/approval still required. Installed optional platforms must be rechecked on their own platform. No legal certification or blanket approval. Generated exchange files remain disposable; evidence copies are reviewable records.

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

Reference toolchain Node 24.23.0 LTS / npm 11.21.3; actual owner Node v24.19.0 / npm 11.21.3 / Git 2.19.1.windows.1. Local successful verify establishes tested compatibility on that Windows installation, not all supported versions. Historical registry failure resolved locally. Vitest upgraded to eliminate missing stackback notice; same-version official dev-only esbuild 0.28.2 wrapper supplies binary notice with provenance. dependency-cruiser upgraded to remediate GHSA-3v7f-55p6-f55p and GHSA-c2c7-rcm5-vvqj; audit reports zero vulnerabilities at verification time. Fresh scratch npm ci and verify passed; npm warned esbuild 0.28.2 postinstall not covered by allowScripts. No blanket approval or configuration change proposed; record for future install-policy review. Keep lock exact and revisit on advisory, maintenance, license or measured performance changes.

Sources: https://nodejs.org/en/blog/release/v24.23.0 ; https://github.com/vitejs/vite/releases ; https://github.com/vitejs/vite/security/advisories ; https://github.com/vitest-dev/vitest/releases ; https://github.com/vitest-dev/vitest/security/advisories ; https://github.com/react/react/releases ; https://github.com/microsoft/playwright/releases ; https://github.com/thejoshwolfe/yauzl ; https://github.com/thejoshwolfe/yazl/blob/master/package.json ; https://www.npmjs.com/package/dependency-cruiser . Reconsider after measured build, actual dependency graph, licensing/advisory review or maintenance change. No external assets copied. Measured initial essential bundle: 63,468 bytes gzip (whole shell, not individual library attribution).
