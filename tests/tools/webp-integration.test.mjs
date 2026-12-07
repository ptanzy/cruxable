// These tests deliberately fail if the pinned browser or its sandbox is unavailable.
// Never skip the decoding gate or fall back to header-only validation.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import yazl from 'yazl';
import { applyDelivery, git, sha, tree, validateDelivery, verifyTracked } from '../../tools/context/core.mjs';
import { buildContext, scratchVerify } from '../../tools/context/export.mjs';
import { readZip, writeZip } from '../../tools/context/archive.mjs';
import { artworkDirectory, decodeArtwork } from '../../tools/context/webp.mjs';
import { lossy, transparent, lossless, withCRLF, corruptFrame } from './fixtures/webp-fixtures.mjs';
const asset = artworkDirectory+'test-art.webp';
const workUnit = 'CRX-POC-WU03';
const opts = {workUnit,revision:1,scopes:[artworkDirectory],applying:false};
function put(root,p,b) { const dest=path.join(root,p);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,b); }
const commit = root=>{git(root,['add','--all']);git(root,['commit','-qm','synthetic fixture']);};
function repoFixture(t, attr=true, old=null) {
    const root=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'crx-webp-')));
    t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
    git(root,['init','-q']);git(root,['config','user.name','Fixture']);git(root,['config','user.email','fixture@example.invalid']);git(root,['config','core.autocrlf','true']);
    put(root,'.gitignore','.exchange/\n');put(root,'README.md','synthetic fixture\n');
    if(attr) put(root,'.gitattributes',artworkDirectory+'*.webp -text -diff -merge\n');
    if(old) put(root,asset,old);
    commit(root);return root;
}
function delivery(root,operation,old,next) {
    const entries=new Map([['README.md',Buffer.from('review')],['reports/test.md',Buffer.from('tests')],['reports/accept.md',Buffer.from('pending')]]);
    const m={schemaVersion:1,archiveType:'delivery',workUnit,revision:1,baselineCommit:tree(root).head,scope:[artworkDirectory],files:[{path:asset,operation,expectedOldSha256:old?sha(old):null,replacementSha256:next?sha(next):null}],reportHashes:Object.fromEntries([...entries].map(([p,b])=>[p,sha(b)])),testReport:'reports/test.md',acceptanceReport:'reports/accept.md',manualAcceptancePending:true,commitPerformed:false};
    if(next) entries.set('replacement_files/'+asset,next);
    entries.set('DELIVERY_MANIFEST.json',Buffer.from(JSON.stringify(m)));return entries;
}
const clean=root=>assert.equal(git(root,['status','--porcelain']).length,0);

