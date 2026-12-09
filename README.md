# Cruxable | Character First Education
Local Elementary shell (WU01 accepted) and WU02 synthetic math/content/activity foundations (accepted engineering foundations; owner commit confirmed). WU03 adds an engineering-only playable Number Builder and illustrated hubs; no instructional release or student records.

## Local setup
Read `AGENTS.md`, `PROJECT_STATE.md`, `ARCHITECTURE.md` and the WU02 handoff. Use patched compatible Node 24 LTS (reference 24.23.0, npm 11.21.3; actual local versions to record). Authentic `package-lock.json` is now present. Restore from it; do not regenerate routinely.

```powershell
node --version
npm --version
git --version
npm ci
npx playwright install chromium
npm run verify
npm run dev
```

Development and production preview: http://127.0.0.1:5175/ . Stop one server before starting the other or browser tests. WU02 test-only harness runs at http://127.0.0.1:5176/tests/harness/ using `node node_modules/vite/bin/vite.js --config tests/harness/vite.config.ts` from the repository root. It is not an app route or instructional game. Stop both servers before Playwright/verify. Build: `npm run build`; preview: `npm run preview`. No public binding or external runtime requests. Current colors, typography and text mark are provisional; no production visual identity approval implied.

WU02 acceptance commit is confirmed. WU03 revision 1 is approved; checkpoint A tooling accepted and committed; checkpoint B r02 passed the full owner Windows gate and is accepted for engineering POC scope, subject to the explicit manual dispositions in its acceptance report. Final commit performed by owner. Number Builder at `/#/math/number-builder`. Static WebP exchange requires the existing pinned Chromium installation for real decoding; text-only exchange does not launch it. See `docs/governance/STATIC_WEBP_EXCHANGE.md`. `npm run context:export -- --module ACAD-01 --mode planning` or `npm run context:export -- --work-unit CRX-POC-WU03 --mode planning`. Full snapshot: `npm run context:export -- --work-unit CRX-POC-WU02 --mode full`. Existing outputs refused; `.exchange/` ignored; clean tracked baseline required. `npm run context:export -- --help` / `npm run context:apply -- --help`. See governance and WU01 handoff. No new WU automatically authorized.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

WU03 acceptance commit: `e1ed856a7e522e6f94cc0739eb7bc0f1627fd2f3`. WU04 planning: `docs/work_units/CRX-POC-WU04/WORK_REQUEST.md`; follow FOCUSED_CONTEXT after planning approval/commit. No gameplay or artwork installation authorized by planning alone.

WU04 revision 2 candidate (owner authorized after planning commit and local preflight): direct Mathematics cards for `/#/math/factory-build`, `/#/math/factory-break`, `/#/math/make-ten`. Five explicit challenges by default; no saved records; optional controls. Existing Number Builder is retained unchanged. See WU04 IMPLEMENTATION_REPORT and TEST_RESULTS. Official owner `npm run verify` passed; manual review deferred as recorded below.

## WU04 closeout
Owner-directed engineering POC closeout (2026-12-07); official local verification passed. Manual gameplay, additional artwork/visual refinement and manual accessibility/device checks are explicitly deferred, not passed. Educational and release gates remain open. WU04 engineering POC accepted and committed at `3ce85bc05e644e66c4907320bc2307f88c1e1934`; WU05 revision 1 consolidated planning prepared, no gameplay implementation authorized. Four playable math activities; WU05 plans the final three. See `docs/work_units/CRX-POC-WU04/ACCEPTANCE_REPORT.md`.

## WU05 planning
WU04 engineering POC accepted and committed at `3ce85bc05e644e66c4907320bc2307f88c1e1934`; WU05 revision 1 consolidated planning prepared, no gameplay implementation authorized. Review `docs/work_units/CRX-POC-WU05/WORK_REQUEST.md` and follow FOCUSED_CONTEXT after planning commit. External five-art package remains outside repository.

## WU05 revision 2 candidate
New lazy routes `/#/math/number-jump`, `/#/math/balance-it`, `/#/math/number-explorer`. Balance It reuses existing workshop. Apply revision 2 securely, run `npm run verify`, then `npm run preview` (127.0.0.1:5175). Seven games available in candidate; not accepted. See WU05 reports. Earlier planning-only statements are historical.

## WU05 revision 4 — engineering POC closeout
Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Actual clean WU05 acceptance baseline confirmed by WU06 planning manifest: `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`; owner local ancestry still required. WU06 planning only; implementation not authorized. Earlier candidate/pending statements are historical.

Manual approval is owner-reported overall gameplay/visual review, not itemized accessibility certification. Actual Narrator/assistive technology, physical tablet/pen, actual 200% zoom, comprehensive rendered contrast/focus review, controlled low-end input-to-paint, warm/cold navigation and memory, installed offline verification and educator review remain open before learner-facing release. No known functional or accessibility failure may be waived. No WCAG, educational efficacy, full module or pilot readiness claim.

See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.

## WU06 planning consolidation — 2026-12-09
Owner-approved design direction; revision 1 planning delivery only, actual planning commit pending. Origin accepted WU05 `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. See `docs/work_units/CRX-POC-WU06/WORK_REQUEST.md`, `TECHNICAL_SPEC.md`, `ACCEPTANCE_MATRIX.md`, `SECURITY_PRIVACY_RESOURCES.md`, `FIREBASE_SETUP.md`, `RECONCILIATION.md` and `FOCUSED_CONTEXT.md`. All seven activities remain accepted engineering POC; WU06 proposes local profiles, guest/self-managed mode, adult-only Firebase Auth in eligible test context, local PIN recovery, IndexedDB, typed evidence/completion, backup/restore and bounded diagnostics. No source, art, cloud learner data, analytics, reward or media implementation authorized. Google eligibility and adult origin/handoff, SDK/license/size, focused source and official baseline verification remain pending. Existing release limitations preserved.
