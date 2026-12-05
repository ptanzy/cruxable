import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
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
