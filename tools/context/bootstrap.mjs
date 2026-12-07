// First delivery only: explicitly reviewed, already extracted package, no npm dependencies.
// Run from the clean target repository. Do not execute directly from untrusted archives.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { applyDelivery, ensure, limits, portable, repo } from './core.mjs';
import { artworkLimits } from './webp.mjs';
export function readExtracted(directory) {
    const root = fs.realpathSync(directory);
    ensure(fs.lstatSync(directory).isDirectory() && !fs.lstatSync(directory).isSymbolicLink(), 'Unsafe delivery folder');
    const entries = new Map();
    let total = 0;
    function walk(dir, rel = '') { for (const name of fs.readdirSync(dir)) {
        const p = rel ? rel + '/' + name : name;
        portable(p);
        const target = path.join(dir, name);
        const stat = fs.lstatSync(target);
        ensure(!stat.isSymbolicLink() && fs.realpathSync(target) === target, `Unsafe extracted path: ${p}`);
        if (stat.isDirectory()) {
            walk(target, p);
            continue;
        }
        ensure(stat.isFile() && stat.nlink === 1 && stat.size <= (/\.webp$/i.test(p) ? artworkLimits.bytes : limits.file) && entries.size < limits.entries, 'Invalid extracted entry');
        const bytes = fs.readFileSync(target);
        total += bytes.length;
        ensure(total <= limits.total, 'Delivery size limit');
        entries.set(p, bytes);
    } }
    walk(root);
    return entries;
}
function main() { const { values: v } = parseArgs({ options: { delivery: { type: 'string' }, 'work-unit': { type: 'string' }, revision: { type: 'string' }, scope: { type: 'string', multiple: true }, apply: { type: 'boolean' }, 'allow-delete': { type: 'boolean' } }, strict: true }); ensure(v.delivery && v['work-unit'] && /^[1-9]\d*$/.test(v.revision ?? '') && v.scope?.length, 'Required: --delivery DIR --work-unit ID --revision N --scope PATH (repeat) [--apply]'); const root = repo(); const dir = fs.realpathSync(v.delivery); const rel = path.relative(root, dir); ensure(rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel), 'Extract delivery outside repository'); const manifest = applyDelivery(root, readExtracted(dir), { workUnit: v['work-unit'], revision: Number(v.revision), scopes: v.scope, applying: !!v.apply, allowDelete: !!v['allow-delete'] }); for (const f of manifest.files)
    console.log(`${f.operation.toUpperCase()} ${f.path}`); console.log(v.apply ? 'Applied; review changes before installing dependencies.' : 'Preview only.'); }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try {
        main();
    }
    catch (e) {
        console.error('Blocked: ' + e.message);
        process.exitCode = 1;
    }
}
