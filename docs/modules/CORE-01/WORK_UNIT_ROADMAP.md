# CORE-01 — provisional roadmap
4 planning slots; estimated 3–6 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | Workspace and quality-gate bootstrap | toolchain, build scripts, test config, root guidance; related current specs, fixtures and tests | Accepted foundation / applicable upstream capability |
| R02 | ZIP export/apply utilities | Git metadata, path/hash manifests, synthetic fixture repos; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | Elementary shell and design tokens | routing, UI primitives, accessible navigation, asset handling; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R04 | Shared UI and future shell extension | component registry, age skins, keyboard/touch tests; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: Build/test/typecheck, safe archive round trip, accessible shell, no heavy optional imports.
