# Project state — WU06 Revision 6 engineering acceptance

**B3 R08 is accepted for engineering.** [B3 R08 engineering acceptance](docs/work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md) records the owner disposition and evidence. Earlier revision records describe their status at the time. The R06 provenance architecture and R07 reasoning corrections remain in force. Qualification and release gates remain open.

| Current declaration | Status | Evidence |
|---|---|---|
| WU01–WU05 baseline | accepted | WU05 acceptance recorded at `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. |
| WU06 | accepted | Engineering POC scope only; owner closeout and evidence in [acceptance report](docs/work_units/CRX-POC-WU06/ACCEPTANCE_REPORT.md). Acceptance commit pending. |
| WU06 R06 Google authentication | verified | The unified localhost Account Center uses lazy Firebase Auth and the original learner database. [Google authentication implementation evidence](docs/work_units/CRX-POC-WU06/R06_GOOGLE_AUTHENTICATION.md) and [Account Center refinement evidence](docs/work_units/CRX-POC-WU06/R06_ACCOUNT_CENTER_REFINEMENT.md). |
| WU06 R06 strategic reconciliation | documented | [Implementation and verification report](docs/work_units/CRX-POC-WU06/R06_STRATEGIC_RECONCILIATION.md). |
| WU06 A03 live verification | verified | Owner-reported live development walkthrough and same-account reauthentication; see [acceptance report](docs/work_units/CRX-POC-WU06/ACCEPTANCE_REPORT.md). Production eligibility remains separate. |
| WU07–WU11 | planned | [POC milestone plan](docs/milestones/POC/MILESTONE_PLAN.md) owns sequence and dependencies. |

WU06 engineering POC accepted by the owner, with full integrated verification and live A03 recorded in the acceptance report. Spoken assistive-technology and release-device evidence remain open unless specifically recorded there. No instructional, pilot or production authorization. Dated candidate notes below are historical.
2026-12-05/06: WU01 formally accepted and committed by the owner. Owner confirmed Git ancestry, standalone preview at 5175, baseline verification and existing third-party notices. Historical WU01 reports are preserved. The focused WU02 revision 1 source archive records clean Git HEAD `e04e0f9a2e1a9c8e262262a9af2fd61a742901a9` (planning commit, not asserted to be the WU01 acceptance SHA). Owner-provided Git log on 2026-12-07 confirms WU01 acceptance commit `1f394f9` and WU02 acceptance commit `9fda5e0961fbef6807acc07e0033707ebe507221`.

## Current milestone
First-grade local math POC. WU02 revision 1 accepted for engineering foundations on 2026-12-06 by owner direction to close out after successful local verification; owner commit confirmed in the subsequent Git log. Synthetic-only fixtures, technical cap 120, initial range 0–20. WU03 B introduces an engineering-only playable Number Builder; no student records, accounts, persistence, rewards or backend. Hundred-unit tokens remain deferred, not removed. Number Builder and final visual identity remain outside WU02.

## Evidence
- All 191 focused payload hashes verified; approved source baseline remains `e04e0f9a2e1a9c8e262262a9af2fd61a742901a9`. The owner confirmed actual WU02 acceptance commit `9fda5e0961fbef6807acc07e0033707ebe507221` (distinct from the original planning baseline).
- Accepted WU02 scope: ACAD-01 R01, CORE-04 initial R01–02 synthetic subset, LEARN-01 initial R01 skills, CORE-03 R01 and initial R02 test-only interaction. CORE-09 applicable quality checks advanced; remaining module slots planned.
- Owner Windows `npm run verify` on 2026-12-06 (00:41 local start) passed all official gates: typecheck; 26 Vitest cases; 69 infrastructure cases (zero failed/skipped); actual dependency graph + 14 fixtures; Vite build/budget; 143 external dependency records; 12 Chromium desktop/tablet executions; audit zero vulnerabilities. `git diff --check` produced no output.
- Production shell unchanged: 200,840 raw / 63,468 gzip bytes, zero growth from WU01. No new external dependencies.
- Owner viewed the completed synthetic fixture (target 10, total 10, ten ones) and, after the Narrator and actual 200% browser-zoom instructions, reported that everything appeared to be working. Record this as owner-reported manual smoke, not independently observed or item-by-item evidence. Narrator version, exact announcements, individual reduced-motion/offline-in-memory checks and physical device results were not supplied. No full WCAG or instructional-release claim.
- Historical sandbox limitations preserved in TEST_RESULTS; official Windows results supersede pending local gate status.

## Next gate
WU03 revision 1 planning specification and selected artwork approved and committed at `17d4dad92d8d03808b7ee662cd75b5c852cc4a6c`; owner confirmed clean HEAD, WU02 ancestry exit 0 and all local baseline gates. Checkpoint A (secure static WebP tooling) accepted and committed at `791573c8a82499b3d6e662501391ecb35943d938`; local full verify and 13-artwork decode passed. B explicitly authorized against refreshed 124-file focused context; Number Builder, Elementary skin, hubs and exact art now implementation candidate. Historical candidate gate; superseded by r02 closeout below. See CHECKPOINT_A_ACCEPTANCE and CHECKPOINT_B_IMPLEMENTATION. Educator review deferred before learner-facing instructional release; low-end hardware, broader AT and installed-offline verification remain future gates.

WU03 B r01 was applied and owner verification found one failing desktop drag scenario (21/22 browser tests passed; audit not reached). Owner approved B r02 simplification and drag-first refinement, including LET’S GET INTO IT! and future focused game names. r02 supersedes r01 candidate against the same accepted A baseline. Historical r02 delivery status, superseded below.

## WU03 r02 closeout — 2026-12-07
Owner Windows full `npm run verify` for B delivery r02 on 2026-12-07 (11:37:40 local Vitest start): typecheck passed; Vitest 5.1.2 41/41 (3 files, 2.41 s); tooling 125/125 (65.143 s, zero failures/cancellations/skips); actual architecture graph and 15 fixtures passed; Vite 7.3.8 build (61 modules, 1.11 s); resource budgets passed; 143 locked external packages inventoried; Chromium 156.0.8078.4 E2E 22/22 (39.6 s; desktop and emulated tablet 11 each); npm audit reported zero vulnerabilities. Total 188 test executions plus 15 architecture fixtures = 203 passes; actual graph and other gates are separate. No additional external dependency. B r01 desktop drag failure resolved by the r02 pinned E2E run.

Production measurements: shell 203,698 raw / 64,794 gzip bytes, JS 197,780 raw / 62,558 gzip; lazy Number Builder JS 9,619 gzip; approved artwork 1,975,188 bytes; route art home 583,450, math 513,744, activity boy 705,444, girl 749,732 bytes. Browser harness P50/P95 desktop 191.547/469.123 ms, tablet 182.474/294.375 ms; concurrent automation overhead, not controlled device latency. Generation and transition benchmark medians per 10k 38.938 and 70.663 ms. No hardware or WCAG certification inferred. Owner reviewed revised game and judged it good enough for POC, with further polish deferred. Historical sandbox limitations remain part of evidence, not current official test failures.

Engineering POC owner acceptance recorded in the WU03 acceptance report. Owner confirmed WU03 acceptance commit `e1ed856a7e522e6f94cc0739eb7bc0f1627fd2f3`. WU04 planning now consolidates The Factory: Build It Up, The Factory: Break It Down and Make Ten; no implementation authorized. See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

## WU04 planning
Owner approved feasibility, VD01–11 and r01 artwork including machine-only crops. Revision 1 consolidated specification prepared for owner approval; actual planning commit pending. See `docs/work_units/CRX-POC-WU04/WORK_REQUEST.md`. No new gameplay or assets admitted.

## WU04 revision 2 implementation candidate — 2026-12-07
Owner committed planning at `3c961c2452ef799b3ae28359e7b261b329fa0e26`, confirmed WU03 ancestry and clean status, exported 217 focused files, ran official baseline verify (41 unit, 125 tooling, 15 graph fixtures, 22 browser executions; all passed; 143 external packages, audit zero), and validated all four exact candidate artwork files through pinned sandboxed Chromium. Owner explicitly authorized full WU04 implementation. This candidate introduces three lazy activities, separate number-group and ten-frame models, trusted deterministic adapters, shared WU04 presentation, four exact approved assets and revised narrow graph and resource gates. No change to Number Builder files or Quantity v1; no external dependency resolution change. Candidate verification limitations and results in WU04 TEST_RESULTS and ACCEPTANCE_MATRIX. Apply/verify/manual review on owner PC remain mandatory. Historical candidate gate, superseded by the accepted closeout and actual commit below.

## WU04 engineering POC closeout — 2026-12-07
Owner-directed engineering POC closeout (2026-12-07); official local verification passed. Manual gameplay, additional artwork/visual refinement and manual accessibility/device checks are explicitly deferred, not passed. Educational and release gates remain open. WU04 engineering POC accepted and committed at `3ce85bc05e644e66c4907320bc2307f88c1e1934`; WU05 revision 1 consolidated planning prepared, no gameplay implementation authorized.

Owner Windows `npm run verify` after secure preview/apply of revision 2, 2026-12-07 (Vitest start 18:37:18 local): typecheck passed; Vitest 5.1.2 55/55 (4 files, 3.63 s); tooling 126/126 (74.566 s, zero fail/cancel/skip/todo); actual dependency graph + 19 fixtures passed; Vite 7.3.8 (80 modules, 1.39 s); budget passed; 143 locked external packages inventoried; Chromium 156.0.8078.4 E2E 38/38 (19 desktop, 19 emulated tablet, 1.1 min); npm audit zero reported vulnerabilities. 219 test executions plus 19 architecture fixtures = 238; graph/typecheck/build/budget/license/audit are separate gates. No dependency reinstall recorded or needed. The approved four exact WebPs passed pinned sandbox decoding before implementation and normal applicator admission succeeded. `git diff --check` had no output before verification.

Production shell 204,537 raw / 65,052 gzip bytes (JS 198,619 raw / 62,815 gzip). WU03 shell 203,698 raw / 64,794 gzip; delta +839 raw / +258 gzip. Transitive lazy JS gzip: home 1,338; math 1,002; Number Builder 10,415; Factory Build 12,278; Factory Break 12,542; Make Ten 11,280 bytes. Artwork 17 files / 2,390,238 bytes (209,762 headroom under 2,600,000). Route artwork bytes: home 583,450; math 664,812; Number Builder boy 705,444 / girl 749,732; both Factory boy 677,904 / girl 733,798; Make Ten boy 413,922 / girl 469,816. All measured route and shell budgets passed.

No owner manual gameplay, visual acceptance, Narrator, physical tablet/pen, actual 200% zoom, full rendered contrast/focus/palette review, or controlled low-end input-to-paint/warm navigation/decode-memory measurements were supplied for WU04. Owner explicitly elected to continue the functional work-unit sequence and defer comprehensive gameplay/visual refinement until later; engineering-only closeout records those checks as deferred. Complete manual interaction/accessibility/device verification and educator review before learner-facing instructional release; no known functional or accessibility defect may be waived as cosmetic. Reopen WU04 if defects emerge. No WCAG, offline install, educational efficacy or pilot-readiness claim.

Next: WU05 planning — Number Jump, Balance It, Number Explorer; four of seven POC games implemented. See `docs/work_units/CRX-POC-WU04/ACCEPTANCE_REPORT.md`.

## WU05 current planning
WU04 engineering POC accepted and committed at `3ce85bc05e644e66c4907320bc2307f88c1e1934`; WU05 revision 1 consolidated planning prepared, no gameplay implementation authorized. Owner approved eleven design decisions with Balance It workshop reuse and all five corrected illustrations. Planning export 176/176 hashes verified. See `docs/work_units/CRX-POC-WU05/WORK_REQUEST.md`. No source or art admitted; pinned decoder and full focused preflight pending. Four of seven games implemented; historical manual/release deferrals remain.

## WU05 revision 2 candidate — 2026-12-08
Owner approved committed planning baseline `aa6673188ba7f0b757f22d36ce40a435731fb40f`, verified clean WU04 ancestry, 248 focused hashes, official 238 baseline gates and five approved WebP pinned decodes, then explicitly authorized implementation. Seven-game collection implemented as candidate; prior four games remain accepted. Official candidate verify and owner acceptance pending. See WU05 IMPLEMENTATION_REPORT, TEST_RESULTS and ACCEPTANCE_MATRIX; earlier planning-only statements are historical.

## Revision 3 candidate
Owner confirmed revision 2 full Windows verification (274 passes including architecture fixtures). Revision 3 corrective scope and evidence supersede the candidate presentation details; see `docs/work_units/CRX-POC-WU05/REVISION_03.md`. Fresh pinned verification and owner manual acceptance pending. No acceptance or commit.

## Revision 4 candidate
Make Ten-only correction: preserve the ten-frame plus a five-cell extra row; permit totals up to 15 and accept exactly ten only on explicit check. No other gameplay changes authorized. See WU05 TEST_RESULTS and ACCEPTANCE_MATRIX for evidence. Official verification and owner review pending; not accepted.

## WU05 revision 4 — engineering POC closeout
Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Actual clean WU05 acceptance baseline confirmed by WU06 planning manifest: `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`; owner local ancestry still required. WU06 planning only; implementation not authorized. Earlier candidate/pending statements are historical.

Manual approval is owner-reported overall gameplay/visual review, not itemized accessibility certification. Actual Narrator/assistive technology, physical tablet/pen, actual 200% zoom, comprehensive rendered contrast/focus review, controlled low-end input-to-paint, warm/cold navigation and memory, installed offline verification and educator review remain open before learner-facing release. No known functional or accessibility failure may be waived. No WCAG, educational efficacy, full module or pilot readiness claim.

See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.

## WU06 planning consolidation — 2026-12-09
Owner-approved design direction; revision 1 planning delivery only, actual planning commit pending. Origin accepted WU05 `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. See `docs/work_units/CRX-POC-WU06/WORK_REQUEST.md`, `TECHNICAL_SPEC.md`, `ACCEPTANCE_MATRIX.md`, `SECURITY_PRIVACY_RESOURCES.md`, `FIREBASE_SETUP.md`, `RECONCILIATION.md` and `FOCUSED_CONTEXT.md`. All seven activities remain accepted engineering POC; WU06 proposes local profiles, guest/self-managed mode, adult-only Firebase Auth in eligible test context, local PIN recovery, IndexedDB, typed evidence/completion, backup/restore and bounded diagnostics. No source, art, cloud learner data, analytics, reward or media implementation authorized. Google eligibility and adult origin/handoff, SDK/license/size, focused source and official baseline verification remain pending. Existing release limitations preserved.

