# PROG-01 — Personal Adventures and Virtual Economy
Status: planned; no implementation. Applicability: All products, optional. Initial planning slots: 8; estimated delivery packages 7–10 (not time estimates, not full grade coverage).

## Purpose and scope

## Limited POC scope

WU08 plans durable XP, private achievements/progression and earned currency. WU09 plans basic avatar customization and a small, private cosmetic shop and inventory. Offline retries preserve idempotent awards and atomic purchases. Safeguards and future expansion are described in the [Arcade and economy direction](../../master/FUTURE_ARCADE_AND_ECONOMY.md). See the [milestone plan](../../milestones/POC/MILESTONE_PLAN.md) for order.

Private, noncomparative growth; earned-only coins; no paid items, public peer views, loss on inactivity, leaderboard/trading or 3D world simulation. Static 2D assets and simple state.

## Dependencies and consumers
Upstream capabilities: CORE-03, CORE-05. These are planning prerequisites, not a requirement to finish entire modules first. Downstream atlas dependencies: No hard prerequisites registered; consumers may be added.. Read applicable public contracts and actual source; no source paths yet exist. Cross-cutting quality, privacy and performance policies apply to every module. For early vertical slices use minimal available upstream contracts; do not block foundation on deferred cloud features.

## Architecture and future compatibility
Keep domain/config independent of age-band shell and runtime rendering, use the smallest applicable shared contract, load optional dependencies/assets only on demand. Review future capability matrix for this module’s specific scope; preserve extensibility without implementing deferred grades/features. Study the references before selecting libraries. For integration, confirm current evidence/reward/authoring/storage responsibilities where relevant; no arbitrary teacher code or direct grade/wallet mutations. Do not interpret a roadmap as permission to implement.

## Module acceptance objectives
Exactly-once reward per eligible event, nonnegative balance, atomic purchase, reload, owned items only, no grade effects or peer exposure. Focused tests and full affected integration on owner machine; document educational review, privacy, accessibility, license and device results where applicable.

## Inputs and next step
Canonical product background: `docs/master/product_v3.1/07_Personal_Adventures_and_Virtual_Economy.md`. Read `WORK_UNIT_ROADMAP.md`, `IMPLEMENTATION_REFERENCES.md`, `CONTEXT_MANIFEST.json`, `MODULE_STATE.md`. At activation, research and refine current milestone slice, source selectors, dependency closure and detailed acceptance criteria. Keep unneeded future work as estimates.

## Retained cross-product direction (December 2026)
Review `docs/master/FUTURE_CLOUD_CONTINUITY.md`, `docs/master/FUTURE_VISUAL_AND_BRAND_DIRECTION.md` at planning. Preserve applicable compatibility; no new module slot or implementation approval. WU06 current identity/persistence refinements are separate from future cloud and AI initiatives.

## Future economy direction — 2026-12-15

The [future economy authority](../../master/FUTURE_ARCADE_AND_ECONOMY.md#owner-direction--2026-12-15) establishes academic Learn/Explore/Play → Crux Coins → Brain Gymnasium play → Crux Gold → Crux World purchases. The [Educational Expansion Master Specification](../../master/EDUCATIONAL_EXPANSION_MASTER_SPECIFICATION.md), §9, defines the expansion context; the economy authority governs conflicting historical future assignments. Potential extra challenge gold, fees, rates, session/resume policy, Arcade currency rules and purchase inventory are open. No changes to current WU08/WU09 scope, contracts, guest persistence or private earned-only safeguards; no academic gating, direct exchange or real-money purchases. Integration requires a separately authorized work request.
