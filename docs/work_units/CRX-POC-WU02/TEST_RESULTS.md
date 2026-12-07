# WU02 revision 1 — verification record
Status: **owner official gates passed; accepted foundation scope, commit pending**. 2026-12-05/06. Source baseline e04e0f9a2e1a9c8e262262a9af2fd61a742901a9; clean focused archive, 191/191 SHA-256 verified. Owner confirmed accepted WU01 commit/ancestry, baseline verify, standalone preview, notice approval and synthetic-only authorization. Owner educator review deferral is not a release pass.

## Environment
Sandbox Linux x86_64, Intel Xeon Platinum 8573C, 5 visible CPUs; Node 22.16.0, npm 10.9.2, Git 2.47.3, globally available TypeScript 5.8.3 (not pinned 5.9.3). Pinned npm packages not installed. `npm ci --fetch-retries=0 --fetch-timeout=4000` under 12-second termination limit could not restore; npm debug log shows registry.npmjs.org EAI_AGAIN (including TS/Vite). No dependency version substituted in repository, no lock regeneration. Actual browser not available with pinned app stack.

## Actual executed fallback checks
| Check | Result |
|---|---|
| Source archive manifest | 191/191 exact hashes; no unexpected paths; clean baseline reported by exporter; Git ancestry confirmed by owner, not reconstructed here. |
| `validateWorkspaceInputs` from actual `tools/context/export.mjs` | Pass for root, Elementary, UI and new internal workspace package manifests/lock; every prior lock record unchanged. |
| Global strict source compilation | Pass: all new foundation source transitively compiled with strict, noUncheckedIndexedAccess, exactOptionalPropertyTypes, isolatedModules, verbatimModuleSyntax, ES2022/ESNext/Bundler. No React, Vite or pinned tool declarations installed, so not full root typecheck. |
| Temporary compiled Node assertion runner | 26/26 passed, 0 failed/skipped: 18 WU02 cases + 8 unchanged WU01 route cases. Original assertions executed using temporary Vitest import adapter mapping `test`, `test.each`, `expect(...).toBe` to Node test/assert. No shim in repo or delivery; not a Vitest execution. |
| `node --test tests/tools/*.test.mjs` | 64 runnable cases passed, zero skipped, one file-load failure for `archive.test.mjs` (missing `yazl`); baseline 69 actual test cases, five archive cases not run. No WU01 tests changed. |
| Independent TS AST/static import review | Pass: 15 TS/TSX files, 40 local edges, no cycles, no eager foundation imports in shell, no forbidden foundation globals. External references only existing React/react-dom/client/Vite. Syntax review of new e2e/config files; not dependency-cruiser or full browser typecheck. |
| ZIP transport | Exact replacement/report inventory, canonical original and replacement SHA-256, CRC and actual `validateDelivery` from extracted payload; true local archive reader and Git-baseline apply remain owner gates. |

Core command (repository root, sandbox-only global compiler):
```sh
tsc --noEmit --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --isolatedModules --verbatimModuleSyntax --target ES2022 --module ESNext --moduleResolution Bundler --skipLibCheck --typeRoots /tmp/emptytypes packages/learning-foundations/src/adapter/index.ts
```
Fallback command (temporary `/tmp/wu02-vitest.d.ts` and Node adapter in `/tmp/wu02-compile/node_modules/vitest`, not delivered):
```sh
tsc --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --target ES2022 --module commonjs --moduleResolution node --esModuleInterop --skipLibCheck --typeRoots /opt/nvm/versions/node/v22.16.0/lib/node_modules/ts-node/node_modules/@types --rootDir /tmp/crx --outDir /tmp/wu02-compile /tmp/wu02-vitest.d.ts tests/unit/wu02.test.ts tests/unit/routes.test.ts
node --test --test-concurrency=1 /tmp/wu02-compile/tests/unit/routes.test.js /tmp/wu02-compile/tests/unit/wu02.test.js
```
Coverage: 7,059 valid count triples; six exchange recipes/inverse checks across every triple; 847 fixed-target/denomination combinations with independent enumeration; 256 seeds × seven sets, boundary seeds and identity; 1,000 × 24 reproducible action sequences; history eviction, metadata/invalid/prototype/accessor/limits, registry/lifecycle/nonmath and zero target. Goldens use independent BigInt calculation, not the generator as oracle. No dependency-backed test result claimed.

