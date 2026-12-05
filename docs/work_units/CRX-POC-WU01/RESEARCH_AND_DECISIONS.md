# WU01 preliminary research and proposed decisions
2026-12-05 | planning only; no dependencies approved or installed. Exact release, commit/tag, peer dependencies, license text, notices, vulnerabilities and measured cost must be recorded against actual lockfile in implementation. No benchmark or copied code claimed.

| Candidate / decision | Rationale and tradeoff | Evidence / next check |
|---|---|---|
| Node 24 LTS + npm workspaces (proposed) | Long support runway, familiar Windows commands, no extra package-manager setup. Node 22 maintenance alternative only if patched and compatible. pnpm has efficient dependency storage/strictness; defer unless scale warrants switching. | https://nodejs.org/en/about/previous-releases ; https://github.com/nodejs/Release ; https://docs.npmjs.com/misc/workspaces/ ; https://docs.npmjs.com/cli/commands/npm-ci/ |
| React + strict TypeScript + Vite | Matches target architecture and official React TS template; no server-side runtime needed. React/Vite generally MIT, TS Apache-2.0; verify exact versions/licenses. Vite guide requires Node 20.19+ or 22.12+ (check selected release). | https://vite.dev/guide/ ; https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts ; https://github.com/facebook/react ; https://github.com/microsoft/TypeScript |
| Native CSS/DOM/SVG, simple hash navigation | Minimal runtime, accessible native controls, no router or UI framework overhead at one route; route abstraction can evolve. CSS tokens separate from grade skin. | Inspect template and test actual keyboard/touch. Consider router only when route complexity justifies it. |
| Vitest + Playwright Chromium | Vite-integrated unit tests and real browser smoke separate; current Vitest main guide lists Node >=22.12 and Vite >=6.4. Vitest MIT, Playwright Apache-2.0 per upstream files. Browser binaries dev-only. | https://main.vitest.dev/guide/ ; https://github.com/vitest-dev/vitest/blob/main/packages/vitest/LICENSE.md ; https://github.com/microsoft/playwright/blob/main/package.json |
| dependency-cruiser | Reuse graph analysis rather than write incomplete parser; MIT per upstream metadata. Dev-only; validate TS aliases, cycle/private rules and negative fixture coverage. | https://github.com/sverweij/dependency-cruiser/blob/main/doc/rules-reference.md ; https://github.com/sverweij/dependency-cruiser/blob/main/package.json |
| Node fs/crypto/child_process + yauzl/yazl candidate | Native hash/Git orchestration plus mature archive libraries; no hand-written ZIP parser, Python prerequisite or external unzip command. yauzl lazyEntries, validateEntrySizes and strictFileNames useful but not complete protection; independently validate path/limits/hashes. yazl metadata MIT; verify yauzl license and stable releases. Evaluate Windows Explorer compatibility with fixture. | https://github.com/thejoshwolfe/yauzl/blob/master/README.md ; https://github.com/thejoshwolfe/yazl/blob/master/package.json ; https://github.com/thejoshwolfe/yazl/issues |
| Kolibri architectural reference only | Offline education platform with plugin layout, different stack. Useful as later reference, not dependency or source to copy. | https://github.com/learningequality/kolibri/blob/develop/AGENTS.md ; https://github.com/learningequality/kolibri |
| Turbo prune / Dexie / Zod / Workbox | Deferred: workspace closure unnecessary at initial size; storage/config/offline require actual contracts later. Avoid future dependency bloat. | https://turborepo.dev/docs/reference/prune ; source candidate library and module references in planning pack |

## ADR proposals (finalize after implementation evidence)
ADR-001 workspace/toolchain; ADR-002 shell/shared UI and dependency boundaries; ADR-003 context and delivery formats, Git canonical hashes and rollback; ADR-004 quality gates and shell performance measurement. These are proposed filenames/decisions, not already accepted ADRs. Final records include exact alternatives, license implications, owner review and reversibility. Use existing ADR template.

## Future fit matrix (design review only)
| Capability | WU01 disposition |
|---|---|
| Three grade bands and remediation | Extension: app-specific shell/skin, shared code independent of app; no grade-1 assumptions in shared UI |
| Literacy, recreational puzzles, narrative, simulations, programming, Discovery | Extension: no math-only lifecycle or renderer implemented; no mandatory universal engine; sandbox later |
| Exams and Teacher Builder | Extension: future validated declarative config and assessment policy; no executable teacher content |
| Learning evidence and private progression | Extension: no shell-written grades/wallets; independent contracts in later WUs |
| Offline/sync | Extension: no mandatory runtime requests now; service worker, IDs, migrations and conflict behavior later |
| Institutions and business/access | Extension: no identity/entitlement coupling or pricing in shell; separate cloud control plane later |
| Localization and accessibility | Partial direct support: local strings, semantic tokens, flexible layout, keyboard/touch; translation and alternate media later |

No irreversible architectural conflict identified from planning alone. Future-fit proof requires actual subsequent slices, not empty packages.
