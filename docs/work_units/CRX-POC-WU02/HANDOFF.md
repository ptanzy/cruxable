# WU02 revision 1 — owner handoff
Historical implementation handoff; owner local verification completed and foundation acceptance closeout authorized. Do not reapply revision 1. See ACCEPTANCE_REPORT and closeout instructions. No commit/push performed. Use the established WU01 applicator; no manual overlay needed. Exact source baseline `e04e0f9a2e1a9c8e262262a9af2fd61a742901a9`. The ZIP includes full changed/new files and a manifest with exact old/new SHA-256; no deletions. Do not extract replacement files directly into the repository. No bootstrap execution needed because WU01 tooling is already installed.

## 1. Preview (PowerShell, repository root)
Save the delivery ZIP in Downloads (or change `$zip`). Keep the same session. Close any Cruxable dev/preview/harness server. Verify clean Git state and expected HEAD. Read this report, ZIP README and manifest before authorization. The scope below is independently specified, not inferred from a potentially hostile archive.
```powershell
Set-Location (Join-Path $HOME 'job_search\cruxable')
$zip = Join-Path $HOME 'Downloads\Cruxable_WU02_Implementation_Delivery.zip'
if (-not (Test-Path -LiteralPath $zip -PathType Leaf)) { throw 'Delivery ZIP not found.' }
$expected = 'e04e0f9a2e1a9c8e262262a9af2fd61a742901a9'
$head = (git rev-parse HEAD).Trim()
if ($LASTEXITCODE -ne 0 -or $head -ne $expected) { throw 'Baseline differs; reconcile before applying.' }
if (@(git status --porcelain).Count -ne 0) { throw 'Working tree must be clean.' }
$scope = @(
  'ARCHITECTURE.md','PROJECT_STATE.md','README.md','package-lock.json','playwright.config.ts','tsconfig.json',
  'docs/architecture/','docs/master/MASTER_MODULE_REGISTER.md','docs/master/MODULE_INDEX.json','docs/milestones/POC/',
  'docs/modules/ACAD-01/MODULE_STATE.md','docs/modules/CORE-01/MODULE_STATE.md','docs/modules/CORE-03/MODULE_STATE.md',
  'docs/modules/CORE-04/MODULE_STATE.md','docs/modules/CORE-09/MODULE_STATE.md','docs/modules/LEARN-01/MODULE_STATE.md',
  'docs/state/','docs/work_units/CRX-POC-WU02/','packages/learning-foundations/',
  'scripts/architecture.config.cjs','scripts/check-architecture.mjs','tests/harness/','tests/unit/wu02.test.ts','tests/e2e/wu02.spec.ts'
)
$applyArgs = @('apply','--archive',$zip,'--work-unit','CRX-POC-WU02','--revision','1')
foreach ($path in $scope) { $applyArgs += @('--scope',$path) }
node tools/context/cli.mjs @applyArgs
if ($LASTEXITCODE -ne 0) { throw 'Delivery preview failed; do not apply.' }
```
Expected: explicit ADD/MODIFY list and preview-only message. No DELETE, no app source, no WU01 tool changes. If missing dependency prevents preview, restore the *baseline* pinned dependencies (`npm ci` from repo root) then retry; do not weaken applicator guards.

## 2. Apply (same PowerShell session, repository root)
Review preview output and explicitly authorize application:
```powershell
node tools/context/cli.mjs @applyArgs --apply
if ($LASTEXITCODE -ne 0) { throw 'Apply failed; inspect applicator recovery output.' }
git status --short
git diff --stat
git diff --check
```
No --allow-delete. Existing tool checks baseline, exact canonical old hashes, scope and dirty tree; if any mismatch stop. It does not stage/commit. `git diff` omits newly added untracked files; `git status` and manifest list them. Review new files separately. Do not reset unrelated changes or use `git clean -fd`.

## 3. Restore pinned dependencies (repository root)
New internal workspace link requires reinstall; no external packages changed. Do not regenerate package-lock.json or approve arbitrary install scripts. Use actual WU01-supported toolchain.
```powershell
node --version
npm --version
git --version
npm ci
if ($LASTEXITCODE -ne 0) { throw 'Pinned restore failed.' }
npx playwright install chromium
if ($LASTEXITCODE -ne 0) { throw 'Chromium install failed.' }
```