## Historical official commands attempted in sandbox (repository root)
| Command | Exit/evidence | Status |
|---|---|---|
| `npm run typecheck` | 2, missing `node` and `vite/client` type declarations | Blocked |
| `npm run test:unit` | 127, vitest not found | Blocked |
| `npm run test:tools` equivalent `node --test tests/tools/*.test.mjs` | 1: 64 cases passed, archive test file could not load | Partial |
| `npm run test:architecture` | 1, missing dependency-cruiser package.json | Blocked |
| `npm run build` | 127, vite not found | Blocked |
| `npm run check:budget` | 1, missing built manifest | Blocked |
| `npm run check:licenses` | 1, 143 external locked records inventoried but required installed dependencies absent | Blocked |
| `npm run test:e2e` | 1, pinned Playwright absent; global CLI does not support `test` | Blocked |
| `npm run check:audit` | 1, EAI_AGAIN registry audit endpoint | Blocked |
| `npm run check:audit -- --offline` | 0 reported by npm without registry; insufficient to establish vulnerability status | Not a pass |
| `npm run verify` | 2, stops at missing type declarations | Blocked |

Planned official suite: 26 Vitest cases; 69 preserved Node infrastructure cases; actual expanded graph plus 14 fixtures (6 existing, 8 new); 12 Chromium tests (6 existing, 6 new). Counts are expected, not executed. Local owner subsequently provided actual results below. No skip or assertion weakening. Build budget/delta and manifest pending; production app/UI source unchanged, WU01 reference 200,840 raw/63,468 gzip bytes. No physical device, full accessibility, learner efficacy or installed offline certification.

## Microbenchmark (executed fallback test)
Warmup 1,000 each, five rounds of 10,000 deterministic generations and 10,000 alternating valid/invalid transitions from empty snapshot. Core only, not validation/render/input-to-paint; same fixture, no I/O. Latest run:
| Workload | Repetitions ms | Median ms | Maximum ms |
|---|---|---:|---:|
| Generation | 38.596, 32.308, 36.608, 33.892, 33.277 | 33.892 | 38.596 |
| Transitions | 69.140, 79.013, 72.243, 75.061, 65.934 | 72.243 | 79.013 |
Below proposed investigation threshold on this sandbox; not target-device claim. Repeat via `npm run test:unit -- tests/unit/wu02.test.ts`; no flaky time assertion. Actual p95 input-to-visible and low-end Chromebook/tablet timing remain future gates; production build delta recorded below.

## Official owner Windows verification — 2026-12-06
Source: owner supplied PowerShell transcript of `npm run verify`, `git diff --check`, and `git status --short`; run started 00:41:06 local. All chained gates completed. Earlier fallback results preserved above, not counted twice.

| Gate | Observed result |
|---|---|
| Typecheck | Passed |
| Vitest 5.1.2 | 2 files, 26 passed (8 route + 18 WU02), 2.30 s |
| Node tools | 69 passed, 0 failed/cancelled/skipped/todo, 46.155 s |
| Architecture | Actual graph + 14 fixtures passed |
| Vite 7.3.8 | 33 modules, built in 909 ms |
| Budget | 200,840 raw / 63,468 gzip; JS 196,526 / 61,818; CSS 3,910 / 1,368; HTML 404 / 282; zero delta vs WU01 |
| Licensing | 143 locked external packages inventoried; matching esbuild 0.28.2 wrapper supplies Windows notice |
| Playwright | Chromium 156.0.8078.4, 12 passed in 38.5 s; 6 desktop, 6 tablet |
| Audit | 0 vulnerabilities reported |
| Git | diff --check no output; status paths consistent with candidate delivery; exact bytes checked by closeout preview |

121 counted test/fixture passes (26+69+14+12), graph and other gates separate. Current Node/npm/Git versions were not printed; prior WU01 toolchain remains historical, not asserted for this run.

| Workload | Repetitions ms | Median ms | Max ms |
|---|---|---|---|
| 10k generations | 42.962, 40.596, 38.787, 39.663, 38.935 | 39.663 | 42.962 |
| 10k transitions | 72.911, 71.386, 70.732, 69.551, 68.747 | 70.732 | 72.911 |

Owner viewed the completed synthetic fixture (target 10, total 10, ten ones) and, after the Narrator and actual 200% browser-zoom instructions, reported that everything appeared to be working. Record this as owner-reported manual smoke, not independently observed or item-by-item evidence. Narrator version, exact announcements, individual reduced-motion/offline-in-memory checks and physical device results were not supplied. No full WCAG or instructional-release claim.
No target hardware measurement or full release certification.

## Subsequent Git reconciliation (WU03 preflight, 2026-12-07)
The owner supplied Git history confirming WU02 acceptance commit `9fda5e0961fbef6807acc07e0033707ebe507221` and current WU03 planning HEAD `17d4dad92d8d03808b7ee662cd75b5c852cc4a6c`, clean status and ancestry exit 0. Any earlier “commit pending” statements above describe the historical closeout state, not current status. No historical test results, scope or instructional-release limitations are changed. Do not reapply WU02.
