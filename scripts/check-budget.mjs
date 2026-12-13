import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const dist = path.resolve('apps/elementary/dist');
const manifest = JSON.parse(fs.readFileSync(path.join(dist, '.vite/manifest.json'), 'utf8'));
const visited = new Set(), files = new Set(['index.html']);
function visit(id) { if (visited.has(id))
    return; visited.add(id); const chunk = manifest[id]; if (!chunk)
    throw new Error(`Missing chunk ${id}`); for (const file of [chunk.file, ...(chunk.css || []), ...(chunk.assets || [])])
    files.add(file); for (const dep of chunk.imports || [])
    visit(dep); }
const entries = Object.entries(manifest).filter(([, v]) => v.isEntry);
if (entries.length !== 1)
    throw new Error('Expected one shell entry');
visit(entries[0][0]);
let raw = 0, gzip = 0, jsRaw = 0, jsGzip = 0;
for (const file of files) {
    const p = path.resolve(dist, file);
    if (!p.startsWith(dist + path.sep))
        throw new Error('Invalid build path');
    const b = fs.readFileSync(p);
    const gz = gzipSync(b).length;
    raw += b.length;
    gzip += gz;
    if (/\.m?js$/.test(file)) {
        jsRaw += b.length;
        jsGzip += gz;
    }
    console.log(`${file}: ${b.length} bytes raw; ${gz} gzip`);
}
console.log(JSON.stringify({ raw, gzip, jsRaw, jsGzip }, null, 2));
if (jsGzip >= 300000 || raw >= 1000000)
    throw new Error('Shell budget exceeded');
