# WU06 — focused implementation context and preflight r1
Run only after the planning package is reviewed, previewed, applied and committed. Repository root PowerShell. Origin WU05 acceptance `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. Do not predict planning SHA; use actual Git output. Existing stashes may remain; working tree must be clean. Stop dev/preview servers. No new artwork ZIP.

```powershell
Set-Location 'C:\Users\ptanz\job_search\cruxable'
if (@(git status --porcelain).Count -ne 0) { throw 'Commit planning docs first.' }
git merge-base --is-ancestor af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008 HEAD
if ($LASTEXITCODE -ne 0) { throw 'WU05 ancestry failed.' }
git rev-parse HEAD
$includes = @(
  'docs/master/product_v3.1/'
  'docs/master/FUTURE_ARCADE_AND_ECONOMY.md'
  'docs/master/FUTURE_MEDIA_AND_DISTRIBUTION.md'
  'docs/master/FUTURE_BUSINESS_AND_LICENSING.md'
  'docs/master/FUTURE_LEARNER_IDENTITY_AND_ACCESS.md'
  'docs/master/RESOURCE_EFFICIENCY_STRATEGY.md'
  'docs/work_units/CRX-POC-WU01/'
  'docs/work_units/CRX-POC-WU02/'
  'docs/work_units/CRX-POC-WU03/'
  'docs/work_units/CRX-POC-WU04/'
  'docs/work_units/CRX-POC-WU05/'
  'docs/work_units/CRX-POC-WU06/'
  'docs/modules/CORE-01/'
  'docs/modules/CORE-03/'
  'docs/modules/CORE-04/'
  'docs/modules/CORE-05/'
  'docs/modules/CORE-08/'
  'docs/modules/CORE-09/'
  'docs/modules/LEARN-01/'
  'docs/modules/LEARN-02/'
  'docs/modules/ACAD-01/'
  'docs/modules/EDU-01/'
  'docs/modules/PROG-01/'
)
$tracked = @(git ls-files)
foreach ($p in $includes) {
  if (-not ($tracked | Where-Object { $_.StartsWith($p,[System.StringComparison]::Ordinal) } | Select-Object -First 1)) { throw "Required context missing: $p" }
}
$exportArgs = @('export','--work-unit','CRX-POC-WU06','--mode','focused')
foreach ($p in $includes) { $exportArgs += @('--include',$p) }
node tools/context/cli.mjs @exportArgs
if ($LASTEXITCODE -ne 0) { throw 'Focused export failed.' }
explorer .exchange
```

Default `.exchange/CRX-POC-WU06-focused.zip` (existing output refused; use new explicit `--output` in ignored .exchange if needed). Focused mode includes all tracked workspace non-doc source/config/lock/tests/assets/tools plus selected docs. Verify actual 22 approved WebPs and pinned decoder. Exclude real student records, local DB, provider config/secrets, node_modules, .git, build/caches, browser binaries, prior ZIP and unrelated media. If any tracked docs/paths missing report, don't bypass exporter. Upload ZIP, actual HEAD/status, and official local verification output:

```powershell
node --version
npm --version
git --version
npm run verify
if ($LASTEXITCODE -ne 0) { throw 'Baseline verification failed.' }
git status --short
```
If dependencies absent or lock mismatch, use pinned `npm ci`, existing pinned Chromium (`npx playwright install chromium`) as needed and report environment; do not regenerate lock. Verify baseline 71 unit,127 tooling,28 graph fixtures,58 browser executions (284) plus actual graph/typecheck/build/budgets/license/audit. No claim these ran during planning. Actual preflight must inspect archive and source, lock/config, public contracts, all seven state/event paths, auth entry/origin eligibility and data handoff, exact config shape, dependency review, PIN/backup and migration validation, graph/resource deltas, real test coverage; resolve mandatory blockers and return proposed exact scope. Owner then separately authorizes source implementation. No production code yet.

## Subsequent exports
Use the actual accepted baseline and explicitly include `docs/master/FUTURE_VISUAL_AND_BRAND_DIRECTION.md`, `docs/master/FUTURE_CLOUD_CONTINUITY.md`, `docs/master/FUTURE_CRUXABLE_INTELLIGENCE.md` in addition to the original includes (or all of `docs/master/`). Review REFINEMENT_SPEC.md and the discussion reconciliation records. No retrospective change to the original export instructions or baseline.

Revision 3 adds `REFINEMENT_R03.md` and `apps/elementary/src/learner/Modal.tsx`; retain in subsequent focused context alongside all r02 future guidance.
