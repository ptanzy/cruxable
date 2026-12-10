import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyDelivery, allowed, collisionCheck, git, portable, scan, sha, strictJSON, tree, validateDelivery, verifyTracked } from '../../tools/context/core.mjs';
import { buildContext, scratchVerify, verifyContext } from '../../tools/context/export.mjs';
const b = s => Buffer.from(s);
function fixture(t, extras = {}) { const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'crx repo '))); t.after(() => fs.rmSync(root, { recursive: true, force: true })); git(root, ['init', '-q']); git(root, ['config', 'user.name', 'Fixture']); git(root, ['config', 'user.email', 'fixture@example.invalid']); git(root, ['config', 'core.autocrlf', 'false']); for (const [p, body] of Object.entries({ 'AGENTS.md': 'original\n', 'README.md': 'delete me\n', '.gitignore': '.exchange/\n', 'ARCHITECTURE.md': 'arch\n', 'PROJECT_STATE.md': 'state\n', ...extras })) {
    const dest = path.join(root, p);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, body);
} git(root, ['add', '--all']); git(root, ['commit', '-qm', 'synthetic fixture']); return root; }
const opts = { workUnit: 'CRX-POC-WU01', revision: 1, scopes: ['AGENTS.md', 'README.md', 'docs/'], applying: false, allowDelete: false };
function delivery(root) { const entries = new Map([['README.md', b('review')], ['reports/test.md', b('tests')], ['reports/accept.md', b('pending')], ['replacement_files/AGENTS.md', b('changed\n')], ['replacement_files/docs/new space.md', b('new\n')]]); const m = { schemaVersion: 1, archiveType: 'delivery', workUnit: opts.workUnit, revision: 1, baselineCommit: tree(root).head, scope: opts.scopes, files: [{ path: 'AGENTS.md', operation: 'modify', expectedOldSha256: sha(b('original\n')), replacementSha256: sha(b('changed\n')) }, { path: 'docs/new space.md', operation: 'add', expectedOldSha256: null, replacementSha256: sha(b('new\n')) }, { path: 'README.md', operation: 'delete', expectedOldSha256: sha(b('delete me\n')), replacementSha256: null }], reportHashes: Object.fromEntries(['README.md', 'reports/test.md', 'reports/accept.md'].map(p => [p, sha(entries.get(p))])), testReport: 'reports/test.md', acceptanceReport: 'reports/accept.md', manualAcceptancePending: true, commitPerformed: false }; entries.set('DELIVERY_MANIFEST.json', b(JSON.stringify(m))); return entries; }
function alter(entries, fn) { const m = JSON.parse(entries.get('DELIVERY_MANIFEST.json')); fn(m); entries.set('DELIVERY_MANIFEST.json', b(JSON.stringify(m))); return entries; }
const index = root => git(root, ['ls-files', '-s', '-z']);
const clean = root => assert.equal(git(root, ['status', '--porcelain']).length, 0);
for (const p of ['../a', '/a', 'C:/a', 'a\\b', 'a//b', 'a/./b', 'a/..', 'a/CON.txt', 'a/LPT1', 'a/hello.', 'a/hello ', 'a/é', 'a/ntfs:stream', 'a/SHORT~1', 'a/\n'])
    test(`reject unsafe path ${JSON.stringify(p)}`, () => assert.throws(() => portable(p)));
for (const p of ['docs/.env', 'docs/student-data/a.json', 'node_modules/a', 'docs/a.zip', 'docs/a.key', 'docs/.git/config'])
    test(`reject forbidden ${p}`, () => assert.throws(() => allowed(p)));
test('portable spaces and collision detection', () => { assert.equal(portable('docs/new space.md'), 'docs/new space.md'); for (const names of [['a', 'a'], ['a/B', 'A/c'], ['a', 'a/b'], ['a/b', 'a']])
    assert.throws(() => collisionCheck(names)); collisionCheck(['a/b', 'a/c']); });
test('strict JSON duplicates including escaped keys, nested objects and malformed UTF8', () => { for (const s of ['{"a":1,"a":2}', '{"a":1,"\\u0061":2}', '{"x":[{"y":1,"y":2}]}', '{"a":}'])
    assert.throws(() => strictJSON(b(s))); assert.deepEqual(strictJSON(b('{"x":[{"y":1},{"y":2}]}')), { x: [{ y: 1 }, { y: 2 }] }); assert.throws(() => strictJSON(Buffer.from([0xff]))); });