## WU06 refinement engineering candidate — 2026-12-09
Authorized integrated work began from `827e7f070b128b4541191323c731ffc1338d3315`. Prior owner verification applied integrated r01 with the local Uint8Array salt correction; owner reported full serial browser rerun and audit passing. Manual testing exposed learner context loss on refresh and chooser opening; the cumulative refinement candidate addresses these with tab-local non-credential hints, PIN-safe re-entry, separate navigation and activity launch controls. See `docs/work_units/CRX-POC-WU06/REFINEMENT_SPEC.md` and `REFINEMENT_REPORT.md`. New source, migration and tests remain pending pinned local verification and manual acceptance; live Google eligibility/integration remains blocked, no production data. Earlier planning-only statements are historical; no acceptance or commit of WU06. Future documentation reconciled without authorizing cloud/AI or new assets.

## WU06 revision 3 modal refinement candidate
Owner approved modal-based identity UI after r02 manual screenshots. Cumulative r03 supersedes r02 implementation candidate, preserving its documentation and corrected tests. See `docs/work_units/CRX-POC-WU06/REFINEMENT_R03.md`. Actual local r03 verification, manual acceptance, eligible live provider and closeout remain pending. No acceptance or commit.

## WU06 revision 4 — current status and incremental exchange
Independent r03 official verification passed; focus containment and other audit findings remain acceptance blockers. R04 implementation candidate incorporates the audit corrections; the owner additionally approved secure incremental revision exchange to retain the verified r03 tree without a stash. The r04 incremental kit adds tooling and governance documentation only to the earlier r04 application payload. Exact checkpoint verification, migration, full Windows verify, manual review and live adult authentication remain open. WU06 is not accepted or committed.

