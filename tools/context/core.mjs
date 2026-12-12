import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { isArtwork, inspectWebP, decodeArtwork, artworkLimits } from './webp.mjs';
export const limits = Object.freeze({ entries: 5000, file: 25 * 1024 ** 2, total: 100 * 1024 ** 2, zip: 50 * 1024 ** 2, manifest: 2 * 1024 ** 2 });
// Provenance is recorded in docs/governance/CONTEXT_AND_DELIVERY.md.
export const googleSignInAsset = Object.freeze({
    path: 'apps/elementary/src/learner/google-signin-light.png',
    bytes: 6007,
    sha256: 'fdd355abc194d6acc0837c9b5e8a3170d6ae07dfeb85a63d3eb4b7fbfc2bb63f',
});
const isBinaryAsset = p => isArtwork(p) || p === googleSignInAsset.path;
export const sha = bytes => createHash('sha256').update(bytes).digest('hex');
export function ensure(condition, message) { if (!condition)
    throw new Error(message); }
const hashOK = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const commitOK = value => typeof value === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(value);
const idOK = value => typeof value === 'string' && /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/.test(value);
const exists = p => { try {
    return fs.lstatSync(p);
}
catch (e) {
    if (e.code === 'ENOENT')
        return null;
    throw e;
} };
const fold = s => s.toLowerCase();
export function portable(p) {
    ensure(typeof p === 'string' && p.length <= 240 && /^[\x20-\x7e]+$/.test(p) && !/[\\:<>"|?*~]/.test(p), 'Invalid portable path');
    for (const s of p.split('/'))
        ensure(s && s !== '.' && s !== '..' && !/[ .]$/.test(s) && !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/i.test(s), `Unsafe path: ${p}`);
    return p;
}
export function allowed(p, { sourceContext = false } = {}) {
    portable(p);
    const parts = p.toLowerCase().split('/');
    ensure(!parts.some(s => /^(?:\.git|\.exchange|node_modules|dist|build|coverage|\.vite|\.cache|cache|playwright-report|test-results|student[-_ ]?data|student[-_ ]?records|secrets?|credentials?|private[-_ ]?data|real[-_ ]?data|\.ssh|\.aws|\.npmrc|\.netrc|\.env(?:\..*)?)$/.test(s)), `Forbidden path: ${p}`);
    ensure(isArtwork(p) || (sourceContext && p === googleSignInAsset.path) || !/\.(?:zip|7z|tar|gz|exe|dll|bin|db|sqlite\d*|pem|key|pfx|p12|crt|cer|jks|keystore|mp4|mov|mp3|wav|jpg|jpeg|png|webp|gif)$/i.test(p), `Unapproved file type: ${p}`);
    ensure(/^(?:docs|apps|packages|tools|scripts|tests)\//.test(p) || /^(?:[A-Za-z0-9_.-]+\.(?:md|json|ts|mjs|js|cjs|yaml|yml|txt)|\.gitignore|\.gitattributes|\.nvmrc|\.editorconfig)$/.test(p), `Outside repository allowlist: ${p}`);
    return p;
}
export function collisionCheck(paths) {
    const seen = new Map();
    const files = new Set();
    for (const p of paths) {
        portable(p);
        const parts = p.split('/');
        for (let i = 1; i <= parts.length; i++) {
            const prefix = parts.slice(0, i).join('/'), key = fold(prefix);
            ensure(!seen.has(key) || seen.get(key) === prefix, `Case collision: ${p}`);
            seen.set(key, prefix);
            if (i < parts.length)
                ensure(!files.has(key), `File/directory conflict: ${p}`);
            else {
                ensure(!files.has(key), `Duplicate path: ${p}`);
                ensure(![...seen.keys()].some(k => k.startsWith(key + '/')), `File/directory conflict: ${p}`);
                files.add(key);
            }
        }
    }
}
export function scan(bytes, p) {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    ensure(!bytes.includes(0), `Binary file requires review: ${p}`);
    scanSecrets(text, p);
}
function scanSecrets(text, p) {
    ensure(!/(?:-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----|\bAKIA[0-9A-Z]{16}\b|\bgh[pousr]_[A-Za-z0-9]{30,}\b|\bsk-[A-Za-z0-9_-]{32,}\b|(?:api[_-]?key|password|client[_-]?secret|access[_-]?token)\s*[:=]\s*["'][^"'\r\n]{12,}["'])/i.test(text), `Potential secret: ${p}`);
}
// Only repository payloads may use the binary branch; reports and manifests stay UTF-8.
// WebP bytes are collected for the sandboxed decoder after manifest checks.
export function scanRepositoryFile(bytes, p, artwork, { sourceContext = false } = {}) {
    allowed(p, { sourceContext });
    if (p === googleSignInAsset.path) {
        ensure(bytes.length === googleSignInAsset.bytes, `Google sign-in asset size mismatch: ${p}`);
        scanSecrets(bytes.toString('latin1'), p);
        ensure(sha(bytes) === googleSignInAsset.sha256, `Google sign-in asset SHA-256 mismatch: ${p}`);
        return;
    }
    if (!isArtwork(p)) return scan(bytes, p);
    inspectWebP(bytes);
    // Retain the heuristic for visible strings in binary streams; this is not DLP.
    scanSecrets(bytes.toString('latin1'), p);
    artwork.set(p, bytes);
}
// JSON.parse supplies grammar validation; walk its lexical tokens to reject ambiguous duplicate keys.
export function strictJSON(bytes) {
    ensure(bytes.length <= limits.manifest, 'Manifest too large');
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const value = JSON.parse(text);
    const tokens = text.match(/"(?:\\.|[^"\\])*"|[{}\[\]:,]|[^\s{}\[\]:,]+/gs) || [];
    let i = 0;
    function walk(depth = 0) { ensure(depth < 100, 'JSON nesting limit'); const t = tokens[i++]; if (t === '{') {
        const keys = new Set();
        if (tokens[i] === '}') {
            i++;
            return;
        }
        do {
            const k = JSON.parse(tokens[i++]);
            ensure(!keys.has(k), 'Duplicate JSON key');
            keys.add(k);
            i++;
            walk(depth + 1);
        } while (tokens[i++] === ',');
    }
    else if (t === '[') {
        if (tokens[i] === ']') {
            i++;
            return;
        }
        do {
            walk(depth + 1);
        } while (tokens[i++] === ',');
    } }
    walk();
    return value;
}
export function git(root, args, input) { try {
    return execFileSync('git', ['-C', root, '-c', 'core.fsmonitor=false', ...args], { input, maxBuffer: limits.total + 1024 ** 2, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' } });
}
catch {
    throw new Error(`Git operation failed: ${args[0]}`);
} }
const trim = b => b.toString('utf8').trim();
export function repo(cwd = process.cwd()) { return fs.realpathSync(trim(git(cwd, ['rev-parse', '--show-toplevel']))); }
export function tree(root) { return readTree(root, false); }
function readTree(root, checkpoint) {
    const head = trim(git(root, ['rev-parse', 'HEAD']));
    ensure(commitOK(head), 'Invalid Git HEAD');
    for (const name of ['MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'rebase-merge', 'rebase-apply', 'sequencer', 'BISECT_START']) {
        const p = trim(git(root, ['rev-parse', '--git-path', name]));
        ensure(!exists(path.resolve(root, p)), `Git operation in progress: ${name}`);
    }
    for (const item of git(root, ['ls-files', '-v', '-z']).toString('utf8').split('\0').filter(Boolean))
        ensure(item[0] === 'H', 'Unsupported index flags or unmerged entry');
    const files = new Map();
    for (const item of git(root, ['ls-tree', '-rz', '--full-tree', head]).toString('utf8').split('\0').filter(Boolean)) {
        const tab = item.indexOf('\t');
        const [mode, type, oid] = item.slice(0, tab).split(' ');
        const p = item.slice(tab + 1);
        portable(p);
        ensure(type === 'blob' && ['100644', '100755'].includes(mode), `Unsupported Git entry: ${p}`);
        ensure(!isBinaryAsset(p) || mode === '100644', `Binary asset must be a non-executable Git blob: ${p}`);
        files.set(p, { oid, mode });
    }
    collisionCheck([...files.keys()]);
    // Reject configured conversion hooks before status can examine file contents.
    const attr = git(root, ['check-attr', '-z', '--stdin', 'filter', 'working-tree-encoding', 'ident'], Buffer.from([...files.keys()].join('\0') + '\0')).toString().split('\0');
    for (let i = 0; i < attr.length - 1; i += 3)
        ensure(['unspecified', 'unset'].includes(attr[i + 2]), `Unsupported Git attribute: ${attr[i]}`);
    for (const p of files.keys()) if (isBinaryAsset(p)) binaryAssetAttributes(root, p);
    if (!checkpoint) ensure(!git(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--ignore-submodules=none']).length, 'Repository must be clean (including untracked files)');
    return { head, files };
}
export function safeTarget(root, p, missing = true) {
    portable(p);
    let current = root;
    const parts = p.split('/');
    for (let i = 0; i < parts.length; i++) {
        const parent = current;
        current = path.join(current, parts[i]);
        const parentStat = exists(parent);
        if (parentStat) {
            ensure(parentStat.isDirectory() && !parentStat.isSymbolicLink(), 'Unsafe parent directory');
            const matches = fs.readdirSync(parent).filter(x => fold(x) === fold(parts[i]));
            ensure(matches.length === 0 || (matches.length === 1 && matches[0] === parts[i]), `Filesystem case collision: ${p}`);
        }
        const s = exists(current);
        if (!s) {
            ensure(missing, `Missing path: ${p}`);
            continue;
        }
        ensure(!s.isSymbolicLink() && fs.realpathSync(current) === current, `Link or redirected path: ${p}`);
        ensure(i === parts.length - 1 ? s.isFile() && s.nlink === 1 : s.isDirectory(), `Unsafe file or parent: ${p}`);
    }
    return current;
}
function attributes(root, p) { const a = git(root, ['check-attr', '-z', 'filter', 'working-tree-encoding', 'ident', '--', p]).toString().split('\0'); for (let i = 0; i < a.length - 1; i += 3)
    ensure(['unspecified', 'unset'].includes(a[i + 2]), `Unsupported Git attribute: ${p}`); }
function binaryAssetAttributes(root, p) {
    const a = git(root, ['check-attr', '-z', 'text', 'eol', 'crlf', '--', p]).toString().split('\0');
    ensure(a[2] === 'unset' && ['unspecified', 'unset'].includes(a[5]) && ['unspecified', 'unset'].includes(a[8]), `Asset requires explicit binary Git attributes: ${p}`);
}
export function blob(root, entry) { return git(root, ['cat-file', 'blob', entry.oid]); }
export function verifyTracked(root, p, entry) {
    attributes(root, p);
    const target = safeTarget(root, p, false);
    if (isBinaryAsset(p)) {
        binaryAssetAttributes(root, p);
        const blobSize = Number(trim(git(root, ['cat-file', '-s', entry.oid])));
        const max = p === googleSignInAsset.path ? googleSignInAsset.bytes : artworkLimits.bytes;
        const label = p === googleSignInAsset.path ? 'Google sign-in asset' : 'artwork';
        ensure(Number.isSafeInteger(blobSize) && blobSize <= max && fs.statSync(target).size <= max, `Oversize tracked ${label}: ${p}`);
    }
    const raw = fs.readFileSync(target);
    const canonical = blob(root, entry);
    ensure(raw.equals(canonical) || (!isBinaryAsset(p) && Buffer.from(raw.toString('utf8').replace(/\r\n/g, '\n')).equals(canonical)), `Worktree differs from canonical blob: ${p}`);
    ensure(trim(git(root, ['hash-object', '--path=' + p, '--stdin'], raw)) === entry.oid, `Git clean conversion mismatch: ${p}`);
    return { raw, canonical, mode: fs.statSync(target).mode };
}
function exactKeys(value, keys) { ensure(value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k)), 'Invalid manifest fields'); }
export function validateDelivery(entries, { workUnit, revision, scopes, allowDelete = false, applying = false }) {
    collisionCheck([...entries.keys()]);
    const raw = entries.get('DELIVERY_MANIFEST.json');
    ensure(raw, 'Missing delivery manifest');
    const m = strictJSON(raw);
    exactKeys(m, ['schemaVersion', 'archiveType', 'workUnit', 'revision', 'baselineCommit', 'files', 'scope', 'reportHashes', 'testReport', 'acceptanceReport', 'manualAcceptancePending', 'commitPerformed']);
    ensure(m.schemaVersion === 1 && m.archiveType === 'delivery' && idOK(m.workUnit) && m.workUnit === workUnit && Number.isSafeInteger(m.revision) && m.revision > 0 && m.revision === revision && commitOK(m.baselineCommit) && m.manualAcceptancePending === true && m.commitPerformed === false, 'Invalid delivery identity');
    ensure(Array.isArray(m.scope) && m.scope.length && Array.isArray(scopes) && scopes.length, 'Explicit scope required');
    const inside = (p, s) => s.endsWith('/') ? p.startsWith(s) : p === s;
    for (const s of [...m.scope, ...scopes])
        allowed(s.endsWith('/') ? s + 'placeholder.md' : s);
    ensure(Array.isArray(m.files) && m.files.length && m.files.length <= limits.entries, 'Invalid file operations');
    collisionCheck(m.files.map(f => f.path));
    const expected = new Set(['DELIVERY_MANIFEST.json']);
    const artwork = new Map();
    ensure(!m.files.some(f => isArtwork(f.path)) || !m.files.some(f => f.path.split('/').at(-1) === '.gitattributes'), 'Artwork and Git attribute changes require separate deliveries');
    for (const f of m.files) {
        exactKeys(f, ['path', 'operation', 'expectedOldSha256', 'replacementSha256']);
        allowed(f.path);
        ensure(m.scope.some(s => inside(f.path, s)) && scopes.some(s => inside(f.path, s)), `Out of authorized scope: ${f.path}`);
        ensure(['add', 'modify', 'delete'].includes(f.operation), 'Invalid operation');
        ensure(f.operation === 'add' ? f.expectedOldSha256 === null : hashOK(f.expectedOldSha256), 'Invalid old hash');
        ensure(f.operation === 'delete' ? f.replacementSha256 === null : hashOK(f.replacementSha256), 'Invalid replacement hash');
        ensure(f.operation !== 'modify' || f.replacementSha256 !== f.expectedOldSha256, 'No-op modification');
        if (f.operation === 'delete') {
            ensure(!applying || allowDelete, 'Deletion requires explicit authorization');
            continue;
        }
        const key = 'replacement_files/' + f.path;
        expected.add(key);
        const b = entries.get(key);
        ensure(b && sha(b) === f.replacementSha256, `Replacement hash mismatch: ${f.path}`);
        scanRepositoryFile(b, f.path, artwork);
        if (f.path.split('/').at(-1) === '.gitattributes')
            ensure(!/(?:^|\s)(?:filter|working-tree-encoding|ident)(?:[=\s]|$)/m.test(b.toString('utf8')), 'Unsupported delivered Git attribute');
    }
    ensure(m.reportHashes && typeof m.reportHashes === 'object' && !Array.isArray(m.reportHashes), 'Invalid report hashes');
    for (const [p, h] of Object.entries(m.reportHashes)) {
        portable(p);
        ensure(p === 'README.md' || p.startsWith('reports/'), 'Invalid report path');
        const b = entries.get(p);
        ensure(hashOK(h) && b && sha(b) === h, `Report hash mismatch: ${p}`);
        scan(b, p);
        expected.add(p);
    }
    ensure(expected.has('README.md') && m.testReport.startsWith('reports/') && m.acceptanceReport.startsWith('reports/') && expected.has(m.testReport) && expected.has(m.acceptanceReport), 'Missing required reports');
    ensure(entries.size === expected.size && [...entries.keys()].every(p => expected.has(p)), 'Unexpected archive entry');
    decodeArtwork(artwork);
    return m;
}
export function preflight(root, m) {
    const state = tree(root);
    ensure(state.head === m.baselineCommit, 'Wrong Git baseline');
    // A later Git-attribute change affecting a binary asset needs separate policy review.
    const binaryPaths = [...state.files.keys()].filter(isBinaryAsset);
    ensure(!m.files.some(f => f.path.split('/').at(-1) === '.gitattributes' && binaryPaths.some(p => p.startsWith(f.path.slice(0, -'.gitattributes'.length)))), 'Git attribute changes affecting tracked binary assets require separate policy review');
    collisionCheck([...state.files.keys(), ...m.files.filter(f => f.operation === 'add').map(f => f.path)]);
    const snapshots = new Map();
    for (const f of m.files) {
        const target = safeTarget(root, f.path);
        const entry = state.files.get(f.path);
        if (f.operation === 'add') {
            ensure(!entry && !exists(target), `Addition already exists: ${f.path}`);
            attributes(root, f.path);
            if (isArtwork(f.path)) binaryAssetAttributes(root, f.path);
        }
        else {
            ensure(entry, `Missing tracked file: ${f.path}`);
            const s = verifyTracked(root, f.path, entry);
            ensure(sha(s.canonical) === f.expectedOldSha256, `Old hash mismatch: ${f.path}`);
            snapshots.set(f.path, s);
        }
    }
    return snapshots;
}
function treeBinaryAssetPaths(root, m) {
    const paths = new Set(git(root, ['ls-files', '-z']).toString('utf8').split('\0').filter(isBinaryAsset));
    for (const f of m.files) if (isArtwork(f.path)) {
        if (f.operation === 'delete') paths.delete(f.path);
        else paths.add(f.path);
    }
    return paths;
}
// Fault callback is internal test injection only, never exposed through the CLI.
export function applyDelivery(root, entries, options, fault = () => { }) {
    const m = validateDelivery(entries, options);
    return applyOperations(root, entries, options, m, () => preflight(root, m), null, fault);
}
function applyOperations(root, entries, options, m, checkBefore, checkAfter, fault) {
    const originals = checkBefore();
    if (!options.applying)
        return m;
    const originalIndex = git(root, ['ls-files', '-s', '-z']);
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'cruxable-recovery-'));
    fs.chmodSync(scratch, 0o700);
    const journal = { root, baseline: m.baselineCommit, operations: m.files, completed: [], createdDirs: [], active: null };
    const save = () => { fs.writeFileSync(path.join(scratch, 'journal.tmp'), JSON.stringify(journal, null, 2), { mode: 0o600 }); fs.renameSync(path.join(scratch, 'journal.tmp'), path.join(scratch, 'journal.json')); };
    const changed = [];
    const created = [];
    try {
        for (const [p, s] of originals) {
            const out = path.join(scratch, 'originals', p);
            fs.mkdirSync(path.dirname(out), { recursive: true, mode: 0o700 });
            fs.writeFileSync(out, s.raw, { mode: 0o600 });
        }
        for (const f of m.files)
            if (f.operation !== 'delete') {
                const out = path.join(scratch, 'replacements', f.path);
                fs.mkdirSync(path.dirname(out), { recursive: true, mode: 0o700 });
                fs.writeFileSync(out, entries.get('replacement_files/' + f.path), { mode: 0o600 });
            }
        save();
        checkBefore();
        for (const f of m.files) {
            fault('before', f);
            const target = safeTarget(root, f.path);
            const before = originals.get(f.path);
            ensure(before ? exists(target) && fs.readFileSync(target).equals(before.raw) : !exists(target), `Concurrent change: ${f.path}`);
            journal.active = f.path;
            save();
            const missing = [];
            let d = path.dirname(target);
            while (d !== root && !exists(d)) {
                missing.push(d);
                d = path.dirname(d);
            }
            for (const dir of missing.reverse()) {
                fs.mkdirSync(dir);
                created.push(dir);
                journal.createdDirs.push(path.relative(root, dir));
                save();
            }
            if (f.operation === 'delete') {
                fs.unlinkSync(target);
                changed.push(f);
            }
            else if (f.operation === 'add') {
                const fd = fs.openSync(target, 'wx', 0o644);
                changed.push(f);
                try {
                    fs.writeFileSync(fd, entries.get('replacement_files/' + f.path));
                }
                finally {
                    fs.closeSync(fd);
                }
            }
            else {
                const temp = fs.mkdtempSync(path.join(path.dirname(target), '.crx-stage-'));
                try {
                    const staged = path.join(temp, 'file');
                    fs.writeFileSync(staged, entries.get('replacement_files/' + f.path), { mode: before.mode & 0o777 });
                    fs.renameSync(staged, target);
                    changed.push(f);
                }
                finally {
                    fs.rmSync(temp, { recursive: true, force: true });
                }
            }
            journal.completed.push(f.path);
            journal.active = null;
            save();
            fault('after', f);
        }
        ensure(trim(git(root, ['rev-parse', 'HEAD'])) === m.baselineCommit, 'HEAD changed during apply');
        ensure(git(root, ['ls-files', '-s', '-z']).equals(originalIndex), 'Git index changed during apply');
        // Recheck binary conversion policy before Git status can invoke conversion.
        for (const p of treeBinaryAssetPaths(root, m)) {
            attributes(root, p);
            binaryAssetAttributes(root, p);
            const raw = fs.readFileSync(safeTarget(root, p, false));
            ensure(git(root, ['hash-object', '--path=' + p, '--stdin'], raw).equals(git(root, ['hash-object', '--no-filters', '--stdin'], raw)), `Binary asset Git conversion mismatch: ${p}`);
        }
        if (checkAfter) checkAfter();
        else {
            const changedPaths = git(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames']).toString().split('\0').filter(Boolean).map(x => x.slice(3)).sort();
            ensure(JSON.stringify(changedPaths) === JSON.stringify(m.files.map(f => f.path).sort()), 'Unexpected Git status after apply');
        }
        for (const f of m.files) {
            const target = safeTarget(root, f.path);
            ensure(f.operation === 'delete' ? !exists(target) : sha(fs.readFileSync(target)) === f.replacementSha256, `Post-write verification failed: ${f.path}`);
        }
        fs.rmSync(scratch, { recursive: true, force: true });
        return m;
    }
    catch (error) {
        let recoveryFailed = false;
        for (const f of changed.reverse()) {
            try {
                fault('rollback', f);
                const target = safeTarget(root, f.path);
                const before = originals.get(f.path);
                if (before) {
                    fs.writeFileSync(target, before.raw, { mode: before.mode & 0o777 });
                    ensure(fs.readFileSync(target).equals(before.raw), 'Rollback mismatch');
                }
                else if (exists(target))
                    fs.unlinkSync(target);
            }
            catch {
                recoveryFailed = true;
            }
        }
        for (const dir of created.reverse()) {
            try {
                fs.rmdirSync(dir);
            }
            catch {
                recoveryFailed = true;
            }
        }
        if (!recoveryFailed && checkAfter) {
            try { checkBefore(); } catch { recoveryFailed = true; }
        }
        if (recoveryFailed) {
            throw new Error(`Apply failed; recovery incomplete. Inspect ${scratch}`);
        }
        fs.rmSync(scratch, { recursive: true, force: true });
        throw error;
    }
}

// Checkpoint exchange is deliberately separate from clean-baseline exchange. A
// checkpoint is a reviewed cumulative v1 delivery, not an arbitrary dirty tree.
function checkpointManifest(entries, workUnit, revision) {
    const raw = entries.get('DELIVERY_MANIFEST.json');
    ensure(raw, 'Missing checkpoint manifest');
    const header = strictJSON(raw);
    const m = validateDelivery(entries, { workUnit: workUnit ?? header.workUnit, revision: revision ?? header.revision, scopes: header.scope });
    // Policy changes need a separate clean-baseline delivery. In particular, do
    // not allow a checkpoint to redefine the status/attribute rules used below.
    ensure(!m.files.some(f => /(?:^|\/)(?:\.gitignore|\.gitattributes)$/.test(f.path)), 'Checkpoint Git policy changes require clean-baseline exchange');
    return m;
}
function checkpointIndex(root, state) {
    const rows = git(root, ['ls-files', '-s', '-z']).toString('utf8').split('\0').filter(Boolean);
    ensure(rows.length === state.files.size, 'Checkpoint index differs from HEAD');
    for (const row of rows) {
        const tab = row.indexOf('\t');
        const [mode, oid, stage] = row.slice(0, tab).split(' ');
        const entry = state.files.get(row.slice(tab + 1));
        ensure(stage === '0' && entry?.mode === mode && entry.oid === oid, 'Checkpoint index differs from HEAD');
    }
}
// Batch baseline reads and Git conversion checks: Windows Git process startup
// is relatively expensive; do not launch thousands of commands per revision.
function checkpointBlobs(root, state) {
    ensure(state.files.size <= limits.entries, 'Checkpoint baseline entry limit');
    const oids = [...new Set([...state.files.values()].map(f => f.oid))];
    const input = Buffer.from(oids.join('\n') + (oids.length ? '\n' : ''));
    const rows = git(root, ['cat-file', '--batch-check'], input).toString().split('\n').filter(Boolean);
    ensure(rows.length === oids.length, 'Invalid baseline blob inventory');
    const pinnedOid = state.files.get(googleSignInAsset.path)?.oid;
    let total = 0;
    for (let i = 0; i < rows.length; i++) {
        const [oid, type, length] = rows[i].split(' ');
        const size = Number(length);
        ensure(oid === oids[i] && type === 'blob' && Number.isSafeInteger(size) && size >= 0 && size <= limits.file, 'Oversize or invalid checkpoint baseline blob');
        ensure(oid !== pinnedOid || size <= googleSignInAsset.bytes, 'Oversize checkpoint Google sign-in asset');
        total += size;
        ensure(total <= limits.total, 'Checkpoint baseline size limit');
    }
    const bytes = git(root, ['cat-file', '--batch'], input), result = new Map();
    let offset = 0;
    for (const row of rows) {
        const [oid, , length] = row.split(' '), size = Number(length);
        const prefix = Buffer.from(row + '\n');
        ensure(bytes.subarray(offset, offset + prefix.length).equals(prefix), 'Invalid baseline blob stream');
        offset += prefix.length;
        ensure(offset + size < bytes.length && bytes[offset + size] === 10, 'Truncated baseline blob stream');
        result.set(oid, bytes.subarray(offset, offset + size));
        offset += size + 1;
    }
    ensure(offset === bytes.length, 'Unexpected baseline blob bytes');
    return result;
}
function checkpointPlan(root, m, state, blobs) {
    ensure(state.head === m.baselineCommit, 'Wrong Git baseline');
    const files = new Map(m.files.map(f => [f.path, f]));
    collisionCheck([...state.files.keys(), ...m.files.filter(f => f.operation === 'add').map(f => f.path)]);
    const attr = git(root, ['check-attr', '-z', '--stdin', 'filter', 'working-tree-encoding', 'ident'], Buffer.from(m.files.map(f => f.path).join('\0') + '\0')).toString().split('\0');
    for (let i = 0; i < attr.length - 1; i += 3) ensure(['unspecified', 'unset'].includes(attr[i + 2]), `Unsupported Git attribute: ${attr[i]}`);
    for (const f of m.files) {
        const old = state.files.get(f.path);
        ensure(f.operation === 'add' ? !old : !!old, `Checkpoint operation inconsistent with HEAD: ${f.path}`);
        if (old) ensure(sha(blobs.get(old.oid)) === f.expectedOldSha256, `Checkpoint old hash mismatch: ${f.path}`);
        if (isArtwork(f.path)) binaryAssetAttributes(root, f.path);
    }
    return files;
}
function verifyCheckpointState(root, m, entries) {
    const state = readTree(root, true);
    checkpointIndex(root, state);
    const blobs = checkpointBlobs(root, state);
    const changes = checkpointPlan(root, m, state, blobs);
    const expected = m.files.map(f => ({ add: '??', modify: ' M', delete: ' D' }[f.operation]) + ' ' + f.path).sort();
    const actual = git(root, ['status', '--porcelain=v1', '-z', '--untracked-files=all', '--no-renames', '--ignore-submodules=none']).toString('utf8').split('\0').filter(Boolean).sort();
    ensure(JSON.stringify(actual) === JSON.stringify(expected), 'Working tree does not match checkpoint status (local or staged changes)');
    const snapshots = new Map(), unchanged = [];
    let total = 0;
    for (const p of new Set([...state.files.keys(), ...changes.keys()])) {
        const f = changes.get(p), old = state.files.get(p);
        const target = safeTarget(root, p);
        if (f?.operation === 'delete') {
            ensure(!exists(target), `Checkpoint deleted path exists: ${p}`);
            continue;
        }
        const stat = exists(target);
        const max = p === googleSignInAsset.path ? googleSignInAsset.bytes : isArtwork(p) ? artworkLimits.bytes : limits.file;
        ensure(stat && stat.size <= max, `Missing or oversized checkpoint file: ${p}`);
        if (process.platform !== 'win32') ensure(Boolean(stat.mode & 0o111) === (old?.mode === '100755'), `Checkpoint executable mode differs: ${p}`);
        const raw = fs.readFileSync(target);
        const canonical = f ? entries.get('replacement_files/' + p) : blobs.get(old.oid);
        ensure(canonical.length <= max, `Oversize checkpoint canonical file: ${p}`);
        if (f) ensure(raw.equals(canonical), `Checkpoint file differs: ${p}`);
        else {
            ensure(raw.equals(canonical) || (!isBinaryAsset(p) && Buffer.from(raw.toString('utf8').replace(/\r\n/g, '\n')).equals(canonical)), `Worktree differs from canonical blob: ${p}`);
            unchanged.push(p);
        }
        if (f && isArtwork(p)) ensure(git(root, ['hash-object', '--path=' + p, '--stdin'], raw).equals(git(root, ['hash-object', '--no-filters', '--stdin'], raw)), `Artwork Git conversion mismatch: ${p}`);
        total += raw.length;
        ensure(total <= limits.total, 'Checkpoint size limit');
        snapshots.set(p, { raw, canonical, mode: stat.mode });
    }
    // Check Git's clean conversions for unchanged baseline files without writing objects.
    if (unchanged.length) {
        const hashes = git(root, ['hash-object', '--stdin-paths'], Buffer.from(unchanged.join('\n') + '\n')).toString().split('\n').filter(Boolean);
        ensure(hashes.length === unchanged.length, 'Invalid checkpoint clean hash inventory');
        for (let i = 0; i < unchanged.length; i++) ensure(hashes[i] === state.files.get(unchanged[i]).oid, `Git clean conversion mismatch: ${unchanged[i]}`);
    }
    return { head: state.head, files: new Map([...snapshots.keys()].map(p => [p, state.files.get(p)])), snapshots, state, blobs };
}
export function verifyCheckpoint(root, entries) {
    const m = checkpointManifest(entries);
    const state = verifyCheckpointState(root, m, entries);
    return { ...state, checkpoint: { workUnit: m.workUnit, revision: m.revision, manifestSha256: sha(entries.get('DELIVERY_MANIFEST.json')) }, dirtyPaths: m.files.map(f => f.path).sort() };
}
// A compact archive contains the next cumulative manifest/reports and only
// replacement payloads whose bytes differ from the previous checkpoint.
export function expandIncremental(entries, checkpointEntries) {
    const descriptor = entries.get('INCREMENTAL_MANIFEST.json');
    if (!descriptor) return entries;
    const d = strictJSON(descriptor);
    exactKeys(d, ['schemaVersion', 'archiveType', 'checkpointManifestSha256']);
    ensure(d.schemaVersion === 1 && d.archiveType === 'incremental-delivery' && d.checkpointManifestSha256 === sha(checkpointEntries.get('DELIVERY_MANIFEST.json')), 'Wrong incremental checkpoint manifest');
    const m = strictJSON(entries.get('DELIVERY_MANIFEST.json'));
    ensure(Array.isArray(m.files) && m.files.length <= limits.entries, 'Invalid incremental inventory');
    const expanded = new Map(entries);
    expanded.delete('INCREMENTAL_MANIFEST.json');
    for (const f of m.files) {
        allowed(f.path);
        if (f.operation === 'delete') continue;
        const key = 'replacement_files/' + f.path;
        const prior = checkpointEntries.get(key);
        if (!expanded.has(key)) {
            ensure(prior && sha(prior) === f.replacementSha256, `Missing incremental payload: ${f.path}`);
            expanded.set(key, prior);
        }
    }
    let total = 0;
    for (const bytes of expanded.values()) { total += bytes.length; ensure(total <= limits.total && bytes.length <= limits.file, 'Expanded delivery size limit'); }
    ensure(expanded.size <= limits.entries, 'Expanded delivery entry limit');
    return expanded;
}
export function applyIncremental(root, checkpointEntries, inputEntries, options, fault = () => {}) {
    const prior = checkpointManifest(checkpointEntries, options.workUnit);
    const entries = expandIncremental(inputEntries, checkpointEntries);
    const next = checkpointManifest(entries, options.workUnit, options.revision);
    ensure(next.revision === prior.revision + 1 && prior.baselineCommit === next.baselineCommit, 'Checkpoint revision or baseline mismatch');
    const before = verifyCheckpointState(root, prior, checkpointEntries);
    const nextChanges = checkpointPlan(root, next, before.state, before.blobs);
    const prevChanges = new Map(prior.files.map(f => [f.path, f]));
    const delta = [];
    const payloads = new Map();
    const artwork = new Map();
    ensure(Array.isArray(options.scopes) && options.scopes.length, 'Explicit scope required');
    for (const s of options.scopes) allowed(s.endsWith('/') ? s + 'placeholder.md' : s);
    for (const p of [...new Set([...prevChanges.keys(), ...nextChanges.keys()])].sort()) {
        const old = before.snapshots.get(p)?.canonical;
        const f = nextChanges.get(p);
        const replacement = f ? f.operation === 'delete' ? undefined : entries.get('replacement_files/' + p) : before.state.files.has(p) ? before.blobs.get(before.state.files.get(p).oid) : undefined;
        if (!old && !replacement || old && replacement && old.equals(replacement)) continue;
        const operation = !old ? 'add' : !replacement ? 'delete' : 'modify';
        ensure(options.scopes.some(s => s.endsWith('/') ? p.startsWith(s) : p === s), `Out of authorized incremental scope: ${p}`);
        ensure(operation !== 'delete' || !options.applying || options.allowDelete, 'Deletion requires explicit authorization');
        if (operation === 'add') ensure(!exists(safeTarget(root, p)), `Addition already exists: ${p}`);
        if (replacement) {
            scanRepositoryFile(replacement, p, artwork);
            payloads.set('replacement_files/' + p, replacement);
        }
        delta.push({ path: p, operation, expectedOldSha256: old ? sha(old) : null, replacementSha256: replacement ? sha(replacement) : null });
    }
    ensure(delta.length, 'No incremental changes');
    decodeArtwork(artwork);
    const m = { ...next, files: delta };
    const checkBefore = () => {
        const verified = verifyCheckpointState(root, prior, checkpointEntries);
        for (const f of delta.filter(f => f.operation === 'add')) ensure(!exists(safeTarget(root, f.path)), `Addition already exists: ${f.path}`);
        return new Map(delta.filter(f => f.operation !== 'add').map(f => [f.path, verified.snapshots.get(f.path)]));
    };
    const checkAfter = () => verifyCheckpointState(root, next, entries);
    return applyOperations(root, payloads, options, m, checkBefore, checkAfter, fault);
}
