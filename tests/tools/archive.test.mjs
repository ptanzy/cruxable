import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import yazl from 'yazl';
import { readZip, writeZip } from '../../tools/context/archive.mjs';
import { limits } from '../../tools/context/core.mjs';
function temp(t) { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'crx zip ')); t.after(() => fs.rmSync(d, { recursive: true, force: true })); return path.join(d, 'test.zip'); }
async function raw(filename, entries) { const zip = new yazl.ZipFile(); const done = pipeline(zip.outputStream, fs.createWriteStream(filename)); for (const [name, bytes, options] of entries)
    zip.addBuffer(bytes, name, options); zip.end(); await done; }
const b = Buffer.from('hello');
test('ZIP round trip, spaces and exclusive output', async (t) => { const file = temp(t); const entries = new Map([['docs/a space.md', b], ['AGENTS.md', b]]); await writeZip(file, entries); assert.deepEqual(await readZip(file), entries); await assert.rejects(writeZip(file, entries)); assert.deepEqual(await readZip(file), entries); });
test('invalid ZIP and corrupt CRC rejected', async (t) => { const file = temp(t); fs.writeFileSync(file, 'not a zip'); await assert.rejects(readZip(file)); fs.unlinkSync(file); await raw(file, [['docs/a.md', b, { compress: false }]]); const bytes = fs.readFileSync(file); const off = bytes.indexOf(b); assert.ok(off >= 0); bytes[off] ^= 1; fs.writeFileSync(file, bytes); await assert.rejects(readZip(file)); });
test('duplicate and case-colliding ZIP members rejected', async (t) => { const file = temp(t); await raw(file, [['a.md', b], ['a.md', b]]); await assert.rejects(readZip(file)); fs.unlinkSync(file); await raw(file, [['Docs/a.md', b], ['docs/b.md', b]]); await assert.rejects(readZip(file)); });
test('ZIP traversal, drive, reserved names and symlink refused', async (t) => { const file = temp(t); await raw(file, [['safe.md', b]]); let bytes = fs.readFileSync(file); for (const replacement of ['../a.md', 'C:/a.md', 'CON.txt']) {
    const modified = Buffer.from(bytes);
    for (let offset = 0; (offset = modified.indexOf('safe.md', offset)) >= 0; offset += 7)
        modified.write(replacement, offset, 'ascii');
    fs.writeFileSync(file, modified);
    await assert.rejects(readZip(file));
} fs.unlinkSync(file); await raw(file, [['link.md', b, { mode: 0o120777 }]]); await assert.rejects(readZip(file)); });
test('oversize entry refused before stream', async (t) => { const file = temp(t); await raw(file, [['large.md', Buffer.alloc(limits.file + 1)]]); await assert.rejects(readZip(file), /limit/); });

test('Google sign-in source entry has an independent 6007-byte transport ceiling', async t => {
    const file = temp(t);
    const name = 'apps/elementary/src/learner/google-signin-light.png';
    const bytes = Buffer.alloc(6008);
    await assert.rejects(writeZip(file, new Map([[name, bytes]])), /Archive limit/);
    assert.ok(!fs.existsSync(file));
    await raw(file, [[name, bytes]]);
    await assert.rejects(readZip(file), /ZIP size limit/);
});
