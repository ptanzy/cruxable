// Narrow exchange policy, not a general-purpose WebP parser or a replacement for decoding.
// See Google WebP RIFF container spec and RFC 9649. All other RIFF chunks are excluded.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const artworkDirectory = 'apps/elementary/src/assets/artwork/';
export const artworkLimits = Object.freeze({ bytes: 512 * 1024, side: 2048, pixels: 3_000_000 });
export const isArtwork = p => /^apps\/elementary\/src\/assets\/artwork\/[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/.test(p);
const check = (ok, reason) => { if (!ok) throw new Error(`Invalid static WebP: ${reason}`); };
function dimensions(width, height) {
    check(width > 0 && height > 0 && width <= artworkLimits.side && height <= artworkLimits.side && width * height <= artworkLimits.pixels, 'dimension/pixel limit');
    return { width, height };
}

export function inspectWebP(bytes) {
    check(Buffer.isBuffer(bytes) && bytes.length >= 20 && bytes.length <= artworkLimits.bytes, 'encoded size');
    check(bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP' && bytes.readUInt32LE(4) === bytes.length - 8, 'RIFF identity/length');
    const chunks = [];
    for (let at = 12; at < bytes.length;) {
        check(at + 8 <= bytes.length && chunks.length < 3, 'chunk count/header');
        const tag = bytes.toString('latin1', at, at + 4), size = bytes.readUInt32LE(at + 4);
        const start = at + 8, end = start + size, next = end + (size & 1);
        check(size > 0 && next <= bytes.length && (!(size & 1) || bytes[end] === 0), 'chunk size/padding');
        check(['VP8X', 'ALPH', 'VP8 ', 'VP8L'].includes(tag), 'metadata, animation or unknown chunk');
        chunks.push({ tag, body: bytes.subarray(start, end) });
        at = next;
    }
    const sequence = chunks.map(c => c.tag).join(',');
    check(['VP8 ', 'VP8L', 'VP8X,VP8 ', 'VP8X,ALPH,VP8 ', 'VP8X,VP8L'].includes(sequence), 'chunk order or duplicate image');
    const image = chunks.at(-1);
    let actual, alpha = false;
    const b = image.body;
    if (image.tag === 'VP8 ') {
        check(b.length > 10, 'short VP8 frame');
        const frame = b.readUIntLE(0, 3);
        check((frame & 1) === 0 && ((frame >> 1) & 7) <= 3 && (frame & 16) !== 0 && (frame >>> 5) > 0 && (frame >>> 5) <= b.length - 10, 'VP8 key frame header');
        check(b[3] === 0x9d && b[4] === 0x01 && b[5] === 0x2a, 'VP8 start code');
        const w = b.readUInt16LE(6), h = b.readUInt16LE(8);
        check(!(w & 0xc000) && !(h & 0xc000), 'VP8 scaling bits');
        actual = dimensions(w, h);
        alpha = chunks.some(c => c.tag === 'ALPH');
    } else {
        check(b.length > 5 && b[0] === 0x2f, 'VP8L signature/header');
        const bits = b.readUInt32LE(1);
        check((bits >>> 29) === 0, 'VP8L version');
        actual = dimensions((bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1);
        alpha = !!(bits & 0x10000000);
    }
    if (chunks[0].tag === 'VP8X') {
        const x = chunks[0].body;
        check(x.length === 10 && (x[0] & ~0x10) === 0 && x[1] === 0 && x[2] === 0 && x[3] === 0, 'VP8X flags/reserved bits (metadata or animation)');
        const canvas = dimensions(x.readUIntLE(4, 3) + 1, x.readUIntLE(7, 3) + 1);
        check(canvas.width === actual.width && canvas.height === actual.height && !!(x[0] & 0x10) === alpha, 'canvas/image or alpha mismatch');
    }
    if (chunks[1]?.tag === 'ALPH') {
        const a = chunks[1].body, compression = a[0] & 3;
        check(a.length > 1 && compression <= 1 && ((a[0] >> 4) & 3) <= 1 && (a[0] & 0xc0) === 0, 'alpha header');
        if (compression === 0) check(a.length === 1 + actual.width * actual.height, 'raw alpha length');
    }
    return { ...actual, alpha };
}

// Actual decoding is mandatory for incoming/exported artwork, including preview.
// Use the already pinned Playwright Chromium, in a separate sandboxed browser process.
// Batch only eight bounded images; no executable or path is supplied by an archive.
export function decodeArtwork(artwork) {
    const validated = [...artwork];
    const deadline = performance.now() + 120_000;
    for (let i = 0; i < validated.length; i += 8) {
        const batch = validated.slice(i, i + 8).map(([p, bytes]) => {
            check(isArtwork(p), 'unapproved artwork path');
            return { ...inspectWebP(bytes), data: bytes.toString('base64') };
        });
        const remaining = Math.floor(deadline - performance.now());
        check(remaining > 0, 'operation decode deadline');
        const result = spawnSync(process.execPath, [fileURLToPath(new URL('./webp-decode.mjs', import.meta.url))], {
            input: JSON.stringify(batch), encoding: 'utf8', timeout: Math.min(65_000, remaining),
            killSignal: 'SIGKILL', maxBuffer: 64 * 1024, windowsHide: true,
        });
        // Never echo untrusted image data or decoder diagnostics into the CLI.
        if (result.error || result.status !== 0 || result.stdout !== 'WEBP_DECODE_OK\n') {
            throw new Error('Static WebP decode failed or decoder unavailable. Require installed pinned Playwright Chromium with working sandbox; do not bypass decoding.');
        }
    }
}
