import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readExtracted } from '../../tools/context/bootstrap.mjs';
test('bootstrap reads extracted bytes and rejects linked payload', t => { const root = fs.mkdtempSync(path.join(os.tmpdir(), 'crx-extracted ')); t.after(() => fs.rmSync(root, { recursive: true, force: true })); fs.mkdirSync(path.join(root, 'replacement_files')); fs.writeFileSync(path.join(root, 'replacement_files', 'a.md'), 'abc'); assert.equal(readExtracted(root).get('replacement_files/a.md').toString(), 'abc'); try {
    fs.symlinkSync('a.md', path.join(root, 'replacement_files', 'alias.md'), 'file');
}
catch (e) {
    if (process.platform === 'win32' && e.code === 'EPERM') {
        t.skip('Windows symlink privilege unavailable');
        return;
    }
    throw e;
} assert.throws(() => readExtracted(root), /Unsafe/); });
