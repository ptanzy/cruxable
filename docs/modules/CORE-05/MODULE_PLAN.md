# CORE-05 — Profiles, Persistence and Offline Sync
Status: applicable WU06 slice is an unaccepted candidate. See [Project State](../../../PROJECT_STATE.md). Applicability: All products. Initial planning slots: 5; estimated delivery packages 4–7 (not time estimates, not full grade coverage).

## Purpose and scope
Local alias profiles, atomic records, offline after install, explicit data loss risks. Cloud adapter later, never infer authenticated identity from alias.

## Dependencies and consumers
Upstream capabilities: CORE-01. These are planning prerequisites, not a requirement to finish entire modules first. Downstream atlas dependencies: CORE-08, LEARN-02, BRAIN-01, PROG-01, EDU-01, EDU-02, INST-01. Inspect the existing public contracts and actual consumers for each selected slice. Cross-cutting quality, privacy and performance policies apply to every module. For early vertical slices use minimal available upstream contracts; do not block foundation on deferred cloud features.

## Architecture and future compatibility
Keep domain/config independent of age-band shell and runtime rendering, use the smallest applicable shared contract, load optional dependencies/assets only on demand. Review future capability matrix for this module’s specific scope; preserve extensibility without implementing deferred grades/features. Study the references before selecting libraries. For integration, confirm current evidence/reward/authoring/storage responsibilities where relevant; no arbitrary teacher code or direct grade/wallet mutations. Do not interpret a roadmap as permission to implement.

## Module acceptance objectives
Reload/profile isolation, migrations, installed offline flow, safe restore; connected retries and conflicts before pilot. Focused tests and full affected integration on owner machine; document educational review, privacy, accessibility, license and device results where applicable.

## Inputs and next step
Canonical product background: `docs/master/product_v3.1/09_Software_Architecture.md`. Read `WORK_UNIT_ROADMAP.md`, `IMPLEMENTATION_REFERENCES.md`, `CONTEXT_MANIFEST.json`, `MODULE_STATE.md`. At activation, research and refine current milestone slice, source selectors, dependency closure and detailed acceptance criteria. Keep unneeded future work as estimates.

## Retained cross-product direction (December 2026)
Review `docs/master/FUTURE_LEARNER_IDENTITY_AND_ACCESS.md`, `docs/master/FUTURE_CLOUD_CONTINUITY.md` at planning. Preserve applicable compatibility; no new module slot or implementation approval. WU06 current identity/persistence refinements are separate from future cloud and AI initiatives.
