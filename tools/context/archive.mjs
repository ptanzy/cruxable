import fs from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { crc32 } from 'node:zlib';
import yauzl from 'yauzl';
import yazl from 'yazl';
import { collisionCheck, ensure, googleSignInAsset, limits, portable } from './core.mjs';
import { artworkLimits } from './webp.mjs';
const payloadLimit = name => name === googleSignInAsset.path ? googleSignInAsset.bytes : /\.webp$/i.test(name) ? artworkLimits.bytes : limits.file;
export async function readZip(filename) {
    const stat = fs.lstatSync(filename);
    ensure(stat.isFile() && !stat.isSymbolicLink() && stat.size <= limits.zip, 'Unsafe or oversized ZIP');
    const zip = await new Promise((resolve, reject) => yauzl.open(filename, { lazyEntries: true, autoClose: false, strictFileNames: true, validateEntrySizes: true }, (e, z) => e ? reject(e) : resolve(z)));
    try {
        ensure(zip.entryCount <= limits.entries, 'Too many ZIP entries');
        const entries = new Map();
        let total = 0;
        await new Promise((resolve, reject) => {
            zip.on('error', reject);
            zip.on('end', resolve);
            zip.on('entry', async (entry) => {
                try {
                    const name = portable(entry.fileName);
                    ensure(!entries.has(name), 'Duplicate ZIP entry');
                    const mode = (entry.externalFileAttributes >>> 16) & 0xf000;
                    ensure((mode === 0 || mode === 0x8000) && !(entry.externalFileAttributes & 0x10), 'Non-regular ZIP entry');
                    ensure(!(entry.generalPurposeBitFlag & 1) && [0, 8].includes(entry.compressionMethod), 'Unsupported ZIP encoding');
                    const max = /^(?:CONTEXT|DELIVERY)_MANIFEST\.json$/.test(name) ? limits.manifest : payloadLimit(name);
                    ensure(entry.uncompressedSize <= max && total + entry.uncompressedSize <= limits.total, 'ZIP size limit');
                    const stream = await new Promise((res, rej) => zip.openReadStream(entry, (e, s) => e ? rej(e) : res(s)));
                    const chunks = [];
                    let size = 0;
                    for await (const chunk of stream) {
                        size += chunk.length;
                        total += chunk.length;
                        ensure(size <= max && total <= limits.total, 'ZIP stream size limit');
                        chunks.push(chunk);
                    }
                    const b = Buffer.concat(chunks, size);
                    ensure(size === entry.uncompressedSize && crc32(b) === entry.crc32, 'ZIP CRC or size mismatch');
                    entries.set(name, b);
                    zip.readEntry();
                }
                catch (e) {
                    reject(e);
                }
            });
            zip.readEntry();
        });
        collisionCheck([...entries.keys()]);
        return entries;
    }
    finally {
        zip.close();
    }
}
export async function writeZip(filename, entries) {
    collisionCheck([...entries.keys()]);
    ensure(entries.size <= limits.entries, 'Too many entries');
    let total = 0;
    for (const [p, b] of entries) {
        total += b.length;
        ensure(b.length <= payloadLimit(p) && total <= limits.total, `Archive limit: ${p}`);
    }
    const zip = new yazl.ZipFile();
    let owned = false;
    const handle = fs.openSync(filename, 'wx', 0o600);
    owned = true;
    try {
        const output = fs.createWriteStream(filename, { fd: handle, autoClose: true });
        const finished = pipeline(zip.outputStream, output);
        for (const [p, b] of entries)
            zip.addBuffer(b, p, { mode: 0o100644, mtime: new Date('2000-01-01T00:00:00Z') });
        zip.end();
        await finished;
        ensure(fs.statSync(filename).size <= limits.zip, 'Compressed ZIP size limit');
    }
    catch (e) {
        if (owned) {
            try {
                fs.closeSync(handle);
            }
            catch { }
            fs.rmSync(filename, { force: true });
        }
        throw e;
    }
}
