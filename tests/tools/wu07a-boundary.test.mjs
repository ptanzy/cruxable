import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
test('WU07A public build marker gate rejects deliberately contaminated artifact',()=>{
 const root=mkdtempSync(join(tmpdir(),'crx-wu07a-canary-'));
 try{const dist=join(root,'apps/elementary/dist-synthetic');mkdirSync(join(root,'scripts'),{recursive:true});mkdirSync(join(dist,'.vite'),{recursive:true});mkdirSync(join(root,'apps/elementary/src/intelligence'),{recursive:true});writeFileSync(join(root,'apps/elementary/src/intelligence/LearningProgress.tsx'),'');const script=join(root,'scripts/check-auth-build.mjs');copyFileSync(new URL('../../scripts/check-auth-build.mjs',import.meta.url),script);writeFileSync(join(dist,'.vite/manifest.json'),JSON.stringify({'index.html':{file:'entry.js',isEntry:true}}));writeFileSync(join(dist,'entry.js'),'export {};');const run=()=>spawnSync(process.execPath,[script,'--synthetic'],{encoding:'utf8'});assert.equal(run().status,0);writeFileSync(join(dist,'entry.js'),'/* CRUXABLE_PROTECTED_CANARY_V1 */');const bad=run();assert.notEqual(bad.status,0);assert.match(bad.stderr,/Protected Intelligence build contamination/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
