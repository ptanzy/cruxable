# WU05 focused implementation context and preflight
Do not export until planning docs reviewed, applied, and committed. Origin WU04 acceptance `3ce85bc05e644e66c4907320bc2307f88c1e1934`; actual new planning commit must be obtained from Git, not predicted. Clean tree mandatory; existing backup stash can remain. Stop dev/preview servers before tests. Preserve approved artwork ZIP outside repo; upload it separately with focused ZIP. Do not extract candidate images into repo, modify assets, or commit transport archives.

Existing `tools/context/export.mjs` focused mode selects all tracked non-doc workspace paths and core docs, active WU docs, architecture/governance/state/milestone/templates. Explicit includes below add original product docs, prior WU records and relevant module records. Confirm actual paths exist, stop if missing; no silent omission. All current source, lock/config, tests, internal packages, tooling, old art and exact hashes mandatory. No node_modules, .git, caches/builds, browser binaries, secrets, real student records, prior ZIPs or source artwork. If any original product docs are not tracked at indicated prefix, report and supply authorized original separately; do not bypass secure exporter or claim complete input.

```powershell
if (@(git status --porcelain).Count -ne 0) { throw 'Commit planning documents first.' }
git merge-base --is-ancestor 3ce85bc05e644e66c4907320bc2307f88c1e1934 HEAD
if ($LASTEXITCODE -ne 0) { throw 'WU04 ancestry check failed.' }
git rev-parse HEAD
$includes = @('docs/master/product_v3.1/','docs/work_units/CRX-POC-WU01/','docs/work_units/CRX-POC-WU02/','docs/work_units/CRX-POC-WU03/','docs/work_units/CRX-POC-WU04/','docs/modules/ACAD-01/','docs/modules/CORE-01/','docs/modules/CORE-03/','docs/modules/CORE-04/','docs/modules/CORE-09/','docs/modules/LEARN-01/','docs/modules/EDU-03/')
$tracked = @(git ls-files)
foreach ($p in $includes) { if (-not ($tracked | Where-Object { $_.StartsWith($p,[System.StringComparison]::Ordinal) } | Select-Object -First 1)) { throw "Required context missing: $p" } }
$exportArgs = @('export','--work-unit','CRX-POC-WU05','--mode','focused')
foreach ($p in $includes) { $exportArgs += @('--include',$p) }
node tools/context/cli.mjs @exportArgs
if ($LASTEXITCODE -ne 0) { throw 'Focused export failed.' }
explorer .exchange
```

Default output `.exchange/CRX-POC-WU05-focused.zip` (existing output refused; choose new `--output` in ignored .exchange if necessary, do not overwrite). Upload ZIP, approved external artwork ZIP, and full actual planning HEAD/clean status. Export runs actual artwork decode for existing assets; pinned Chromium required. Manifest must be focused, correct WU, zero dirty/missing, exact files/hashes and lock closure. Verify original v3.1, all current source and accepted WU01–WU04 reports including actual acceptance, WU05 specs and approval manifest. Verify artwork candidate hashes separately; owner local actual secure admission pending. Preflight inspect code, graph, scripts, dependency closure, actual toolchain, existing test baseline; reconcile exact API/presets and authorized file scope; execute pinned baseline where available; record missing environment and mandatory blockers. User explicitly authorizes implementation only after review. No gameplay code in planning package.

## Preflight exact artwork read-only verification
After commit and before authorization, with pinned dependencies and Chromium installed, run from repo (external ZIP in Downloads). This uses the existing trusted decoder; do not bypass on failure.
```powershell
$env:CRX_WU05_ART_ZIP = Join-Path $HOME 'Downloads\CRX-POC-WU05_Artwork_Candidates_r01.zip'
@'
import fs from 'node:fs';
import {readZip} from './tools/context/archive.mjs';
import {sha,scanRepositoryFile} from './tools/context/core.mjs';
import {inspectWebP,decodeArtwork} from './tools/context/webp.mjs';
const a=JSON.parse(fs.readFileSync('docs/work_units/CRX-POC-WU05/ARTWORK_APPROVAL.json','utf8'));
const f=process.env.CRX_WU05_ART_ZIP;
if(sha(fs.readFileSync(f))!==a.input_archive_sha256) throw Error('Artwork archive mismatch');
const entries=await readZip(f), artwork=new Map();
if(a.assets.length!==5) throw Error('Unexpected inventory');
for(const x of a.assets){
 const b=entries.get(x.path);
 if(!b||b.length!==x.bytes||sha(b)!==x.sha256) throw Error('Artwork mismatch: '+x.id);
 const v=inspectWebP(b);
 if(v.width!==x.width||v.height!==x.height||v.alpha!==x.alpha) throw Error('Image geometry mismatch');
 scanRepositoryFile(b,x.repository_path,artwork);
 console.log('PASS: '+x.id+' hashes and structure');
}
decodeArtwork(artwork);
console.log('PASS: '+artwork.size+' approved images decoded using pinned sandboxed Chromium.');
'@ | node --input-type=module -
if ($LASTEXITCODE -ne 0) { throw 'Artwork verification failed.' }
git status --short
```
Run `npm run verify` on the unchanged official baseline; expected 55 unit +126 tools +19 architecture fixtures +38 browser executions, actual graph and other gates. Upload complete outputs plus focused ZIP and actual planning commit. Decoder/official verify are preflight gates, not accomplished by this documentation delivery.
