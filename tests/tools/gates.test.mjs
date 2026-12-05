import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateWorkspaceInputs } from '../../tools/context/export.mjs';
const scripts = fileURLToPath(new URL('../../scripts/', import.meta.url));
function temp(t) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'crx-gate-')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return d; }
function write(root, p, content) { const f = path.join(root, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); }
const run = (root, script) => spawnSync(process.execPath, [path.join(scripts, script)], { cwd: root, encoding: 'utf8' });
test('budget passes small manifest and rejects oversized essential asset', t => { const root = temp(t); const dir = 'apps/elementary/dist/'; write(root, dir + '.vite/manifest.json', JSON.stringify({ 'index.html': { file: 'assets/main.js', isEntry: true, css: ['assets/main.css'] } })); write(root, dir + 'index.html', '<html>'); write(root, dir + 'assets/main.js', 'export {};'); write(root, dir + 'assets/main.css', 'body{}'); assert.equal(run(root, 'check-budget.mjs').status, 0); write(root, dir + 'assets/main.css', Buffer.alloc(1000000)); assert.notEqual(run(root, 'check-budget.mjs').status, 0); });
test('license gate accepts permissive fixture and blocks unknown and missing notice', t => { const root = temp(t); const record = { version: '1.0.0', license: 'MIT' }; write(root, 'package-lock.json', JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/example': record } })); write(root, 'node_modules/example/package.json', JSON.stringify(record)); write(root, 'node_modules/example/LICENSE', 'Synthetic license notice, not actual library'); assert.equal(run(root, 'check-licenses.mjs').status, 0); fs.unlinkSync(path.join(root, 'node_modules/example/LICENSE')); assert.notEqual(run(root, 'check-licenses.mjs').status, 0); record.license = 'UNKNOWN'; write(root, 'package-lock.json', JSON.stringify({ lockfileVersion: 3, packages: { 'node_modules/example': record } })); assert.notEqual(run(root, 'check-licenses.mjs').status, 0); });
test('workspace closure check rejects missing lock record and missing dependency', () => { const root = { name: 'cruxable', version: '1.0.0', devDependencies: { tool: '1.0.0' } }; const lock = { lockfileVersion: 3, packages: { '': root, 'node_modules/tool': { version: '1.0.0' } } }; const all = ['package.json', 'package-lock.json']; const bytes = p => Buffer.from(JSON.stringify(p === 'package.json' ? root : lock)); validateWorkspaceInputs(all, bytes); delete lock.packages['node_modules/tool']; assert.throws(() => validateWorkspaceInputs(all, bytes), /Missing locked dependency/); delete lock.packages['']; assert.throws(() => validateWorkspaceInputs(all, bytes), /Missing or stale/); });
