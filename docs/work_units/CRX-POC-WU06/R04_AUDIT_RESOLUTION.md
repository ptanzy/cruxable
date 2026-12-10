# Revision 4 — independent audit finding resolution matrix
The preserved Codex audit is INDEPENDENT_AUDIT_2026-12-10.md. It did not receive the full 35-section prompt; omitted areas remain unreviewed. R03 verification is independent owner-environment evidence, not R04 execution evidence. Status below is implementation/evidence classification, not formal acceptance.

| ID | Decision and action | Evidence / verification | Status and limitations |
|---|---|---|---|
| F01 | Retain native dialog; explicit sequential focus wrapping | Modal.tsx; new r04 keyboard test both directions; TS syntax only | Implemented candidate, pinned Chromium and AT pending |
| F02 | Retain mandatory eligible live adult provider, separate final checkpoint | Original A03; no provider dependency/config introduced | OPEN; not deferred or passed; eligibility/origin/handoff/smoke pending |
| F03 | Compound relationship key, migration, generation fence; single relationship policy | repository.ts, v1 and v2 fixtures; strict TS subset passed | Implemented candidate; native IndexedDB execution pending; multi-guardian authorization not implemented |
| F04 | 128 acknowledgements per learner, atomic tail, legacy deterministic compaction | repository.ts; hardening fixture tests recent retry, stale replay and cross-session bound | Implemented candidate; browser execution, target-device measurements pending; indefinite exact acknowledgement not promised |
| F05 | Guest-first new visitor; returning-device chooser; explicit single unprotected learner preference; optional setup invitation and atomic setup | App/HomeHub/ProfilePanel/continuity/repository; new repository and E2E cases | Implemented candidate; browser and owner manual review pending; missing hint falls back to manual |
| F06 | Remove duplicate chooser exits, retain close/guest/manage | ProfilePanel.tsx | Implemented candidate; owner visual review pending |
| F07 | One old-PIN verification plus new derivation; no work-factor change | repository.ts, ProfilePanel.tsx; hardening fixture | Implemented candidate; browser and physical KDF timing pending |
| F08 | Explicit synthetic same-origin boundary, no new external service; separate release/provider gate | SECURITY_PRIVACY_RESOURCES; unchanged dependencies | OPEN release and live-provider design; not production security certification |
| F09 | Current-status capsule, row-specific historical/current evidence, retained audit and master changes | PROJECT_STATE, ARCHITECTURE, WORK_REQUEST, ACCEPTANCE_MATRIX, state/master docs and this matrix | Documentation reconciled for candidate; final runtime/manual evidence not yet available |
| F10 | Keep current modal; future complex adult workflows may move to dedicated workspace | FUTURE_VISUAL_AND_BRAND_DIRECTION, r04 specification | Retained design, future reassessment; no current redesign |

Additional issues: stale relationship generation could otherwise reauthorize old grants after deletion/recreation; save fence could otherwise suppress cross-tab invalidation until a failed save was manually discarded. Implemented defenses with targeted regression fixtures, not yet runtime verified. No confirmed issue is marked closed pending actual supporting evidence.
