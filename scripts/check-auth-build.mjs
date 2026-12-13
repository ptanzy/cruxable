import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

function build(folder) {
  const root = resolve(fileURLToPath(new URL('../apps/elementary/', import.meta.url)), folder);
  const read = (file) => {
    const path = resolve(root, file);
    if (!path.startsWith(root + sep)) throw new Error('Invalid authentication artifact path');
    return readFileSync(path);
  };
  return { root, read, manifest: JSON.parse(read('.vite/manifest.json')) };
}

function closure(manifest, entry, onlyJs = false) {
  const seen = new Set();
  const files = new Set();
  function visit(id) {
    if (seen.has(id)) return;
    seen.add(id);
    const chunk = manifest[id];
    if (!chunk) throw new Error('Missing build entry');
    for (const file of [chunk.file, ...(chunk.css ?? []), ...(chunk.assets ?? [])]) {
      if (!onlyJs || /\.m?js$/.test(file)) files.add(file);
    }
    for (const dependency of chunk.imports ?? []) visit(dependency);
  }
  visit(entry);
  return files;
}

const providerEndpoint = /(?:identitytoolkit|securetoken)\.googleapis\.com/;
const synthetic = process.argv.includes('--synthetic');
const { root, read, manifest } = build(synthetic ? 'dist-synthetic' : 'dist');
// Protect the public build boundary. This is a marker/path gate plus graph
// checks, not proof that arbitrary obfuscated private code is absent.
if(existsSync(resolve(root,'../src/intelligence/LearningProgress.tsx'))){
    const marker=/(?:CRUXABLE_PROTECTED_CANARY_V1|cruxable\.local\/intelligence|(?:^|[\/\\])cruxable-intelligence(?:[\/\\]|$)|fixture-grant-[0-9]+)/;
    for(const id of Object.keys(manifest))if(marker.test(id))throw new Error('Protected Intelligence manifest contamination');
    for(const file of readdirSync(root,{recursive:true,withFileTypes:true})){
        if(file.isSymbolicLink())throw new Error('Unexpected linked build artifact');
        if(file.isFile()){
            const full=resolve(file.parentPath??file.path,file.name);
            if(!full.startsWith(root+sep)||marker.test(full)||marker.test(readFileSync(full).toString('utf8')))throw new Error('Protected Intelligence build contamination');
        }
    }
    console.log('WU07A protected-source marker check passed');
}
const providerChunks = Object.values(manifest).filter(chunk =>
  /\.m?js$/.test(chunk.file) && providerEndpoint.test(read(chunk.file).toString()));
if (synthetic) {
  if (providerChunks.length || Object.keys(manifest).some(id => id.endsWith('/adult-auth/firebase.ts'))) {
    throw new Error('Firebase was emitted in the synthetic Playwright build');
  }
  console.log('Synthetic build contains no Firebase entry or provider code');
} else {
  checkManualBuild();
}

function checkManualBuild() {
  const [entry, shell] = Object.entries(manifest).find(([, chunk]) => chunk.isEntry) ?? [];
  const [sdk, sdkChunk] = Object.entries(manifest).find(([id]) => id.endsWith('/adult-auth/firebase.ts')) ?? [];
  if (!entry || !sdk || !sdkChunk.isDynamicEntry || !shell.dynamicImports?.includes(sdk)) {
    throw new Error('Firebase must be a lazy Account Center entry of the unified application');
  }
  const initial = closure(manifest, entry);
  if (initial.has(sdkChunk.file) || providerChunks.length !== 1 || providerChunks[0].file !== sdkChunk.file ||
      Object.values(manifest).some(chunk => chunk.imports?.includes(sdk))) {
    throw new Error('Firebase code appeared outside the Account Center entry');
  }
  const authFiles = [...closure(manifest, sdk, true)].filter(file => !initial.has(file));
  const firebaseAdditionalJs = authFiles.reduce((total, file) => {
    const bytes = read(file);
    return { raw: total.raw + bytes.length, gzip: total.gzip + gzipSync(bytes).length };
  }, { raw: 0, gzip: 0 });
  if (firebaseAdditionalJs.gzip >= 100000) throw new Error('Firebase lazy JS budget exceeded');
  console.log(JSON.stringify({ firebaseAdditionalJs, initialFirebaseBytes: 0 }));
}