// Keep fixture-compatible WU01 and WU03 gates; WU04 additionally checks each actual route closure.
const routesByEntry={home:'src/HomeHub.tsx',math:'src/MathHub.tsx',numberBuilder:'src/number-builder/NumberBuilder.tsx',factoryBuild:'src/factory-build/FactoryBuild.tsx',factoryBreak:'src/factory-break/FactoryBreak.tsx',makeTen:'src/make-ten/MakeTen.tsx'};
const wu05=fs.existsSync('docs/work_units/CRX-POC-WU05/ARTWORK_APPROVAL.json')||['number-jump','balance-it','number-explorer'].some(n=>fs.existsSync('apps/elementary/src/'+n));
if(wu05)Object.assign(routesByEntry,{numberJump:'src/number-jump/NumberJump.tsx',balanceIt:'src/balance-it/BalanceIt.tsx',numberExplorer:'src/number-explorer/NumberExplorer.tsx'});
const wu04=wu05||Object.entries(routesByEntry).slice(3).some(([,id])=>fs.existsSync(`apps/elementary/${id}`)||Object.keys(manifest).some(k=>k.endsWith(id)));
const entryFor=id=>Object.entries(manifest).find(([k])=>k===id||k.endsWith('/'+id));
const read=f=>{const p=path.resolve(dist,f);if(!p.startsWith(dist+path.sep))throw new Error('Invalid build path');return fs.readFileSync(p);};
function closure(id){const seen=new Set(),assets=new Set();function walk(key){if(seen.has(key))return;seen.add(key);const c=manifest[key];if(!c)throw new Error(`Missing chunk ${key}`);for(const f of [c.file,...(c.css||[]),...(c.assets||[])])assets.add(f);for(const dep of c.imports||[])walk(dep);}walk(id);return assets;}
const activity=entryFor(routesByEntry.numberBuilder);
if(!activity&&(wu04||fs.existsSync('apps/elementary/'+routesByEntry.numberBuilder)))throw new Error('Missing Number Builder lazy entry');
if(activity){
    const approved=JSON.parse(fs.readFileSync('docs/work_units/CRX-POC-WU03/ARTWORK_INPUT_MANIFEST.json','utf8'));
    const added=wu04?JSON.parse(fs.readFileSync('docs/work_units/CRX-POC-WU04/ARTWORK_APPROVAL.json','utf8')):{assets:[],total_bytes:0};
    const latest=wu05?JSON.parse(fs.readFileSync('docs/work_units/CRX-POC-WU05/ARTWORK_APPROVAL.json','utf8')):{assets:[],total_bytes:0};
    const expected=[...approved.assets,...added.assets,...latest.assets];
    const images=[...new Set(Object.values(manifest).flatMap(v=>[v.file,...(v.assets||[])]).filter(v=>v.endsWith('.webp')))];
    const fileByName=new Map();let all=0;
    for(const a of expected){const name=path.basename(a.path,'.webp'),matches=images.filter(v=>path.basename(v).startsWith(`${name}-`));if(matches.length!==1||fileByName.has(name))throw new Error(`Missing or ambiguous artwork: ${name}`);const f=matches[0],b=read(f);if(b.length!==a.bytes||createHash('sha256').update(b).digest('hex')!==a.sha256)throw new Error('Artwork integrity mismatch');fileByName.set(name,f);all+=b.length;}
    if(images.length!==expected.length||new Set(fileByName.values()).size!==expected.length||all!==approved.total_bytes+added.total_bytes+latest.total_bytes||all>(wu05?3300000:wu04?2600000:2000000)||added.total_bytes>600000||latest.total_bytes>870000)throw new Error('Artwork budget exceeded');
    if(wu04){if(approved.assets.length!==13||added.assets.length!==4||expected.length!==(wu05?22:17)||latest.assets.length!==(wu05?5:0))throw new Error('Expected exact approved artwork records');const emitted=fs.readdirSync(dist,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()&&e.name.endsWith('.webp')).map(e=>path.relative(dist,path.join(e.parentPath??e.path,e.name)).split(path.sep).join('/'));if(emitted.length!==images.length||emitted.some(f=>!images.includes(f)))throw new Error('Undeclared emitted artwork');if([...files].some(f=>f.endsWith('.webp')))throw new Error('Artwork in essential shell');}
    if(wu05){const src='apps/elementary/src/assets/artwork';const names=fs.readdirSync(src,{withFileTypes:true});if(names.length!==22||names.some(e=>!e.isFile()||!fileByName.has(path.basename(e.name,'.webp'))||!e.name.endsWith('.webp')))throw new Error('Unexpected source artwork inventory');for(const a of expected){const b=fs.readFileSync(path.join(src,path.basename(a.path)));if(b.length!==a.bytes||createHash('sha256').update(b).digest('hex')!==a.sha256)throw new Error('Source artwork integrity mismatch');}for(const a of latest.assets){if(a.bytes>(a.path.endsWith('-environment.webp')?300000:90000))throw new Error('WU05 individual artwork limit');}}
    const size=name=>read(fileByName.get(name)).length;
    const guideNames=['boy','girl'].flatMap(g=>['presenting','thinking','thumbs-up','celebrating'].map(p=>`${g}-${p}`));
    const home=['elementary-hub','duo-waving'],math=['mathematics-hub','duo-waving','number-builder-thumbnail',...(wu04?['factory-build-thumbnail','factory-break-thumbnail','make-ten-thumbnail']:[]),...(wu05?['number-jump-thumbnail','balance-it-thumbnail','number-explorer-thumbnail']:[])];
    const allowed={home,math,numberBuilder:['workshop',...guideNames],factoryBuild:['factory-environment',...guideNames],factoryBreak:['factory-environment',...guideNames],makeTen:guideNames,numberJump:['number-jump-environment',...guideNames],balanceIt:['workshop',...guideNames],numberExplorer:['number-explorer-environment',...guideNames]};
    const jsByRoute={},routeArtworkBytes={};
    for(const [route,id] of Object.entries(routesByEntry)){
        if(!wu04&&route!=='numberBuilder')continue;
        const entry=entryFor(id);if(!entry||!entry[1].isDynamicEntry||files.has(entry[1].file))throw new Error(`Missing or eager lazy entry: ${route}`);
        const lazy=closure(entry[0]);let gzip=0;for(const f of lazy)if(!files.has(f)&&/\.m?js$/.test(f))gzip+=gzipSync(read(f)).length;
        if(gzip>=100000)throw new Error(`Lazy activity JS budget exceeded: ${route}`);jsByRoute[route]=gzip;
        if(wu04){const actual=[...lazy].filter(f=>f.endsWith('.webp'));const wanted=allowed[route].map(n=>fileByName.get(n));if(actual.length!==wanted.length||actual.some(f=>!wanted.includes(f)))throw new Error(`Unexpected route artwork closure: ${route}`);}
    }
    const sum=names=>names.reduce((n,a)=>n+size(a),0);routeArtworkBytes.home=sum(home);routeArtworkBytes.math=sum(math);
    for(const g of ['boy','girl']){const other=g==='boy'?'girl':'boy',own=guideNames.filter(n=>n.startsWith(g+'-'));routeArtworkBytes[`activity${g==='boy'?'Boy':'Girl'}`]=sum(['workshop',...own,`${other}-celebrating`]);if(wu04){routeArtworkBytes[`factoryBuild-${g}`]=sum(['factory-environment',...own]);routeArtworkBytes[`factoryBreak-${g}`]=sum(['factory-environment',...own]);routeArtworkBytes[`makeTen-${g}`]=sum(own);if(wu05){routeArtworkBytes[`numberJump-${g}`]=sum(['number-jump-environment',...own]);routeArtworkBytes[`balanceIt-${g}`]=sum(['workshop',...own]);routeArtworkBytes[`numberExplorer-${g}`]=sum(['number-explorer-environment',...own]);}}}
    if(Object.values(routeArtworkBytes).some(n=>n>1000000))throw new Error('Route artwork budget exceeded');
    console.log(JSON.stringify({lazyJsGzip:jsByRoute.numberBuilder,jsByRoute,artworkBytes:all,routeArtworkBytes},null,2));
}
if(fs.existsSync('apps/elementary/src/intelligence/LearningProgress.tsx')){
    if(jsGzip>67554+5*1024)throw new Error('WU07A essential JS delta exceeded');
    const report=entryFor('src/intelligence/LearningProgress.tsx');
    if(!report||!report[1].isDynamicEntry||files.has(report[1].file))throw new Error('WU07A report must be lazy');
    const account=entryFor('src/learner/ProfilePanel.tsx');
    if(!account)throw new Error('WU07A Account Center entry missing');
    const base=new Set([...files,...closure(account[0])]);
    // Dynamic reader chunk can be reached only by report invocation; include it
    // separately without charging already-loaded shell or Account Center chunks.
    const reader=Object.entries(manifest).find(([k])=>k.endsWith('/learner-data/src/intelligence/reader.ts'));
    if(!reader||base.has(reader[1].file))throw new Error('WU07A reader must be lazy');
    const cert=Object.entries(manifest).find(([k])=>k.endsWith('/learner-data/src/intelligence/certification.ts'));
    if(!cert||base.has(cert[1].file))throw new Error('WU07A certification must be lazy');
    const lazy=new Set([...closure(report[0]),...closure(reader[0]),...closure(cert[0])]);
    const incremental=[...lazy].filter(f=>!base.has(f)&&/\.m?js$/.test(f)).reduce((n,f)=>n+gzipSync(read(f)).length,0);
    if(incremental>40*1024)throw new Error('WU07A lazy reporting budget exceeded');
    console.log(JSON.stringify({wu07aEssentialDelta:jsGzip-67554,wu07aLazyReportGzip:incremental}));
}
