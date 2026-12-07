import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import nodePath from 'node:path';
import { pathToFileURL } from 'node:url';
import { inspectWebP, artworkDirectory, artworkLimits } from '../../tools/context/webp.mjs';
import { allowed, scan, scanRepositoryFile, validateDelivery, sha } from '../../tools/context/core.mjs';
import { verifyContext } from '../../tools/context/export.mjs';
import { lossy, transparent, lossless, withCRLF, corruptFrame, chunk, riff } from './fixtures/webp-fixtures.mjs';
const path = artworkDirectory + 'test-art.webp';
const edit = (factory, fn) => { const b = factory(); fn(b); return b; };
const frame = () => lossy().subarray(12);
const x = () => transparent().subarray(12, 30);
const a = () => transparent().subarray(30, 48);

test('WebP structural validation accepts simple lossy, alpha and lossless, preserves bytes', () => {
    for (const [make, alpha, width, height] of [[lossy, false, 4, 3], [transparent, true, 4, 3], [lossless, true, 4, 3], [withCRLF, false, 8, 8]]) {
        const b = make(), before = Buffer.from(b);
        assert.deepEqual(inspectWebP(b), { width, height, alpha });
        assert.equal(allowed(path), path);
        const files = new Map(); scanRepositoryFile(b, path, files);
        assert.equal(files.get(path), b); assert.deepEqual(b, before);
    }
});
test('WebP path is exact, lowercase, flat and narrow; other media remain forbidden', () => {
    for (const p of ['docs/test.webp', 'apps/secondary/src/assets/artwork/test.webp', artworkDirectory+'Test.webp', artworkDirectory+'test.WEBP', artworkDirectory+'sub/test.webp', artworkDirectory+'test.png', artworkDirectory+'test.gif', artworkDirectory+'test name.webp', artworkDirectory+'con.webp', artworkDirectory+'../test.webp']) assert.throws(() => allowed(p));
    assert.throws(() => scan(lossy(), 'docs/report.md'));
    assert.throws(() => scanRepositoryFile(lossy(), 'docs/test.txt', new Map()));
});
const failures = [
    ['fake image', () => Buffer.from('not webp')],
    ['oversized', () => Buffer.alloc(artworkLimits.bytes+1)],
    ['incorrect RIFF signature', () => edit(lossy, b => b[0]=0)],
    ['trailing data', () => Buffer.concat([lossy(), Buffer.from('x')])],
    ['truncated RIFF', () => lossy().subarray(0,-1)],
    ['oversized chunk', () => edit(lossy, b=>b.writeUInt32LE(0xffffffff,16))],
    ['nonzero pad byte', () => edit(lossless,b=>b[b.length-1]=1)],
    ['zero width', () => edit(lossy,b=>b.writeUInt16LE(0,26))],
    ['oversized side', () => edit(lossy,b=>b.writeUInt16LE(2049,26))],
    ['oversized pixel product', () => edit(lossy,b=>{b.writeUInt16LE(2048,26);b.writeUInt16LE(2048,28);})],
    ['VP8 interframe', () => edit(lossy,b=>b[20]|=1)],
    ['VP8 invisible frame', () => edit(lossy,b=>b[20]&=~16)],
    ['VP8 invalid signature', () => edit(lossy,b=>b[23]=0)],
    ['VP8 scaling', () => edit(lossy,b=>b[27]|=0x80)],
    ['VP8 impossible partition length', () => edit(lossy,b=>b[22]=0xff)],
    ['VP8L unsupported version', () => edit(lossless,b=>b[24]|=0x20)],
    ['VP8X animation flag', () => edit(transparent,b=>b[20]|=2)],
    ['VP8X ICC flag', () => edit(transparent,b=>b[20]|=32)],
    ['VP8X EXIF flag', () => edit(transparent,b=>b[20]|=8)],
    ['VP8X XMP flag', () => edit(transparent,b=>b[20]|=4)],
    ['VP8X reserved flag', () => edit(transparent,b=>b[20]|=128)],
    ['VP8X reserved byte', () => edit(transparent,b=>b[21]=1)],
    ['VP8X wrong canvas size', () => edit(transparent,b=>b[24]=6)],
    ['VP8X alpha mismatch', () => edit(transparent,b=>b[20]=0)],
    ['alpha unsupported compression', () => edit(transparent,b=>b[38]=2)],
    ['alpha reserved bits', () => edit(transparent,b=>b[38]|=128)],
    ['alpha wrong uncompressed size', () => edit(transparent,b=>b[38]=0)],
    ['ALPH without VP8X', () => riff(a(), frame())],
    ['ALPH after image', () => riff(x(), frame(), a())],
    ['duplicate image', () => riff(frame(), frame())],
    ['duplicate VP8X', () => riff(x(), x(), frame())],
    ...['EXIF','XMP ','ICCP','ANIM','ANMF','JUNK'].map(tag=>[tag+' chunk',()=>riff(frame(),chunk(tag,Buffer.from('x')))]),
];
for (const [name, make] of failures) test('reject WebP '+name,()=>assert.throws(()=>inspectWebP(make()),/Invalid static WebP/));

