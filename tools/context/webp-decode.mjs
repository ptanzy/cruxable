// Trusted dev-only worker. Never execute code, HTML, URLs or paths from the archive.
// Internal base64 IPC is not a transport format; delivery files remain raw WebP bytes.
import { chromium } from '@playwright/test';
import { inspectWebP } from './webp.mjs';
import fs from 'node:fs';

async function main() {
    const input = fs.readFileSync(0);
    if (input.length > 6 * 1024 * 1024) throw new Error('Decoder input bound');
    const items = JSON.parse(input.toString('utf8'));
    if (!Array.isArray(items) || items.length < 1 || items.length > 8) throw new Error('Decoder batch bound');
    for (const item of items) {
        if (typeof item.data !== 'string' || item.data.length > 700_000) throw new Error('Decoder image bound');
        const actual = inspectWebP(Buffer.from(item.data, 'base64'));
        if (actual.width !== item.width || actual.height !== item.height || actual.alpha !== item.alpha) throw new Error('Decoder metadata mismatch');
    }
    // No fallback to unsandboxed decoding, system browser, network downloads or external commands.
    const browser = await chromium.launch({ headless: true, chromiumSandbox: true, timeout: 15_000 });
    let timer;
    try {
        await Promise.race([decodeBatch(), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Decode deadline')), 35_000); })]);
    } finally { clearTimeout(timer); await browser.close(); }
    async function decodeBatch() {
        const context = await browser.newContext({ offline: true, serviceWorkers: 'block', acceptDownloads: false });
        await context.route('**/*', route => route.abort());
        const page = await context.newPage();
        await page.setContent('<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src blob:">', { timeout: 5000 });
        for (const item of items) {
            // Force full pixel decoding, not just a header or an image load event.
            const result = await page.evaluate(async ({ data, width, height }) => {
                const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
                const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }));
                try {
                    if (bitmap.width !== width || bitmap.height !== height) return false;
                    const canvas = new OffscreenCanvas(width, height);
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    ctx.drawImage(bitmap, 0, 0);
                    return ctx.getImageData(0, 0, width, height).data.length === width * height * 4;
                } finally { bitmap.close(); }
            }, item);
            if (!result) throw new Error('Image decode mismatch');
        }
    }
}
// Parent has a hard 65s timeout in case launch, decode or shutdown is unresponsive.
try { await main(); process.stdout.write('WEBP_DECODE_OK\n'); }
catch { process.exitCode = 1; }
