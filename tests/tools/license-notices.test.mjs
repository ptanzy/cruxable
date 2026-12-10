import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const script = fileURLToPath(new URL('../../scripts/check-licenses.mjs', import.meta.url));
const bin = '@esbuild/win32-x64';
function fixture(t, mutate = () => {}, prefix = '') {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'crx-license-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const b = `${prefix}node_modules/${bin}`, p = `${prefix}node_modules/esbuild`;
    const pr = { version: '0.28.2', license: 'MIT', dev: true, optionalDependencies: { [bin]: '0.28.2' } };
    const br = { version: '0.28.2', license: 'MIT', dev: true, optional: true };
    const pm = { name: 'esbuild', ...pr }, bm = { name: bin, ...br };
    const data = { packages: { [p]: pr, [b]: br }, pm, bm, notice: 'Synthetic MIT evidence for tests only', binNotice: null };
    mutate(data, p, b);
    const write = (f, v) => { const dst = path.join(root, f); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, typeof v === 'string' ? v : JSON.stringify(v)); };
    write('package-lock.json', { lockfileVersion: 3, packages: data.packages });
    if (data.packages['node_modules/stackback']) write('node_modules/stackback/package.json', { name: 'stackback', ...data.packages['node_modules/stackback'] });
    if (data.pm) write(`${p}/package.json`, data.pm);
    if (data.bm) write(`${b}/package.json`, data.bm);
    if (data.notice !== null) write(`${p}/LICENSE.md`, data.notice);
    if (data.binNotice !== null) write(`${b}/LICENSE`, data.binNotice);
    if (data.firebase) {
        write('node_modules/@firebase/auth/package.json', data.firebase.meta);
        write('docs/state/dependency-evidence/firebase-js-sdk-LICENSE.txt', data.firebase.notice);
    }
    const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
    return { ...result, inventory: JSON.parse(fs.readFileSync(path.join(root, '.exchange/dependency-inventory.json'), 'utf8')), notices: fs.readFileSync(path.join(root, '.exchange/THIRD_PARTY_NOTICES.txt'), 'utf8') };
}
test('matching esbuild wrapper supplies actual notice and records provenance', t => {
    const r = fixture(t); assert.equal(r.status, 0, r.stderr);
    assert.equal(r.inventory.find(x => x.path.endsWith(bin)).inheritedNotice.source, 'node_modules/esbuild');
    assert.match(r.notices, /inherited from node_modules\/esbuild\/LICENSE.md/);
    assert.match(r.notices, /Synthetic MIT evidence/);
});
test('nested sibling esbuild wrapper resolves correctly', t => assert.equal(fixture(t, undefined, 'node_modules/vite/').status, 0));
test('rejects mismatched wrapper version', t => assert.notEqual(fixture(t, (d,p) => { d.packages[p].version = '0.27.0'; d.pm.version = '0.27.0'; }).status, 0));
test('rejects missing wrapper declaration', t => assert.notEqual(fixture(t, (d,p) => { delete d.packages[p].optionalDependencies; }).status, 0));
test('rejects missing wrapper license file', t => assert.notEqual(fixture(t, d => { d.notice = null; }).status, 0));
test('rejects empty wrapper license file', t => assert.notEqual(fixture(t, d => { d.notice = ''; }).status, 0));
test('rejects non-MIT binary metadata', t => assert.notEqual(fixture(t, d => { d.bm.license = 'UNKNOWN'; }).status, 0));
test('rejects runtime binary without its own notice', t => assert.notEqual(fixture(t, (d,p,b) => { d.packages[b].dev = false; }).status, 0));
test('rejects missing binary optional declaration', t => assert.notEqual(fixture(t, (d,p,b) => { delete d.packages[b].optional; }).status, 0));
test('rejects mismatched installed binary version', t => assert.notEqual(fixture(t, d => { d.bm.version = '0.27.0'; }).status, 0));
test('ordinary missing notice still fails, including stackback', t => {
    const r = fixture(t, d => { d.packages['node_modules/stackback'] = { version: '0.0.2', license: 'MIT', dev: true }; });
    assert.notEqual(r.status, 0); assert.match(r.stderr, /stackback: missing license\/notice file/);
});
test('binary with own notice needs no inherited notice', t => { const r = fixture(t, d => { d.binNotice = 'Synthetic direct notice'; }); assert.equal(r.status, 0, r.stderr); assert.equal(r.inventory.find(x => x.path.endsWith(bin)).inheritedNotice, undefined); });
test('uninstalled optional platform remains inventoried', t => { const r = fixture(t, d => { d.bm = null; }); assert.equal(r.status, 0, r.stderr); assert.equal(r.inventory.find(x => x.path.endsWith(bin)).installed, false); });

function addFirebase(d) {
    const lock = JSON.parse(fs.readFileSync(new URL('../../package-lock.json', import.meta.url)));
    const key = 'node_modules/@firebase/auth';
    const entry = { ...lock.packages[key] };
    d.packages[key] = entry;
    d.firebase = {
        meta: { name: '@firebase/auth', version: entry.version, license: entry.license,
            repository: { url: 'git+https://github.com/firebase/firebase-js-sdk.git', directory: 'packages/auth' } },
        notice: fs.readFileSync(new URL('../../docs/state/dependency-evidence/firebase-js-sdk-LICENSE.txt', import.meta.url), 'utf8'),
    };
    return entry;
}

test('exact Firebase tarball includes the reviewed upstream Apache license in generated evidence', t => {
    const r = fixture(t, addFirebase);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.inventory.find(x => x.path.endsWith('@firebase/auth')).inheritedNotice.upstream, /18e9465/);
    assert.match(r.notices, /Apache License/);
});

test('unknown Firebase tarball or altered upstream notice is rejected', t => {
    const unknown = fixture(t, d => { addFirebase(d).integrity = 'sha512-unreviewed'; });
    assert.match(unknown.stderr, /@firebase\/auth: missing license\/notice file/);
    const altered = fixture(t, d => { addFirebase(d); d.firebase.notice += '\nAltered'; });
    assert.notEqual(altered.status, 0);
    assert.match(altered.stderr, /@firebase\/auth: missing license\/notice file/);
});