test('compressed bytes still require actual decoding after structural acceptance', () => assert.deepEqual(inspectWebP(corruptFrame()), {width:4,height:3,alpha:false}));
test('binary secret heuristic remains active and does not echo the marker', () => {
    const payload = Buffer.concat([lossy().subarray(20),Buffer.from('-----BEGIN ' + 'PRIVATE KEY-----')]);
    const image=riff(chunk('VP8 ',payload));
    assert.throws(()=>scanRepositoryFile(image,path,new Map()), e=>/Potential secret/.test(e.message)&&!e.message.includes('PRIVATE KEY'));
});
function entriesFor(b, p = path) {
    const files = new Map([['README.md',Buffer.from('review')],['reports/test.md',Buffer.from('test')],['reports/accept.md',Buffer.from('pending')],['replacement_files/'+p,b]]);
    const m = {schemaVersion:1,archiveType:'delivery',workUnit:'CRX-POC-WU03',revision:1,baselineCommit:'a'.repeat(40),files:[{path:p,operation:'add',expectedOldSha256:null,replacementSha256:sha(b)}],scope:[artworkDirectory],reportHashes:Object.fromEntries([...files].filter(([p])=>!p.startsWith('replacement_files/')).map(([p,b])=>[p,sha(b)])),testReport:'reports/test.md',acceptanceReport:'reports/accept.md',manualAcceptancePending:true,commitPerformed:false};
    files.set('DELIVERY_MANIFEST.json',Buffer.from(JSON.stringify(m)));return {files,m};
}
const options={workUnit:'CRX-POC-WU03',revision:1,scopes:[artworkDirectory]};
const save=(files,m)=>files.set('DELIVERY_MANIFEST.json',Buffer.from(JSON.stringify(m)));
test('delivery rejects wrong scope, undeclared artwork and wrong hash before decoding',()=>{
    let {files,m}=entriesFor(lossy()); assert.throws(()=>validateDelivery(files,{...options,scopes:['docs/']}),/scope/);
    files.set('replacement_files/'+artworkDirectory+'extra.webp',lossy());assert.throws(()=>validateDelivery(files,options),/Unexpected archive entry/);
    ({files,m}=entriesFor(lossy()));m.files[0].replacementSha256='0'.repeat(64);save(files,m);assert.throws(()=>validateDelivery(files,options),/hash/);
    ({files,m}=entriesFor(lossy()));files.delete('replacement_files/'+path);assert.throws(()=>validateDelivery(files,options),/hash/);
});
test('delivery rejects artwork mixed with Git attribute changes',()=>{
    const {files,m}=entriesFor(lossy());m.files.push({path:'.gitattributes',operation:'add',expectedOldSha256:null,replacementSha256:'0'.repeat(64)});m.scope.push('.gitattributes');save(files,m);assert.throws(()=>validateDelivery(files,{...options,scopes:[...options.scopes,'.gitattributes']}),/separate deliveries/);
});
test('context rejects undeclared, corrupt, forbidden and planning binary payloads before decoding',()=>{
    const make=(p,b,mode='focused')=>{const m={schemaVersion:1,archiveType:'work-unit-context',baselineCommit:'a'.repeat(40),validationScope:mode,dirtyPaths:[],resolvedFiles:[p],missingRequired:[],fileHashes:{[p]:sha(b)}};return new Map([[p,b],['CONTEXT_MANIFEST.json',Buffer.from(JSON.stringify(m))]]);};
    let e=make(path,lossy(),'planning');assert.throws(()=>verifyContext(e),/Planning/);
    e=make(path,Buffer.from('broken'));assert.throws(()=>verifyContext(e),/Invalid static WebP/);
    e=make('docs/image.webp',lossy());assert.throws(()=>verifyContext(e),/Unapproved/);
    e=make(path,lossy());e.set(artworkDirectory+'extra.webp',lossy());assert.throws(()=>verifyContext(e),/inventory/);
});

// Isolated copy with no installed browser dependency: fail closed, not header-only.
test('decoder unavailability blocks artwork and never blocks text-only operations', async t => {
    const dir=fs.mkdtempSync(nodePath.join(os.tmpdir(),'crx-no-decoder-'));
    t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
    for(const name of ['webp.mjs','webp-decode.mjs'])fs.copyFileSync(new URL('../../tools/context/'+name,import.meta.url),nodePath.join(dir,name));
    const isolated=await import(pathToFileURL(nodePath.join(dir,'webp.mjs')).href);
    assert.doesNotThrow(()=>isolated.decodeArtwork(new Map()));
    assert.throws(()=>isolated.decodeArtwork(new Map([[path,lossy()]])),/decode failed or decoder unavailable/);
});
