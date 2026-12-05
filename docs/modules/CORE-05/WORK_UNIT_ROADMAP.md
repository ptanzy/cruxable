# CORE-05 — provisional roadmap
5 planning slots; estimated 4–7 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | Local profiles and storage | scoped storage port, schema, synthetic records; related current specs, fixtures and tests | Accepted foundation / applicable upstream capability |
| R02 | Durable events and migrations | activity/evidence/ledger consumers, migration fixtures; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | Offline cache and recovery | service worker, pack manifests, update tests; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R04 | Connected sync design and conflict resolution | auth boundary, idempotent IDs, storage history, affected consumers; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R05 | Connected sync validation | tenant authorization, retry and conflict fixtures; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: Reload/profile isolation, migrations, installed offline flow, safe restore; connected retries and conflicts before pilot.
