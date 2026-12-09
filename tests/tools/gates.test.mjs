import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { validateWorkspaceInputs } from '../../tools/context/export.mjs';
const scripts = fileURLToPath(new URL('../../scripts/', import.meta.url));
function temp(t) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'crx-gate-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; }
function write(root, p, content) { const f = path.join(root, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); }
const run = (root, script) => spawnSync(process.execPath, [path.join(scripts, script)], { cwd: root, encoding: 'utf8' });
test('budget passes small manifest and rejects oversized essential asset', t => { const root = temp(t); const dir = 'apps/elementary/dist/'; write(root, dir + '.vite/manifest.json', JSON.stringify({ 'index.html': { file: 'assets/main.js', isEntry: true, css: ['assets/main.css'] } })); write(root, dir + 'index.html', '<html>'); write(root, dir + 'assets/main.js', 'export {};'); write(root, dir + 'assets/main.css', 'body{}'); assert.equal(run(root, 'check-budget.mjs').status, 0); write(root, dir + 'assets/main.css', Buffer.alloc(1000000)); assert.notEqual(run(root, 'check-budget.mjs').status, 0); });
test('license gate accepts permissive fixture and blocks unknown and missing notice', t => { const root = temp(t); const record = { version: '1.0.0', license: 'MIT' }; write(root, 'package-lock.json', JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/example': record } })); write(root, 'node_modules/example/package.json', JSON.stringify(record)); write(root, 'node_modules/example/LICENSE', 'Synthetic license notice, not actual library'); assert.equal(run(root, 'check-licenses.mjs').status, 0); fs.unlinkSync(path.join(root, 'node_modules/example/LICENSE')); assert.notEqual(run(root, 'check-licenses.mjs').status, 0); record.license = 'UNKNOWN'; write(root, 'package-lock.json', JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/example': record } })); assert.notEqual(run(root, 'check-licenses.mjs').status, 0); });
test('workspace closure check rejects missing lock record and missing dependency', () => { const root = { name: 'cruxable', version: '1.0.0', devDependencies: { tool: '1.0.0' } }; const lock = { lockfileVersion: 3, packages: { '': root, 'node_modules/tool': { version: '1.0.0' } } }; const all = ['package.json', 'package-lock.json']; const bytes = p => Buffer.from(JSON.stringify(p === 'package.json' ? root : lock)); validateWorkspaceInputs(all, bytes); delete lock.packages['node_modules/tool']; assert.throws(() => validateWorkspaceInputs(all, bytes), /Missing locked dependency/); delete lock.packages['']; assert.throws(() => validateWorkspaceInputs(all, bytes), /Missing or stale/); });

