import fs from 'node:fs';
import path from 'node:path';
const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
if (lock.lockfileVersion !== 3 || !lock.packages)
    throw new Error('Expected npm lockfile v3');
const allowed = new Set(['MIT', 'ISC', 'BSD-2-Clause', 'BSD-3-Clause', 'Apache-2.0', '0BSD', 'CC0-1.0', 'BlueOak-1.0.0', 'Python-2.0', 'Unicode-3.0', 'Unlicense']);
// Conservatively require every license token in any compound expression to be approved.
const ok = license => typeof license === 'string' && license.replace(/[()]/g, '').split(/\s+(?:AND|OR)\s+/).every(x => allowed.has(x.trim()));
const readMeta = p => fs.existsSync(path.join(p, 'package.json')) ? JSON.parse(fs.readFileSync(path.join(p, 'package.json'), 'utf8')) : null;
const noticeNames = p => fs.readdirSync(p).filter(n => /^(?:licen[cs]e|notice|copying)(?:[. _-].*)?$/i.test(n) && fs.statSync(path.join(p, n)).isFile());
const esbuildName = p => p.match(/(?:^|\/)node_modules\/(@esbuild\/[a-z0-9-]+)$/)?.[1];
// Official platform binaries ship separately from the JS wrapper. Inherit only
// from an installed, same-version MIT esbuild whose exact optional dependency
// resolves to this binary in the lockfile. Never waive arbitrary missing notices.
function esbuildEvidence(p, record, meta) {
    const name = esbuildName(p);
    if (!name || record.optional !== true || record.dev !== true || meta.name !== name || meta.version !== record.version || (record.license || meta.license) !== 'MIT' || meta.license !== 'MIT') return null;
    for (const [parent, entry] of Object.entries(lock.packages)) {
        if (!/(?:^|\/)node_modules\/esbuild$/.test(parent) || entry.link || entry.dev !== true || entry.version !== record.version || entry.optionalDependencies?.[name] !== record.version) continue;
        // Resolve from the wrapper's node_modules, then ascend npm nesting.
        let base = parent;
        let resolved;
        while (true) {
            const candidate = `${base ? base + '/' : ''}node_modules/${name}`;
            if (Object.hasOwn(lock.packages, candidate)) { resolved = candidate; break; }
            if (!base) break;
            const i = base.lastIndexOf('/node_modules/');
            base = i >= 0 ? base.slice(0, i) : '';
        }
        if (resolved !== p) continue;
        const pm = readMeta(parent);
        if (!pm || pm.name !== 'esbuild' || pm.version !== record.version || pm.license !== 'MIT' || (entry.license || pm.license) !== 'MIT' || pm.optionalDependencies?.[name] !== record.version) continue;
        const files = noticeNames(parent).filter(n => /^(?:licen[cs]e|copying)(?:[. _-].*)?$/i.test(n) && fs.readFileSync(path.join(parent, n), 'utf8').trim().length > 0);
        if (files.length) return { source: parent, files, reason: 'Same-version official esbuild optional platform binary; MIT notice supplied by wrapper' };
    }
    return null;
}
const records = [], noticeBlocks = [], failures = [];
for (const [p, record] of Object.entries(lock.packages)) {
    if (!p.includes('node_modules/') || record.link) continue;
    const meta = readMeta(p), installed = meta !== null;
    const license = record.license || meta?.license;
    const names = installed ? noticeNames(p) : [];
    const inherited = installed && !names.length ? esbuildEvidence(p, record, meta) : null;
    records.push({ path: p, version: record.version, license: license ?? null, development: !!record.dev, installed, notices: names, ...(inherited ? { inheritedNotice: inherited } : {}) });
    if (!ok(license) || meta && meta.license !== undefined && meta.license !== license)
        failures.push(`${p}: license review needed`);
    if (installed && !names.length && !inherited)
        failures.push(`${p}: missing license/notice file; review required`);
    if (!installed && !record.optional)
        failures.push(`${p}: dependency missing`);
    for (const n of names)
        noticeBlocks.push(`\n--- ${p}@${record.version} / ${n} ---\n${fs.readFileSync(path.join(p, n), 'utf8')}`);
    if (inherited) {
        console.log(`${p}: notice supplied by ${inherited.source}@${record.version}`);
        for (const n of inherited.files)
            noticeBlocks.push(`\n--- ${p}@${record.version} / inherited from ${inherited.source}/${n} ---\n${fs.readFileSync(path.join(inherited.source, n), 'utf8')}`);
    }
}
fs.mkdirSync('.exchange', { recursive: true });
fs.writeFileSync('.exchange/dependency-inventory.json', JSON.stringify(records, null, 2));
fs.writeFileSync('.exchange/THIRD_PARTY_NOTICES.txt', noticeBlocks.join('\n'));
console.log(`${records.length} locked external packages inventoried; generated reports in .exchange.`);
if (failures.length) throw new Error(failures.join('\n'));
