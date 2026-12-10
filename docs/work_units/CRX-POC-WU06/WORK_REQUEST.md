# CRX-POC-WU06 — consolidated developer work request, revision 1
**Revision 6 authorization:** strategic documentation reconciliation and a separately authorized Google authentication implementation for adult development. [Project State](../../../PROJECT_STATE.md) records current implementation and acceptance. See the [strategic reconciliation](R06_STRATEGIC_RECONCILIATION.md) and [Google authentication evidence](R06_GOOGLE_AUTHENTICATION.md). The original request below retains its applicable WU06 engineering gates.

## Required work after explicit implementation authorization
| Workstream | Deliverable | Module mapping |
|---|---|---|
| A — Identity and access | lazy provider-neutral adult Firebase Auth adapter, synthetic test provider, professional adult management, local provisioning/chooser, stable managed/self profiles, guest, PIN recovery | CORE-05 R01; CORE-08 R01/partial R02; CORE-01 applicable |
| B — Durable local records | native IndexedDB, narrow typed ports, versioned schema, migrations, transactional scoping, resume, validated backup/restore/delete | CORE-05 R01–02 partial |
| C — Game evidence | all seven existing activity adapters, typed attempt/assistance/evidence, unique challenge/session completions, preserve gameplay | CORE-03 R03; LEARN-02 R01; ACAD-01 existing scope integration |
| D — System health | local-only bounded sanitized diagnostics, operation timing, adult/development report, failure isolation | CORE-09 R03 partial; CORE-08 R01 |
| E — Verification and delivery | automated gates, regression, manual scripts, measured budgets, dependency evidence, state updates, secure delivery and handoff | CORE-09 R01/R03 applicable |

Treat these as internal checkpoints within one WU, not separate released products. At focused preflight choose exact package boundaries and source path scope, test strategy, approved pinned dependency and guard changes. Implement in dependency order: contracts/ports and synthetic tests, persistence/profile lifecycle, activity integration, adult auth wiring, diagnostics, integrated verification. Test each checkpoint; if infeasible or conflicting with provider policy, identify narrow blocker and keep all other safe design work; do not call incomplete scope accepted. No arbitrary extra services, tracking, new assets, cloud database, cloud sync, rewards, dashboards for adaptive learning, school authorization, real learner data, installed offline service worker, media, Arcade, new subjects or adult edition. Future plans in master addenda only. No change to existing seven game educational rules except explicitly approved defect fixes with evidence.

## Developer obligations
- Verify focused archive exact clean Git HEAD and hashes, actual source/lock/config, dynamic imports, toolchain, existing tests and baseline. Compare WU05 acceptance report and current source. Resolve existing graph/asset/test constraints without broad exceptions. Run official baseline `npm run verify` before changing source; record environment limits and obtain local owner verification if unavailable.
- Build-versus-reuse review: browser IndexedDB vs Dexie, native crypto vs new package, Firebase modular Auth vs other providers, native diagnostics vs SDK; default simplest solution meeting requirements. Review current SDK license/transitive tree and size; no paid services or lock churn unrelated to selected SDK. No unapproved new dependency, credentials or config secrets in ZIP.
- Deliver actual source only after authorization. Include tests/fixtures (synthetic), documented contracts/version and migration fixtures, exact scope + hashes, old/new dependency and asset closure, implementation report, test output with command/status, acceptance matrix, known risks and local manual test instructions. Report actual failures/skips; never claim passed based on mocks or sandbox substitutes. No auto commit/push/deploy.
- Owner locally previews, applies, runs pinned `npm run verify`, verifies real Google flow if permitted and all seven game save/resume/guest/PIN/backup paths, reviews accessibility/security/resource evidence, explicitly accepts engineering scope and commits. Record actual SHA then. Any release deferral must be named; do not waive known functional/security/accessibility defects. WU07 follows only after WU06 acceptance.

## Approval and non-goals
Owner approved the design decisions and future master documentation updates in the WU06 final consolidation request. That authorizes planning docs only, not source development or accepting new dependency resolution. Live provider eligibility, exact configuration, origin architecture, source preflight and measured monitoring overhead remain unresolved gates. Do not reopen approved product decisions unless implementation evidence demonstrates a genuine conflict.

## Manual-review refinement — cumulative revision 2
Owner requested completion of WU06 and documentation updates following observed refresh/chooser logout and activity card feedback. See REFINEMENT_SPEC.md for the narrower implemented candidate and open items, DESIGN_DISCUSSION_ADDENDUM.md for retained product directions, and WU03_RETROSPECTIVE.md for the preliminary reconciliation. Do not treat future cloud, AI, economies, media, licensing or additional artwork as authorized current implementation. Original acceptance requirements retained; unresolved Firebase provider gate explicitly remains open.

## Owner-approved revision 3 refinement
Implement the hybrid modal identity presentation and locked-navigation fix, retaining all original requirements. See `REFINEMENT_R03.md`; full first-use wizard and actual provider gates remain open.

## Owner-authorized revision 4
Implement only the hardening and UX scope in REFINEMENT_R04.md; preserve r03. See R04_AUDIT_RESOLUTION.md and R04_VERIFICATION.md. No real provider enablement until the separate eligibility/origin/handoff checkpoint. No commit or acceptance.
