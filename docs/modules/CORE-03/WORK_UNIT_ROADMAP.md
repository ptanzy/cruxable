# CORE-03 — provisional roadmap
4 planning slots; estimated 3–6 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | Activity registration and lifecycle | shell, registry, config, domain/event contract; related current specs, fixtures and tests | Accepted foundation / applicable upstream capability |
| R02 | Accessible manipulative controls | UI primitives, pointer and keyboard actions, math examples; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | Evidence and completion boundaries | event schema, local profile, learning/progression contracts; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R04 | Specialized activity extension validation | puzzle, narrative and robot slice interfaces; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: Independent activity tests, alternative interaction methods, no direct wallet/grade writes; later nonmath slice proves extension.
