# PROG-01 — provisional roadmap
8 planning slots; estimated 7–10 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | WU08 private XP and completion rules | eligible events, caps, replay and evidence independence | Accepted WU06 completion contracts; scheduled after WU10 |
| R02 | Coins and atomic ledger | storage transactions, idempotency and balance tests; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | Achievements and milestones | event rules, skill evidence, config; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R04 | WU09 small cosmetic shop and inventory | compact catalog, atomic purchase, ownership and privacy | WU08 ledger and achievements |
| R05 | Layered character customization | asset anchors, owned selections, UI; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R06 | Static dioramas and companions | slots, asset packs, no background simulation; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R07 | Missions and goals | activity configs, reward policy, savings; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R08 | Age themes and integration | private profile state, accessibility, device benchmarks; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: Exactly-once reward per eligible event, nonnegative balance, atomic purchase, reload, owned items only, no grade effects or peer exposure.

## Future expansion mapping — 2026-12-15

Review the [future economy authority](../../master/FUTURE_ARCADE_AND_ECONOMY.md#owner-direction--2026-12-15) and [Educational Expansion Master Specification](../../master/EDUCATIONAL_EXPANSION_MASTER_SPECIFICATION.md), §9, before designing future two-currency transactions. R02/R04 provide prospective ledger and purchase seams, R06 personal-world presentation and R07/R08 goals/integration; these are mapping references, not changes to WU08/WU09 POC scope or slot count. Keep Crux Coins and Crux Gold separate from mastery and XP. No fees, rewards, exchange, Arcade rules or Crux World catalog approved; separately review fairness, replay, recovery and atomicity before integration.
