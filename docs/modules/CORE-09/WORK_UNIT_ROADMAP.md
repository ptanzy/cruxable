# CORE-09 — provisional roadmap
4 planning slots; estimated 3–6 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | Accessibility patterns and tests | design system, activity controls, screen-reader/keyboard fixtures; related current specs, fixtures and tests | Accepted foundation / applicable upstream capability |
| R02 | Localization and media | content schemas, strings, layout, optional audio; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | Performance budgets and instrumentation | build chunks, asset manifest, representative devices; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R04 | Release and low-cost operations | offline tests, deployment config, cost model, support/backup; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: Measured device results and accessibility review, chunk budgets, documented exceptions, no unreviewed runtime services.