test('sandboxed decoder fully decodes actual synthetic lossy, alpha and lossless images',()=>{
    decodeArtwork(new Map([[asset,lossy()],[artworkDirectory+'alpha.webp',transparent()],[artworkDirectory+'lossless.webp',lossless()],[artworkDirectory+'crlf.webp',withCRLF()]]));
});
test('decoder rejects corrupt compressed bitstream despite valid structure; validation and preview fail closed',t=>{
    const root=repoFixture(t);const e=delivery(root,'add',null,corruptFrame());
    assert.throws(()=>validateDelivery(e,opts),/decode failed/);
    assert.throws(()=>applyDelivery(root,e,opts),/decode failed/);clean(root);assert.ok(!fs.existsSync(path.join(root,asset)));
});
test('real ZIP, preview, apply, canonical commit and exact raw WebP bytes with autocrlf',async t=>{
    const root=repoFixture(t);const b=withCRLF();assert.ok(b.includes(Buffer.from('\r\n')));
    const e=delivery(root,'add',null,b);fs.mkdirSync(path.join(root,'.exchange'));
    const zip=path.join(root,'.exchange','test.zip');await writeZip(zip,e);const read=await readZip(zip);
    assert.deepEqual(read.get('replacement_files/'+asset),b);
    const index=git(root,['ls-files','-s','-z']);applyDelivery(root,read,opts);clean(root);assert.ok(!fs.existsSync(path.join(root,asset)));
    applyDelivery(root,read,{...opts,applying:true});assert.deepEqual(fs.readFileSync(path.join(root,asset)),b);assert.deepEqual(git(root,['ls-files','-s','-z']),index);
    commit(root);const tracked=tree(root).files.get(asset);assert.deepEqual(verifyTracked(root,asset,tracked).canonical,b);clean(root);
});
test('binary replacement rollback restores original bytes, index and baseline',t=>{
    const old=withCRLF(),root=repoFixture(t,true,old),e=delivery(root,'modify',old,transparent());const index=git(root,['ls-files','-s','-z']);
    assert.throws(()=>applyDelivery(root,e,{...opts,applying:true},stage=>{if(stage==='after')throw new Error('synthetic rollback fault');}),/synthetic rollback fault/);
    assert.deepEqual(fs.readFileSync(path.join(root,asset)),old);assert.deepEqual(git(root,['ls-files','-s','-z']),index);clean(root);
    applyDelivery(root,e,{...opts,applying:true});assert.deepEqual(fs.readFileSync(path.join(root,asset)),transparent());
});
test('binary deletion requires explicit authorization and rollback restores exact bytes',t=>{
    const old=lossless(),root=repoFixture(t,true,old),e=delivery(root,'delete',old,null);
    applyDelivery(root,e,opts);clean(root);assert.throws(()=>applyDelivery(root,e,{...opts,applying:true}),/Deletion/);clean(root);
    assert.throws(()=>applyDelivery(root,e,{...opts,applying:true,allowDelete:true},stage=>{if(stage==='after')throw new Error('synthetic delete fault');}),/synthetic delete fault/);assert.deepEqual(fs.readFileSync(path.join(root,asset)),old);clean(root);
    applyDelivery(root,e,{...opts,applying:true,allowDelete:true});assert.ok(!fs.existsSync(path.join(root,asset)));
});
test('missing binary attributes, text conversion and custom filters fail without changes',t=>{
    const root=repoFixture(t,false),e=delivery(root,'add',null,lossy());
    assert.throws(()=>applyDelivery(root,e,{...opts,applying:true}),/binary Git attributes/);clean(root);
    put(root,'.gitattributes',artworkDirectory+'*.webp -text filter=unsafe\n');commit(root);
    assert.throws(()=>applyDelivery(root,delivery(root,'add',null,lossy()),opts),/Unsupported Git attribute/);clean(root);
});
test('context verifies exact WebP hashes, round trips and decodes; planning omits artwork',async t=>{
    const b=withCRLF(),root=repoFixture(t,true,b);
    const required=['AGENTS.md','ARCHITECTURE.md','PROJECT_STATE.md','docs/governance/a.md','docs/architecture/a.md','docs/state/a.md','docs/milestones/POC/a.md','docs/templates/a.md','docs/master/MASTER_MODULE_REGISTER.md','docs/master/MASTER_DEPENDENCY_MAP.md','docs/master/MASTER_ROADMAP.md','docs/master/MODULE_INDEX.json','docs/master/FRAMEWORK_DECISIONS.md','docs/work_units/'+workUnit+'/WORK_REQUEST.md'];
    for(const p of required)put(root,p,p.endsWith('.json')?'{}\n':'fixture\n');
    for(const p of ['tsconfig.json','apps/elementary/index.html','apps/elementary/src/main.tsx','tools/context/cli.mjs','vitest.config.ts','playwright.config.ts'])put(root,p,p.endsWith('.json')?'{}\n':'fixture\n');
    const packages={'':{name:'root',version:'1.0.0'},'apps/elementary':{name:'@fixture/app',version:'1.0.0'},'packages/ui':{name:'@fixture/ui',version:'1.0.0'}};
    for(const [p,v] of Object.entries(packages))put(root,(p?p+'/':'')+'package.json',JSON.stringify(v)+'\n');
    put(root,'package-lock.json',JSON.stringify({lockfileVersion:3,packages:{...packages,'node_modules/@fixture/app':{link:true,resolved:'apps/elementary'},'node_modules/@fixture/ui':{link:true,resolved:'packages/ui'}}})+'\n');commit(root);
    assert.ok(!buildContext(root,{workUnit,mode:'planning'}).has(asset));
    const e=buildContext(root,{workUnit,mode:'focused'});assert.deepEqual(e.get(asset),b);
    fs.mkdirSync(path.join(root,'.exchange'));const zip=path.join(root,'.exchange','context.zip');await writeZip(zip,e);const m=scratchVerify(await readZip(zip));assert.equal(m.fileHashes[asset],sha(b));
    const changed=new Map(e);changed.set(asset,lossy());assert.throws(()=>scratchVerify(changed),/Context hash mismatch/);clean(root);
});
test('archive writer and extracted reader reject oversized WebP before decoding',async t=>{
    const root=repoFixture(t);const temp=path.join(root,'.exchange');fs.mkdirSync(temp);
    const big=Buffer.alloc(512*1024+1);const target=path.join(temp,'oversize.zip');
    await assert.rejects(writeZip(target,new Map([[asset,big]])),/Archive limit/);assert.ok(!fs.existsSync(target));
    const raw=new yazl.ZipFile();const done=pipeline(raw.outputStream,fs.createWriteStream(target));raw.addBuffer(big,asset);raw.end();await done;
    await assert.rejects(readZip(target),/ZIP size limit/);fs.unlinkSync(target);
    put(temp,'replacement_files/'+asset,big);
    const {readExtracted}=await import('../../tools/context/bootstrap.mjs');assert.throws(()=>readExtracted(temp),/Invalid extracted entry/);
});

test('ancestor Git attribute change with tracked artwork is refused at preview',t=>{
    const root=repoFixture(t,true,lossy()),p='.gitattributes';const old=fs.readFileSync(path.join(root,p));const next=Buffer.from(artworkDirectory+'*.webp text eol=lf\n');
    const e=delivery(root,'delete',lossy(),null),m=JSON.parse(e.get('DELIVERY_MANIFEST.json'));
    m.scope=[p];m.files=[{path:p,operation:'modify',expectedOldSha256:sha(old),replacementSha256:sha(next)}];e.set('replacement_files/'+p,next);e.set('DELIVERY_MANIFEST.json',Buffer.from(JSON.stringify(m)));
    assert.throws(()=>applyDelivery(root,e,{...opts,scopes:[p]}),/separate policy review/);clean(root);
});
test('oversized tracked artwork is refused before loading canonical or raw bytes',t=>{
    const root=repoFixture(t,true,Buffer.alloc(512*1024+1));
    assert.throws(()=>verifyTracked(root,asset,tree(root).files.get(asset)),/Oversize tracked artwork/);
});
