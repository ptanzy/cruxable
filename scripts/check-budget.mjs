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
// Optional WU03 extension: preserve the original fixture-compatible shell gate.
const activity = Object.entries(manifest).find(([id]) => id.endsWith('/number-builder/NumberBuilder.tsx'));
if (!activity && fs.existsSync('apps/elementary/src/number-builder/NumberBuilder.tsx')) throw new Error('Missing Number Builder lazy entry');
if (activity) {
    const lazy = new Set(), seen = new Set();
    function walk(id) {
        if (seen.has(id)) return; seen.add(id);
        const item = manifest[id]; if (!item) throw new Error(`Missing lazy chunk ${id}`);
        lazy.add(item.file); for (const dep of item.imports || []) walk(dep);
    }
    walk(activity[0]);
    if (!activity[1].isDynamicEntry || files.has(activity[1].file)) throw new Error('Number Builder must be lazy');
    let lazyJsGzip = 0;
    for (const f of lazy) if (!files.has(f) && /\.m?js$/.test(f)) lazyJsGzip += gzipSync(fs.readFileSync(path.join(dist,f))).length;
    if (lazyJsGzip >= 100000) throw new Error('Lazy activity JS budget exceeded');
    const approved = JSON.parse(fs.readFileSync('docs/work_units/CRX-POC-WU03/ARTWORK_INPUT_MANIFEST.json','utf8'));
    const images = Object.values(manifest).flatMap(v => [v.file, ...(v.assets || [])]).filter(v => v.endsWith('.webp'));
    const unique = [...new Set(images)];
    const fileFor = name => { const matches = unique.filter(v => path.basename(v).startsWith(`${name}-`));
        // Prefixes can overlap (e.g. boy-thinking does not overlap boy-presenting); require exact Vite source name plus hash.
        if (matches.length !== 1) throw new Error(`Missing or ambiguous artwork: ${name}`);
        return path.join(dist,matches[0]); };
    const size = name => fs.statSync(fileFor(name)).size;
    const all = approved.assets.reduce((sum,a) => { const n = size(path.basename(a.path,'.webp')); if (n !== a.bytes || createHash('sha256').update(fs.readFileSync(fileFor(path.basename(a.path,'.webp')))).digest('hex') !== a.sha256) throw new Error('Artwork integrity mismatch'); return sum+n; },0);
    const routes = { home:size('elementary-hub')+size('duo-waving'), math:size('mathematics-hub')+size('duo-waving')+size('number-builder-thumbnail'), activityBoy:size('workshop')+size('boy-presenting')+size('boy-thinking')+size('boy-thumbs-up')+size('boy-celebrating')+size('girl-celebrating'), activityGirl:size('workshop')+size('girl-presenting')+size('girl-thinking')+size('girl-thumbs-up')+size('girl-celebrating')+size('boy-celebrating') };
    if (unique.length !== approved.assets.length || all !== approved.total_bytes || all > 2000000 || Object.values(routes).some(n=>n>1000000)) throw new Error('Artwork budget exceeded');
    console.log(JSON.stringify({lazyJsGzip, artworkBytes:all, routeArtworkBytes:routes},null,2));
}
