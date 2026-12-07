# WU03 acceptance matrix — draft revision 1
All checks below are pending; no implementation test was run. Expand to individual test IDs after source preflight.

| ID | Requirements | Expected evidence | Method | Status |
|---|---|---|---|---|
| MAT | R01–02 | Seeded generator validity, 0/20 boundaries, cap, all supported exchanges, quantity conservation, invalid action atomicity, undo/reset, exact segments/equation; alternate compositions for 14 (10+1+1+1+1 and 5+5+1+1+1+1) where valid | Domain/property/component tests | Pending |
| ACT | R03 | Default 5, valid alternate configured count, invalid configs rejected; explicit check; wrong answer not complete; optional alternate no increment; duplicate check idempotent; early exit no completion; replay resets | Integration/browser | Pending |
| NAV | R04 | Routes/back/refresh/fallback and lazy code/asset loading; future destinations not playable; visual hub consistency | Browser/build | Pending |
| GUIDE | R05 | Injected randomness maps evenly; stable guide across actions/challenges; correct pose and copy; duo waving hubs; both individual celebration poses at full completion; no cropped bodies | Unit/browser/manual | Pending |
| EVD | R06 | Supported practice versus assistance; reset preserves assistance within attempt; alternative attempt distinct; no duplicate outcomes or direct mastery/reward/persistence | Contract/integration/architecture | Pending |
| ACC | R07 | Keyboard only, tap/click without drag, touch, visible focus, screen-reader labels and live feedback, 320px and 200% zoom, portrait/landscape, reduced motion, contrast | Browser + owner Narrator/device review | Pending |
| PERF | R08 | Raw/gzip static/lazy code, route and total art, decoded memory, cold/warm p50/p95, no external requests, idle loops, navigation cleanup; document device limits | Build/browser/device | Pending |
| SEC | R09 | Reject invalid format/chunks/animation/size/dimensions/path/undeclared/hash; retain traversal, collisions, symlink, archive and baseline guards; valid static WebP preview/apply/rollback; text-only checkpoint first | Infrastructure tests and owner local gate | Pending |
| REG | R10 | All WU01/WU02 official gates pass; no silent skips; record toolchain and exact results | npm run verify; git diff --check | Pending |
| DOC | R10 | Source preflight, updated ADRs/registry/manifest, rights provenance, rollback and actual evidence; no autoaccept | Document and owner review | Pending |
| EDU | R02–07 | Educator reviews age appropriateness, representations, language, assistance and transfer before release | Educator gate; pending | Pending |

Owner visual acceptance of actual integrated screens, physical tablet, low-end hardware and Narrator are not replaced by emulation. No school/educational release claim.

## B implementation candidate evidence (not owner acceptance)
Original draft matrix above preserved. A owner verification documented separately. MAT/ACT/GUIDE/EVD: strict pure source check and 40 total fallback unit assertions; isolated browser smoke (not official Playwright). NAV/ACC/PERF: actual integrated offline Chromium visual inspection and 320px reflow, plus added pinned browser tests and build budgets; local build, measured loading/timing, real zoom, Narrator, physical tablet and low-end review pending. SEC: accepted tooling unchanged; exact input art and candidate delivery validation; owner preview/apply and fresh official gate pending. REG: 110 native tooling tests and additional alternate integration as recorded in test report; full pinned verify blocked here. DOC: updated records and owner-approved inputs preserved. EDU: engineering-only synthetic; educator review deferred before release. No WU03 acceptance or commit.

## Delivery revision 2 — refinement acceptance (pending owner verification)
Owner-authorized simplification supersedes the previous learner-facing transfer/exchange UI expectations. Domain/adapter regressions still exercise transfers, all six exchanges on both piles and invalid actions. Existing 40 unit tests become 41 (opening voice added); 125 tooling, 15 architecture fixtures and 22 E2E executions expected. Reworked browser assertions test the changed scope, not a relaxation of drag-and-drop coverage.

| ID | Required verification | Evidence |
|---|---|---|
| REF-01 | Single My number tray, no second tray or exchange controls; only allowed math actions; exact totals/representations and alternate composition | Unit and browser; owner visual review |
| REF-02 | Real pointer mouse and emulated touch drag add and remove; shared ghost, valid target highlight; one action per drag; canceled and outside drops unchanged; tap/click/keyboard still operate | E2E desktop/tablet and manual device |
| REF-03 | Extra controls hidden by default, focusable toggle and expanded controls, 48px target minimum, tray dimensions unchanged, close hides controls from focus | Browser, keyboard, Narrator, contrast |
| REF-04 | Centered success and completion; appropriate opening phrase with concrete instruction; clear feedback; same guide | Browser and visual review |
| REF-05 | Preserve accepted domain, two-pile adapter, all art hashes, budgets, dependency records, archive safeguards | Full owner verify, source/hash diff |
| REF-06 | Real 200% zoom, physical tablet (both orientations), reduced motion and low-end hardware; no unsupported learning claims | Manual/educator review |

All revised local acceptance checks remain pending. Prior B r01 official local verification stopped at one failed desktop drag test; no audit result for B r01. See updated test report.

## Closeout evidence — r02, 2026-12-07
Historical draft and candidate statuses above are preserved for traceability; the following supersedes them for the engineering POC.

| Area | Current disposition |
|---|---|
| MAT, ACT, EVD | Official unit and integration/browser regressions passed |
| NAV, GUIDE | Official browser tests passed; owner visual POC approval |
| ACC / REF-02/03/06 | Official keyboard and emulated desktop/tablet browser checks passed; manual AT/device/zoom evidence and deferrals in acceptance report |
| REF-01/04 | Official tests and owner general visual POC approval; not an item-by-item manual assertion |
| PERF / REF-05 | Official resource budgets, artwork and architecture regression checks passed; representative hardware measurements remain separately scoped |
| SEC | A accepted; official B r02 tooling regression 125/125 passed |
| REG | Full local verify passed: 203 tests/fixtures; no reported failing gate |
| DOC | Closeout documentation prepared; owner reviews before commit |
| EDU | Deferred educator review; instructional release blocked |

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.
