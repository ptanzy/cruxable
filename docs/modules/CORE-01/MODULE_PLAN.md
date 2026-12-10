# CORE-01 — Platform Foundation and Shared UI
Status: planned; no implementation. Applicability: All products. Initial planning slots: 4; estimated delivery packages 3–6 (not time estimates, not full grade coverage).

## Purpose and scope
Bootstrap only useful packages, design tokens and reusable UI. Future separate shells, no empty apps. Packaging and tests early.

## Dependencies and consumers
Upstream capabilities: None (foundation). These are planning prerequisites, not a requirement to finish entire modules first. Downstream atlas dependencies: CORE-03, CORE-04, CORE-05, CORE-08, CORE-09. Read applicable public contracts and actual source; no source paths yet exist. Cross-cutting quality, privacy and performance policies apply to every module. For early vertical slices use minimal available upstream contracts; do not block foundation on deferred cloud features.

## Architecture and future compatibility
Keep domain/config independent of age-band shell and runtime rendering, use the smallest applicable shared contract, load optional dependencies/assets only on demand. Review future capability matrix for this module’s specific scope; preserve extensibility without implementing deferred grades/features. Study the references before selecting libraries. For integration, confirm current evidence/reward/authoring/storage responsibilities where relevant; no arbitrary teacher code or direct grade/wallet mutations. Do not interpret a roadmap as permission to implement.

## Module acceptance objectives
Build/test/typecheck, safe archive round trip, accessible shell, no heavy optional imports. Focused tests and full affected integration on owner machine; document educational review, privacy, accessibility, license and device results where applicable.

## Inputs and next step
Canonical product background: `docs/master/product_v3.1/09_Software_Architecture.md`. Read `WORK_UNIT_ROADMAP.md`, `IMPLEMENTATION_REFERENCES.md`, `CONTEXT_MANIFEST.json`, `MODULE_STATE.md`. At activation, research and refine current milestone slice, source selectors, dependency closure and detailed acceptance criteria. Keep unneeded future work as estimates.

## Retained cross-product direction (December 2026)
Review `docs/master/FUTURE_VISUAL_AND_BRAND_DIRECTION.md`, `docs/master/FUTURE_LEARNER_IDENTITY_AND_ACCESS.md` at planning. Preserve applicable compatibility; no new module slot or implementation approval. WU06 current identity/persistence refinements are separate from future cloud and AI initiatives.