## WU06 R06 engineering POC closeout — 2026-12-10

Owner-approved engineering scope only. See `docs/work_units/CRX-POC-WU06/ACCEPTANCE_REPORT.md` for final verification, owner attestations and open release checks. The acceptance commit is to be created locally; earlier candidate statements are historical. WU07 planning is next; no WU07 implementation authorized.

## WU06 baseline stabilization and WU07 planning refresh — 2026-12-11

Owner supplied complete local `npm run verify` output: 80 unit, 157 tooling, 30 architecture fixtures, 98 browser tests (365 total), actual dependency graph, typecheck, production build, budgets, authentication isolation, license inventory and audit (zero reported vulnerabilities) passed. WU06 seven-adapter test passed in 7.701 s with test-specific 15 s timeout; original assertion and global timeout preserved. Exact Google sign-in PNG context exception and five new security regressions passed. Documentation mutation fixtures corrected, scanner false-positive test fixture corrected without relaxing scanner policy. Owner committed ten intended files at `0cb0e55f2aa09945daee44c820f7bb781278f69c`. This is a reported local baseline, not independently verified Git ancestry; untracked research files were reported after commit and must be relocated before governed implementation export. Existing release restrictions remain. The [WU07 planning overview](docs/work_units/CRX-POC-WU07/PLANNING_OVERVIEW.md) describes the approved staged design; WU07–WU11 status remains planned. No Intelligence implementation authorized.

