# WU04 focused implementation context and preflight
Do not export until planning docs reviewed, applied, and committed. Origin WU03 acceptance `e1ed856a7e522e6f94cc0739eb7bc0f1627fd2f3`; actual new planning commit must be obtained from Git, not predicted. Clean tree mandatory; existing backup stash can remain. Stop dev/preview servers before tests. Preserve approved artwork ZIP outside repo; upload it separately with focused ZIP. Do not extract candidate images into repo, modify assets, or commit transport archives.

Existing `tools/context/export.mjs` focused mode selects all tracked non-doc workspace paths and core docs, active WU docs, architecture/governance/state/milestone/templates. Explicit includes below add original product docs, prior WU records and relevant module records. Confirm actual paths exist, stop if missing; no silent omission. All current source, lock/config, tests, internal packages, tooling, old art and exact hashes mandatory. No node_modules, .git, caches/builds, browser binaries, secrets, real student records, prior ZIPs or source artwork. If any original product docs are not tracked at indicated prefix, report and supply authorized original separately; do not bypass secure exporter or claim complete input.

```powershell
if (@(git status --porcelain).Count -ne 0) { throw 'Commit planning documents first.' }
git merge-base --is-ancestor e1ed856a7e522e6f94cc0739eb7bc0f1627fd2f3 HEAD
if ($LASTEXITCODE -ne 0) { throw 'WU03 ancestry check failed.' }
git rev-parse HEAD
$includes = @('docs/master/product_v3.1/','docs/work_units/CRX-POC-WU01/','docs/work_units/CRX-POC-WU02/','docs/work_units/CRX-POC-WU03/','docs/modules/ACAD-01/','docs/modules/CORE-01/','docs/modules/CORE-03/','docs/modules/CORE-04/','docs/modules/CORE-09/','docs/modules/LEARN-01/','docs/modules/EDU-03/')
$tracked = @(git ls-files)
foreach ($p in $includes) { if (-not ($tracked | Where-Object { $_.StartsWith($p,[System.StringComparison]::Ordinal) } | Select-Object -First 1)) { throw "Required context missing: $p" } }
$exportArgs = @('export','--work-unit','CRX-POC-WU04','--mode','focused')
foreach ($p in $includes) { $exportArgs += @('--include',$p) }
node tools/context/cli.mjs @exportArgs
if ($LASTEXITCODE -ne 0) { throw 'Focused export failed.' }
explorer .exchange
```

Default output `.exchange/CRX-POC-WU04-focused.zip` (existing output refused; choose new `--output` in ignored .exchange if necessary, do not overwrite). Upload ZIP, approved external artwork ZIP, and full actual planning HEAD/clean status. Export runs actual artwork decode for existing assets; pinned Chromium required. Manifest must be focused, correct WU, zero dirty/missing, exact files/hashes and lock closure. Verify original v3.1, all current source and accepted WU03 reports including actual acceptance, WU04 specs and approval manifest. Verify artwork candidate hashes separately; owner local actual secure admission pending. Preflight inspect code, graph, scripts, dependency closure, actual toolchain, existing test baseline; reconcile exact API/presets and authorized file scope; execute pinned baseline where available; record missing environment and mandatory blockers. User explicitly authorizes implementation only after review. No gameplay code in planning package.
