import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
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
// These exact official distributions omit the repo-level Apache license.
// Bind the archived text to reviewed npm tarballs and upstream revisions.
const firebaseNoticeDir = 'docs/state/dependency-evidence';
const firebaseNoticeFile = 'firebase-js-sdk-LICENSE.txt';
const firebaseRelease = '18e946587adb39862e0b22ed4b75da3d214797e7';
const firebaseSources = {
    app: ['0.16.8', 'sha512-S2FpkaySmG+sUTJ93c8GwySfUOKSLaHJVuQokWHoZmH3qrQQKvWk3A3lYfKu7ytpBbsppNB/+WbJDzOvaoGKlA==', firebaseRelease],
    auth: ['1.13.12', 'sha512-2s7LplM5LShicsE1F1YanJoZnFO5uAtFeIdbKOl16RdCOS1QQFmSUKVtY1m5y9eKhxiLY/YKAZ7BJJg0VLEYsQ==', firebaseRelease],
    component: ['0.7.6', 'sha512-M9+ay4ux2loCZdhZtzTiQZCuP3TSfJRQ4jBKRUj5iPZyJj7Rxch/9PL2DijRV8142Ma8fpdo7tu0Bh1IGtDi5w==', firebaseRelease],
    logger: ['0.5.2', 'sha512-J2VO4NFTc0xQFrxV1B/lm5balicm9cwuX2acR9Yn41fN8KgUeQFo+VJV222IqW2FPSXKDu9uo5WdQFWf9TPbYg==', '6cde0c0230b4c1da01d4a058333daa7663322fd1'],
    util: ['1.15.4', 'sha512-gH8uzWK4Iar/utbiSDqYTaCFVI9rGDGgbGt6eebInKmobQ+jm5aWvDPsFG8YJ9aP+rk/gOYNWa7XFSTS1+aXbA==', firebaseRelease],
};
function firebaseEvidence(p, record, meta) {
    const shortName = p.match(/(?:^|\/)node_modules\/@firebase\/([a-z]+)$/)?.[1];
    if (!shortName || !Object.hasOwn(firebaseSources, shortName)) return null;
    const [version, integrity, revision] = firebaseSources[shortName];
    if (meta.name !== `@firebase/${shortName}` || meta.version !== version || record.version !== version ||
        meta.license !== 'Apache-2.0' || record.license !== 'Apache-2.0' || record.integrity !== integrity ||
        record.resolved !== `https://registry.npmjs.org/@firebase/${shortName}/-/${shortName}-${version}.tgz` ||
        meta.repository?.url !== 'git+https://github.com/firebase/firebase-js-sdk.git' ||
        meta.repository?.directory !== `packages/${shortName}`) return null;
    const file = path.join(firebaseNoticeDir, firebaseNoticeFile);
    if (!fs.existsSync(file)) return null;
    const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    if (createHash('sha256').update(text).digest('hex') !== '065e45b5674f9bf76670496e5472611b3fbd87fbeaf99336725430a9909cb687') return null;
    return {
        source: firebaseNoticeDir,
        files: [firebaseNoticeFile],
        reason: 'Exact official npm tarball with the verified upstream Apache-2.0 license',
        upstream: `https://github.com/firebase/firebase-js-sdk/blob/${revision}/LICENSE`,
    };
}
const records = [], noticeBlocks = [], failures = [];
for (const [p, record] of Object.entries(lock.packages)) {
    if (!p.includes('node_modules/') || record.link) continue;
    const meta = readMeta(p), installed = meta !== null;
    const license = record.license || meta?.license;
    const names = installed ? noticeNames(p) : [];
    const inherited = installed && !names.length ? esbuildEvidence(p, record, meta) ?? firebaseEvidence(p, record, meta) : null;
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
            noticeBlocks.push(`\n--- ${p}@${record.version} / inherited from ${inherited.source}/${n} ---\n${inherited.upstream ? inherited.upstream + '\n' : ''}${fs.readFileSync(path.join(inherited.source, n), 'utf8')}`);
    }
}
fs.mkdirSync('.exchange', { recursive: true });
fs.writeFileSync('.exchange/dependency-inventory.json', JSON.stringify(records, null, 2));
fs.writeFileSync('.exchange/THIRD_PARTY_NOTICES.txt', noticeBlocks.join('\n'));
console.log(`${records.length} locked external packages inventoried; generated reports in .exchange.`);
if (failures.length) throw new Error(failures.join('\n'));