## WU07 design approval and planning closeout — 2026-12-11
Owner approved all nine Scope and Architecture R02 decisions, including explicit supersession, separate private Go repository, public local reporting, synthetic-only private execution, existing-index-first and preserved future boundaries. See [approval record](docs/work_units/CRX-POC-WU07/OWNER_DESIGN_APPROVAL.md) and [WU07A work request](docs/work_units/CRX-POC-WU07A/WORK_REQUEST.md). WU07–WU11 remain planned. The design is approved, not implemented, accepted or released. Documentation closeout prepared against reported stabilization commit `0cb0e55f2aa09945daee44c820f7bb781278f69c`; local apply/commit, exact clean implementation baseline, private bootstrap, reviewer readiness and separate A implementation authorization remain gates.


## WU07A R06 synthetic technical closeout - 2026-12-12

Owner-approved synthetic engineering checkpoint: public R06 paired with protected R03. See [technical closeout](docs/work_units/CRX-POC-WU07A/TECHNICAL_CLOSEOUT.md) for owner-reported local checks, exact independent evidence, performance deferral and remaining qualification. A06-03 remains failed/open against the unchanged 150 ms target. Earlier WU07A candidate HOLD statements are historical with respect to this technical checkpoint only. Full WU07 and release qualification remain open. WU07B feasibility/planning is next; implementation requires separate authorization. Approved future UI terminology: Learning Compass and Learning Map; internal Intelligence naming unchanged. Foundational Intelligence UI/UX reviews after WU07B and WU07C, broader polish after integrated POC.