test('WU03 budget requires lazy entry and exact emitted artwork, rejects missing or altered assets', t => {
    const root = temp(t), dist='apps/elementary/dist/', id='src/number-builder/NumberBuilder.tsx';
    const names=['elementary-hub','mathematics-hub','duo-waving','workshop','number-builder-thumbnail',...['boy','girl'].flatMap(g=>['presenting','thinking','thumbs-up','celebrating'].map(p=>`${g}-${p}`))];
    const b=Buffer.from('synthetic byte inventory fixture');
    const files=names.map(n=>`assets/${n}-fixture.webp`);
    const manifest={'index.html':{file:'assets/main.js',isEntry:true},[id]:{file:'assets/activity.js',isDynamicEntry:true,assets:files}};
    write(root,'apps/elementary/src/number-builder/NumberBuilder.tsx','export {};');write(root,dist+'index.html','<html>');write(root,dist+'assets/main.js','export {};');write(root,dist+'assets/activity.js','export {};');
    for(const f of files)write(root,dist+f,b);
    write(root,'docs/work_units/CRX-POC-WU03/ARTWORK_INPUT_MANIFEST.json',JSON.stringify({total_bytes:b.length*names.length,assets:names.map(n=>({path:`Artwork_Input/${n}.webp`,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')}))}));
    const put=()=>write(root,dist+'.vite/manifest.json',JSON.stringify(manifest));put();assert.equal(run(root,'check-budget.mjs').status,0);
    write(root,dist+files[0],Buffer.alloc(b.length));assert.notEqual(run(root,'check-budget.mjs').status,0);write(root,dist+files[0],b);
    manifest[id].isDynamicEntry=false;put();assert.notEqual(run(root,'check-budget.mjs').status,0);delete manifest[id];put();assert.notEqual(run(root,'check-budget.mjs').status,0);
});

test('WU04 exact route closures, transitive lazy chunks, approved 17 assets, fail closed on additions and wrong routes',t=>{
    const root=temp(t),dist='apps/elementary/dist/',b=Buffer.from('synthetic WU04 byte inventory');const hash=createHash('sha256').update(b).digest('hex');
    const guides=['boy','girl'].flatMap(g=>['presenting','thinking','thumbs-up','celebrating'].map(p=>`${g}-${p}`));const old=['elementary-hub','mathematics-hub','duo-waving','workshop','number-builder-thumbnail',...guides],added=['factory-environment','factory-build-thumbnail','factory-break-thumbnail','make-ten-thumbnail'];
    const art=n=>`assets/${n}-fixture.webp`,list=names=>names.map(art),inventory=names=>({total_bytes:b.length*names.length,assets:names.map(n=>({path:`Artwork_Input/${n}.webp`,bytes:b.length,sha256:hash}))});
    for(const n of [...old,...added])write(root,dist+art(n),b);
    write(root,'docs/work_units/CRX-POC-WU03/ARTWORK_INPUT_MANIFEST.json',JSON.stringify(inventory(old)));write(root,'docs/work_units/CRX-POC-WU04/ARTWORK_APPROVAL.json',JSON.stringify(inventory(added)));
    const entries={home:'src/HomeHub.tsx',math:'src/MathHub.tsx',numberBuilder:'src/number-builder/NumberBuilder.tsx',factoryBuild:'src/factory-build/FactoryBuild.tsx',factoryBreak:'src/factory-break/FactoryBreak.tsx',makeTen:'src/make-ten/MakeTen.tsx'};
    const manifest={'index.html':{file:'assets/main.js',isEntry:true},'_guides.js':{file:'assets/guides.js',assets:list(guides)},'_factory.js':{file:'assets/factory.js',assets:list(['factory-environment']),imports:['_guides.js']}};
    const routeArts={home:['elementary-hub','duo-waving'],math:['mathematics-hub','duo-waving','number-builder-thumbnail',...added.slice(1)],numberBuilder:['workshop'],factoryBuild:[],factoryBreak:[],makeTen:[]};
    for(const [name,id] of Object.entries(entries)){manifest[id]={file:`assets/${name}.js`,isDynamicEntry:true,assets:list(routeArts[name]),imports:name==='numberBuilder'||name==='makeTen'?['_guides.js']:name.startsWith('factory')?['_factory.js']:[]};write(root,`apps/elementary/${id}`,'export {};');}
    for(const v of Object.values(manifest))write(root,dist+v.file,'export {};');write(root,dist+'index.html','<html>');const put=()=>write(root,dist+'.vite/manifest.json',JSON.stringify(manifest));put();assert.equal(run(root,'check-budget.mjs').status,0);
    const changed=dist+art('factory-environment');write(root,changed,Buffer.alloc(b.length));assert.notEqual(run(root,'check-budget.mjs').status,0);write(root,changed,b);
    write(root,dist+art('rogue'),b);assert.notEqual(run(root,'check-budget.mjs').status,0);fs.unlinkSync(path.join(root,dist+art('rogue')));
    manifest[entries.makeTen].assets.push(art('factory-environment'));put();assert.notEqual(run(root,'check-budget.mjs').status,0);manifest[entries.makeTen].assets.pop();put();
    manifest['index.html'].imports=['_factory.js'];put();assert.notEqual(run(root,'check-budget.mjs').status,0);delete manifest['index.html'].imports;
    const lazyFile=dist+'assets/guides.js';let seed=1;const large=Buffer.alloc(250000);for(let i=0;i<large.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;large[i]=seed>>>24;}write(root,lazyFile,large);put();assert.notEqual(run(root,'check-budget.mjs').status,0);write(root,lazyFile,'export {};');
    delete manifest[entries.factoryBreak];put();assert.notEqual(run(root,'check-budget.mjs').status,0);
});

test('WU05 exact 22 source and emitted assets, seven activities, route-specific closures and missing-route rejection',t=>{
 const root=temp(t),dist='apps/elementary/dist/',src='apps/elementary/src/assets/artwork/',b=Buffer.from('synthetic WU05 inventory'),hash=createHash('sha256').update(b).digest('hex');
 const guides=['boy','girl'].flatMap(g=>['presenting','thinking','thumbs-up','celebrating'].map(p=>`${g}-${p}`));const old=['elementary-hub','mathematics-hub','duo-waving','workshop','number-builder-thumbnail',...guides],w4=['factory-environment','factory-build-thumbnail','factory-break-thumbnail','make-ten-thumbnail'],w5=['number-jump-environment','number-explorer-environment','number-jump-thumbnail','balance-it-thumbnail','number-explorer-thumbnail'];
 const art=n=>`assets/${n}-fixture.webp`,list=names=>names.map(art),inventory=names=>({total_bytes:b.length*names.length,assets:names.map(n=>({path:`Artwork_Input/${n}.webp`,bytes:b.length,sha256:hash}))});
 for(const n of [...old,...w4,...w5]){write(root,dist+art(n),b);write(root,src+n+'.webp',b);}
 for(const [unit,file,names] of [['03','ARTWORK_INPUT_MANIFEST',old],['04','ARTWORK_APPROVAL',w4],['05','ARTWORK_APPROVAL',w5]])write(root,`docs/work_units/CRX-POC-WU${unit}/${file}.json`,JSON.stringify(inventory(names)));
 const entries={home:'src/HomeHub.tsx',math:'src/MathHub.tsx',numberBuilder:'src/number-builder/NumberBuilder.tsx',factoryBuild:'src/factory-build/FactoryBuild.tsx',factoryBreak:'src/factory-break/FactoryBreak.tsx',makeTen:'src/make-ten/MakeTen.tsx',numberJump:'src/number-jump/NumberJump.tsx',balanceIt:'src/balance-it/BalanceIt.tsx',numberExplorer:'src/number-explorer/NumberExplorer.tsx'};
 const manifest={'index.html':{file:'assets/main.js',isEntry:true},'_guides.js':{file:'assets/guides.js',assets:list(guides)}};const routeArts={home:['elementary-hub','duo-waving'],math:['mathematics-hub','duo-waving','number-builder-thumbnail',...w4.slice(1),...w5.slice(2)],numberBuilder:['workshop'],factoryBuild:['factory-environment'],factoryBreak:['factory-environment'],makeTen:[],numberJump:['number-jump-environment'],balanceIt:['workshop'],numberExplorer:['number-explorer-environment']};
 for(const [name,id] of Object.entries(entries)){manifest[id]={file:`assets/${name}.js`,isDynamicEntry:true,assets:list(routeArts[name]),imports:['home','math'].includes(name)?[]:['_guides.js']};write(root,`apps/elementary/${id}`,'export {};');}
 for(const v of Object.values(manifest))write(root,dist+v.file,'export {};');write(root,dist+'index.html','<html>');const put=()=>write(root,dist+'.vite/manifest.json',JSON.stringify(manifest));put();assert.equal(run(root,'check-budget.mjs').status,0);
 write(root,src+'rogue.webp',b);assert.notEqual(run(root,'check-budget.mjs').status,0);fs.unlinkSync(path.join(root,src+'rogue.webp'));
 write(root,src+'workshop.webp',Buffer.alloc(b.length));assert.notEqual(run(root,'check-budget.mjs').status,0);write(root,src+'workshop.webp',b);
 manifest[entries.balanceIt].assets=list(['factory-environment']);put();assert.notEqual(run(root,'check-budget.mjs').status,0);manifest[entries.balanceIt].assets=list(['workshop']);put();assert.equal(run(root,'check-budget.mjs').status,0);
 delete manifest[entries.numberExplorer];put();assert.notEqual(run(root,'check-budget.mjs').status,0);
});