test('secret detector fails without disclosing marker', () => { const marker = 'pass' + 'word = "' + 'synthetic-placeholder-123' + '"'; assert.throws(() => scan(b(marker), 'docs/example.md'), e => !e.message.includes(marker)); });
test('preview does not write or modify index; explicit apply and deletion', t => { const root = fixture(t); const e = delivery(root); const oldIndex = index(root); applyDelivery(root, e, opts); clean(root); assert.throws(() => applyDelivery(root, e, { ...opts, applying: true }), /Deletion/); clean(root); applyDelivery(root, e, { ...opts, applying: true, allowDelete: true }); assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), 'changed\n'); assert.equal(fs.readFileSync(path.join(root, 'docs/new space.md'), 'utf8'), 'new\n'); assert.ok(!fs.existsSync(path.join(root, 'README.md'))); assert.deepEqual(index(root), oldIndex); });
for (const [name, change] of [['wrong baseline', m => m.baselineCommit = 'a'.repeat(40)], ['wrong old hash', m => m.files[0].expectedOldSha256 = 'a'.repeat(64)], ['wrong new hash', m => m.files[0].replacementSha256 = 'a'.repeat(64)], ['wrong revision', m => m.revision = 2], ['unknown schema', m => m.schemaVersion = 9], ['wrong work unit', m => m.workUnit = 'CRX-POC-WU02'], ['unexpected add', m => { m.files[0].operation = 'add'; m.files[0].expectedOldSha256 = null; }], ['unknown field', m => m.extra = true], ['wrong scope', m => m.scope = ['docs/']]])
    test(name + ' blocks without mutation', t => { const root = fixture(t); const e = alter(delivery(root), change); assert.throws(() => applyDelivery(root, e, { ...opts, applying: true, allowDelete: true })); clean(root); });
test('extra or missing payload and wrong report hash', t => { const root = fixture(t); let e = delivery(root); e.set('extra', b('x')); assert.throws(() => validateDelivery(e, opts)); e = delivery(root); e.delete('replacement_files/AGENTS.md'); assert.throws(() => validateDelivery(e, opts)); e = delivery(root); e.set('reports/test.md', b('oops')); assert.throws(() => validateDelivery(e, opts)); clean(root); });
test('dirty, untracked, index flag block', t => { const root = fixture(t); const e = delivery(root); const p = path.join(root, 'AGENTS.md'); fs.writeFileSync(p, 'local edit'); assert.throws(() => applyDelivery(root, e, opts), /clean/); fs.writeFileSync(p, 'original\n'); fs.writeFileSync(path.join(root, 'other.md'), 'untracked'); assert.throws(() => applyDelivery(root, e, opts), /clean/); fs.unlinkSync(path.join(root, 'other.md')); git(root, ['update-index', '--assume-unchanged', 'AGENTS.md']); assert.throws(() => applyDelivery(root, e, opts), /index flags/); });
test('rollback after partial changes restores files, directories and index', t => { const root = fixture(t); const e = delivery(root); const before = index(root); assert.throws(() => applyDelivery(root, e, { ...opts, applying: true, allowDelete: true }, (stage, f) => { if (stage === 'after' && f.operation === 'add')
    throw new Error('injected failure'); }), /injected/); clean(root); assert.deepEqual(index(root), before); assert.ok(!fs.existsSync(path.join(root, 'docs'))); });
test('rollback failure retains a journal and raw backups', t => { const root = fixture(t); const e = delivery(root); let recovery; try {
    applyDelivery(root, e, { ...opts, applying: true, allowDelete: true }, (stage) => { if (stage === 'after' || stage === 'rollback')
        throw new Error('fault'); });
    assert.fail('expected failure');
}
catch (err) {
    recovery = err.message.match(/Inspect (.+)$/)?.[1];
    assert.ok(recovery);
    assert.ok(fs.existsSync(path.join(recovery, 'journal.json')));
    assert.equal(fs.readFileSync(path.join(recovery, 'originals', 'AGENTS.md'), 'utf8'), 'original\n');
}
finally {
    if (recovery)
        fs.rmSync(recovery, { recursive: true, force: true });
} });
test('CRLF checkout canonical hashing and raw rollback', t => { const root = fixture(t, { '.gitattributes': '*.md text eol=crlf\n' }); const p = path.join(root, 'AGENTS.md'); fs.unlinkSync(p); git(root, ['checkout-index', '-f', '-u', '--', 'AGENTS.md']); assert.equal(fs.readFileSync(p, 'utf8'), 'original\r\n'); const s = tree(root); assert.equal(verifyTracked(root, 'AGENTS.md', s.files.get('AGENTS.md')).canonical.toString(), 'original\n'); assert.throws(() => applyDelivery(root, delivery(root), { ...opts, applying: true, allowDelete: true }, stage => { if (stage === 'after')
    throw new Error('fault'); })); assert.equal(fs.readFileSync(p, 'utf8'), 'original\r\n'); clean(root); });