## 4. Focused checks (repository root)
```powershell
npm run typecheck
npm run test:unit -- tests/unit/wu02.test.ts
npm run test:architecture
npm run build
npm run check:budget
npm run test:e2e -- wu02.spec.ts
```
Check every exit code; stop/reconcile on failure. Both browser test servers (5175 production preview and 5176 test-only Vite) start automatically; ensure both ports are free. Focused WU02 suite expected 18 unit cases and 6 Chromium executions. No timing threshold is enforced by microbenchmark test; record its medians and max. Compare build to WU01 63,468 gzip / 200,840 raw, review actual manifest and unexplained growth. No new eager foundation code expected.

## 5. Complete regression and quality gate (repository root)
```powershell
npm run verify
if ($LASTEXITCODE -ne 0) { throw 'Complete quality gate failed.' }
git diff --check
```
Expected counts (not guaranteed results): 26 Vitest cases; 69 WU01 tools tests; actual graph + 14 architecture fixtures; 12 Chromium executions (6 old + 6 new); build, budget, license and online audit. Review `.exchange/dependency-inventory.json` and notices, compare external records to WU01. Do not count offline audit as real security verification. Verify no required skips. If a test fails, report exact output rather than bypassing it.

## 6. Start and manual acceptance (repository root)
Production shell:
```powershell
npm run build
npm run preview
```
Open http://127.0.0.1:5175/; home, math preview, navigation/history/refresh, unknown hash fallback, keyboard skip/focus, responsive layout and no unexpected console/third-party requests. Math preview must still say learning activities are not available. Check actual 200% browser zoom and 320 CSS px layout. Ctrl+C stops preview. Development alternative: `npm run dev` (same port; never run both at once).

Test-only foundation harness (not learner-facing):
```powershell
node node_modules/vite/bin/vite.js --config tests/harness/vite.config.ts
```
Open http://127.0.0.1:5176/tests/harness/. Engineering fixture only. Check:
- Start at 0, target 10; click Add one and keyboard Enter/Space each change exactly once. Tab order and visible focus; mouse and emulated tablet touch. Controls have text labels, no drag dependency.
- Add five ones and exchange; total remains 5, representation changes. Add five to total 10; complete only after correct total. Overshoot and correct; invalid Remove five from empty rejected without mutation. Undo exact prior state; suspend/resume preserves quantity; reset pristine ready, no extra completion. Focus retained on trigger including disabled-state explanation.
- Verify 320px responsive viewport and actual browser zoom 200% (CSS zoom test is only proxy); 44px control targets, readable contrast, no clipped text or required motion. Check reduced-motion OS/browser emulation.
- With Windows Narrator or NVDA if available: navigate headings and controls, confirm accessible names, disabled state, status announced politely once per change, errors understandable, focus retained. Record tool/version; do not claim full WCAG certification.
- Inspect DevTools network/console: no external requests, no error; after load, disable network and exercise existing state in memory (not installed-offline restart). No personal data, browser persistence or reward changes.
Stop harness Ctrl+C. Physical Chromebook/tablet timing and educator review are still later release gates, not claimed. If actual AT unavailable, report pending; owner decides explicitly whether to defer a manual gate, never mark pass without evidence.

## 7. Acceptance and rollback
Return exact `npm run verify` output, benchmark/build sizes, manual checklist results, and `git status --short`. Owner reviews and explicitly accepts before committing. No commit or push requested here. WU03 and visual identity remain separate. If abandoning candidate, use manifest to identify modified tracked and added files; preserve any intervening user edits, restore only listed tracked paths from verified baseline and remove only confirmed unchanged delivery additions. If apply fails, use applicator recovery journal; don't blindly reset or delete other files. Keep ZIP outside repo; no transport artifact committed.

## Subsequent Git reconciliation (WU03 preflight, 2026-12-07)
The owner supplied Git history confirming WU02 acceptance commit `9fda5e0961fbef6807acc07e0033707ebe507221` and current WU03 planning HEAD `17d4dad92d8d03808b7ee662cd75b5c852cc4a6c`, clean status and ancestry exit 0. Any earlier “commit pending” statements above describe the historical closeout state, not current status. No historical test results, scope or instructional-release limitations are changed. Do not reapply WU02.
