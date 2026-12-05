# CORE-08 — provisional roadmap
4 planning slots; estimated 3–6 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | Threat model and data minimization | data inventory, profile scope, auth contracts; related current specs, fixtures and tests | Accepted foundation / applicable upstream capability |
| R02 | Identity/role/tenant services | school roster, entitlements, storage adapters; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | Authorization and audit | role matrix, API tests, deletion/retention; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R04 | Connected pilot security review | all affected endpoints, deployment and legal evidence; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: No cross-tenant access; reviewed retention, incident/recovery and legal gates before real school data.