test('ignored existing destination is rejected', t => { const root = fixture(t, { '.gitignore': 'docs/\n.exchange/\n' }); const e = delivery(root); fs.mkdirSync(path.join(root, 'docs')); fs.writeFileSync(path.join(root, 'docs/new space.md'), 'ignored'); assert.throws(() => applyDelivery(root, e, opts), /exists/); });
test('symlink parent rejected with no outside write', t => { const root = fixture(t, { '.gitignore': 'docs\n' }); const e = delivery(root); const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'crx-outside-')); t.after(() => fs.rmSync(outside, { recursive: true, force: true })); try {
    fs.symlinkSync(outside, path.join(root, 'docs'), 'junction');
}
catch (err) {
    if (process.platform === 'win32' && err.code === 'EPERM') {
        t.skip('Windows symlink privilege unavailable');
        return;
    }
    throw err;
} assert.throws(() => applyDelivery(root, e, opts), /Link|Unsafe/); assert.deepEqual(fs.readdirSync(outside), []); });
const capsule = { 'docs/governance/guide.md': 'governance', 'docs/architecture/guide.md': 'architecture', 'docs/state/state.md': 'state', 'docs/milestones/POC/next.md': 'next', 'docs/templates/template.md': 'template', 'docs/master/MASTER_MODULE_REGISTER.md': 'register', 'docs/master/MASTER_DEPENDENCY_MAP.md': 'map', 'docs/master/MASTER_ROADMAP.md': 'roadmap', 'docs/master/MODULE_INDEX.json': '{}', 'docs/master/FRAMEWORK_DECISIONS.md': 'decisions' };
test('planning export records Git HEAD, missing inputs, path hashes and isolated scratch', t => { const root = fixture(t, capsule); const e = buildContext(root, { workUnit: 'CRX-POC-WU02', mode: 'planning', include: ['docs/missing.md'] }); const m = scratchVerify(e); assert.equal(m.baselineCommit, tree(root).head); assert.equal(m.validationScope, 'planning'); assert.deepEqual(m.missingRequired, ['docs/missing.md']); assert.equal(m.fileHashes['AGENTS.md'], sha(b('original\n'))); e.set('AGENTS.md', b('bad')); assert.throws(() => verifyContext(e), /hash/); clean(root); });
test('full export missing lockfile fails; dirty planning fails', t => { const root = fixture(t, capsule); assert.throws(() => buildContext(root, { workUnit: 'CRX-POC-WU01', mode: 'full' }), /Missing required inputs/); fs.writeFileSync(path.join(root, 'untracked.md'), 'bad'); assert.throws(() => buildContext(root, { workUnit: 'CRX-POC-WU01', mode: 'planning' }), /clean/); });
test('tracked forbidden file and tracked symlink refused', t => { const root = fixture(t, { ...capsule, 'docs/student-data/record.json': '{}' }); assert.throws(() => buildContext(root, { workUnit: 'CRX-POC-WU02', mode: 'planning', include: ['docs/student-data/'] }), /Forbidden/); });
test('custom Git filters fail before packaging', t => { const root = fixture(t, { '.gitattributes': 'AGENTS.md filter=custom\n' }); assert.throws(() => tree(root), /Unsupported Git attribute/); });
test('ignored file addition cannot appear as successful apply', t => { const root = fixture(t, { '.gitignore': 'docs/\n' }); const e = delivery(root); assert.throws(() => applyDelivery(root, e, { ...opts, applying: true, allowDelete: true }), /Unexpected Git status/); clean(root); assert.ok(!fs.existsSync(path.join(root, 'docs'))); });
test('tracked file symlink is refused at Git tree preflight', t => { const root = fixture(t); try {
    fs.symlinkSync('AGENTS.md', path.join(root, 'alias.md'), 'file');
}
catch (err) {
    if (process.platform === 'win32' && err.code === 'EPERM') {
        t.skip('Windows symlink privilege unavailable');
        return;
    }
    throw err;
} git(root, ['add', 'alias.md']); git(root, ['commit', '-qm', 'link fixture']); assert.throws(() => tree(root), /Unsupported Git entry/); });

test('future master guidance included automatically in planning capsules',t=>{const p='docs/master/FUTURE_CRUXABLE_INTELLIGENCE.md';const q='docs/master/FUTURE_CLOUD_CONTINUITY.md';const r='docs/master/FUTURE_VISUAL_AND_BRAND_DIRECTION.md';const root=fixture(t,{...capsule,[p]:'# Intelligence\n',[q]:'# Continuity\n',[r]:'# Brand\n'});const entries=buildContext(root,{workUnit:'CRX-POC-WU07',mode:'planning'});const manifest=scratchVerify(entries);for(const file of [p,q,r]){assert.ok(entries.has(file));assert.ok(manifest.requiredDocuments.includes(file));assert.equal(manifest.fileHashes[file],sha(entries.get(file)));}clean(root);});