## WU07B B0/B1 technical candidate — pending independent verification
Owner authorized lab foundation; context receipts match the reported accepted A baseline. See [B1 scope](docs/work_units/CRX-POC-WU07B/WORK_REQUEST.md) and [acceptance matrix](docs/work_units/CRX-POC-WU07B/ACCEPTANCE_MATRIX.md). Candidate docs and public reference test only; protected lab separately delivered. Python lab controls passed in development; exact pinned Go and browser verification pending. A06-03 unchanged. No B2–B4/C, real learner access, migration, UI redesign, release or acceptance authorization.


## WU07B B1 technical closeout - 2026-12-13

Public R01 and protected R02 accepted for technical
development only. Independent verification passed all
41 laboratory controls and 11 implemented A lanes.

Owner local acceptance passed 108 semantic predicates.
The initial local run passed 10 of 11 lanes. A-READER
encountered an internal deadline during development-server
module loading. A controlled preload diagnostic passed
both browser projects. The test-only fixture correction
was retained and the focused A-READER lane passed.

All 11 implemented lanes passed across the initial run
and focused rerun. Production deadlines, reasoning,
authorization and persistence remain unchanged.

19 future B/C lanes remain unimplemented. Qualified
educational review, independent holdout validation,
production cold-start qualification and A06-03 remain
open. No learner release is authorized.

B1 technical development is complete. B2-B4 require
separate authorization.


## WU07B B2 — authorized candidate, 2026-12-13

B1 accepted commits: public `bb31379dd4c0c9b43896560621ace77f4c495bad`, protected `5ab5307da237ae384455fd2104a82085b961746f`. B2 owner approved the single intended assessment storage migration and educational vertical slice. Candidate R01: one additive v5 ledger in explicitly isolated operator development environment, versioned equality experiences, durable first responses, scoped backups/recovery/deletion, minimal shared adult workspace, B2 public technical lanes. Ordinary learner DB remains v4 until qualification and separate release authorization. No adaptive gameplay, no protected diagnostic logic, no comprehensive UI work. See `docs/work_units/CRX-POC-WU07B/WORK_REQUEST.md` and acceptance matrix. Native independent review and owner acceptance pending; B3-B4, qualified education/accessibility and holdout, deferred A performance and release gates remain open.


