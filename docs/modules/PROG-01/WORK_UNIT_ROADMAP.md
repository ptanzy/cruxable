# PROG-01 — provisional roadmap
8 planning slots; estimated 7–10 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | XP and completion rules | event contracts, replay fixtures; related current specs, fixtures and tests | Accepted foundation / applicable upstream capability |
| R02 | Coins and atomic ledger | storage transactions, idempotency and balance tests; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | Achievements and milestones | event rules, skill evidence, config; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R04 | Shop and inventory | catalog validation, atomic purchase, ownership; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R05 | Layered character customization | asset anchors, owned selections, UI; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R06 | Static dioramas and companions | slots, asset packs, no background simulation; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R07 | Missions and goals | activity configs, reward policy, savings; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R08 | Age themes and integration | private profile state, accessibility, device benchmarks; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: Exactly-once reward per eligible event, nonnegative balance, atomic purchase, reload, owned items only, no grade effects or peer exposure.
