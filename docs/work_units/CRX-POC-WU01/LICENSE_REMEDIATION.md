# WU01 license remediation — candidate, owner verification pending

2026-12-05. Owner Windows Node 24.19.0 reported 151 locked external packages, with missing notices for @esbuild/win32-x64 and stackback. This is an addendum to the dependency register, test baseline and G11 acceptance evidence, not owner acceptance. No existing documentation or lockfile is overwritten by this patch.

## Decisions

- esbuild platform binaries are distributed separately from the wrapper. The npm metadata declares MIT; the upstream source has an MIT license. The checker now takes notice text from the actual installed, same-version esbuild wrapper ONLY for its declared exact optional platform dependency resolving to that binary in npm's lockfile; both entries must be development-only and MIT. It records provenance in dependency-inventory.json and copies the original text into THIRD_PARTY_NOTICES.txt. Missing/unmatched evidence still fails. Uninstalled optional platforms remain inventoried; actual platform installs must still be checked before redistribution. No generic exemption, invented copyright text, or alteration of node_modules.
- stackback 0.0.2 declares MIT but lacks upstream license text. Vitest issue #11257 describes this gap; the archived repository cannot easily remedy it. Upstream PR #11316 merged 2026-09-24, replacing the old why-is-node-running dependency and updating its reporter import. Vitest v5.1.2 source pins why-is-node-running 3.2.1, which no longer carries stackback. Change the direct Vitest pin from 4.1.12 to 5.1.2 via npm, regenerating the authentic lockfile. Tagged metadata supports Node 24, Vite 7 and @types/node 22; existing simple unit test/config source needs no known migration. Actual install, all tests and audit still pending. Do not force dependency overrides or accept missing stackback notices. If still present, inspect npm ls stackback --all and investigate other dependency paths.
- Development tooling only; no frontend implementation changes. The remaining license gate and original allowlist are preserved. This patch does not certify full license compliance, including notices for bundled components. Review actual inventory and notices.

Sources:
- https://www.npmjs.com/package/@esbuild/win32-x64
- https://github.com/evanw/esbuild/blob/main/LICENSE.md
- https://github.com/evanw/esbuild/blob/v0.28.2/npm/esbuild/package.json
- https://www.npmjs.com/package/stackback
- https://github.com/defunctzombie/node-stackback
- https://github.com/vitest-dev/vitest/issues/11257
- https://github.com/vitest-dev/vitest/pull/11316
- https://github.com/vitest-dev/vitest/blob/v5.1.2/packages/vitest/package.json

## Verification

Node 22.16.0 Linux: 13 new synthetic license regression fixtures plus 3 existing gate fixtures passed (16/16). Real package install, lockfile, audit, full verify, Windows checks and owner acceptance are pending. After local success, update the dependency register's Vitest version and record the exact new lockfile, inventory, audit and test results. This patch has no Git baseline manifest because the user's current uncommitted tree and lockfile are unavailable; apply manually after comparing changes. No commit or push performed.

## Local verification closeout — 2026-12-05
Owner full verify passes license gate, 143 locked packages inventoried, esbuild 0.28.2 wrapper supplies notice, stackback absent from authentic lock. Dependency-cruiser 17.4.3 resolves subsequent picomatch audit findings; audit zero vulnerabilities. Actual inventory and notices preserved under `docs/state/dependency-evidence/`; owner review pending. Earlier pending statements above are historical. No final license certification or owner acceptance implied.