## WU07B B2 technical closeout - 2026-12-13

Public R02 and protected R01 accepted for technical
development only.

Independent verification passed 106 public unit tests,
158 tooling tests and 118 browser executions.
All 47 laboratory controls and 11 WU07A lanes retain
successful verification.

The R01 authorization defect was corrected in R02.
Independent security regression verification passed.

Owner local acceptance passed all three B2 technical
lanes: B2-CONTRACT, B2-LEDGER and B2-WORKSPACE.
Exit code: 0.

The owner explicitly deferred manual UI acceptance.
Existing B2 interfaces are retained as development
testing harnesses, not approved product interfaces.

Further Intelligence UI/UX development and intermediate
UI reviews are deferred until the underlying Intelligence
capabilities are complete. Use the Validation Laboratory
and programmatic interfaces for subsequent development.
Minimal test harnesses remain permissible when necessary.

Preserve one production-intended architecture.
No actual learner database migration or release is
authorized.

Qualified educational review, independent holdout
validation, production cold-start qualification and
A06-03 remain open. The 19 future educational validation
lanes remain outstanding.

B2 technical development is complete.
B3 requires separate authorization.

## WU07B B3 candidate — 2026-12-13

Owner authorized B3 bounded engineering-only reasoning work against accepted B2. Subject-independent reasoning, evidence-attributed partial findings, competing explanations, follow-up requirements and catalog matching; mathematics first, multidisciplinary fictional fixtures; no further product UI until Intelligence is complete. Public pure contracts/projection and protected reasoning/laboratory candidate R01 prepared. Original oracle and B2 pins unchanged. Candidate is not accepted; independent pinned native verification, qualified educational review, external holdout custody, B4/C integrated verification, A06-03 and remaining release prerequisites remain open. No actual learner migration, processing or deployment.

## Historical WU07B B3 R06 engineering candidate (2026-12-13)

Accepted B2 baselines unchanged. R01–R05 candidates were held following independent findings. R06 is authorized to address legacy evidence attribution and add explicit response-attempt provenance for fictional programmatic evaluation through the same protected reasoning engine. Public contract types and living documentation are revised; no production UI, migration, endpoint, authority or actual learner processing. Native independent verification and separate owner application/acceptance remain pending. B4 retains authority-bound integrated validation and any separately authorized persistence work. See the WU07B acceptance matrix and ADR-006; all existing qualification and release gates remain open.

## Historical WU07B B3 R07 engineering candidate

R06 independent verification passed its original test inventories and full-checkout structural documentation checks but held application on an ordering-sensitive educational requirement and obsolete documentation routes. Owner authorized R07 corrective implementation. Exact accepted B2 baselines and the current candidate route are in [CURRENT_B3_DELIVERY.json](docs/work_units/CRX-POC-WU07B/CURRENT_B3_DELIVERY.json) and [focused context](docs/work_units/CRX-POC-WU07B/FOCUSED_CONTEXT.md#current-b3-delivery-route). R07 remains unaccepted pending independent verification and explicit owner application and technical acceptance. B4 and all qualification and release gates remain open. No actual learner processing, UI, migration or production authority changes.

## WU07B B3 R08 engineering closeout — 2026-12-14

The archived exchange used this status before owner authorization. Retain the original declaration so documentation checks still require the manifest-bound R08 route.

> **Current candidate: B3 R08, engineering only, technical acceptance pending.**

R07 independent review found no new native reasoning defect in its tested scope and passed semantic documentation reconciliation. Owner application remains held because the Lab accepted an omitted criterion need beside a hypothesis and an unjustified limited result on a complete small history. R07 default public verification also did not finish green; a complete one-worker browser rerun passed. R08 addresses verification, not the provenance or inference architecture. Go reasoning source and all inherited frozen educational expectations remain unchanged. Independent native and full public verification, the actual projection bridge and documentation reconciliation passed. The owner confirmed the local public serial and documentation checks and accepted the exact-byte independent protected and cross-repository receipts. The R08 delivery route records the original exchange. See [B3 R08 engineering acceptance](docs/work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md) for final engineering disposition and the B4 boundary. No actual learner processing, migration, production authority, endpoint or UI work is authorized.
