import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { allowed, collisionCheck, ensure, git, limits, scanRepositoryFile, sha, strictJSON, tree, verifyTracked, verifyCheckpoint } from './core.mjs';
import { decodeArtwork, isArtwork } from './webp.mjs';
const roots = ['AGENTS.md', 'ARCHITECTURE.md', 'PROJECT_STATE.md', 'README.md'];
const requiredWorkspace = ['package.json', 'package-lock.json', 'tsconfig.json', 'apps/elementary/package.json', 'apps/elementary/index.html', 'apps/elementary/src/main.tsx', 'packages/ui/package.json', 'tools/context/cli.mjs', 'vitest.config.ts', 'playwright.config.ts'];
const excludedCategories = ['secrets', 'real student data', 'node_modules', 'generated output', 'prior archives', 'unreviewed media'];
export function buildContext(root, { workUnit, module, mode = 'full', include = [], checkpointEntries }) {
    const id = workUnit || module;
    ensure(typeof id === 'string' && /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/.test(id) && !(workUnit && module), 'Supply one valid work-unit or module ID');
    ensure(['planning', 'focused', 'full'].includes(mode) && (!module || mode !== 'full'), 'Invalid export scope');
    const policy = { sourceContext: mode !== 'planning' };
    const state = checkpointEntries ? verifyCheckpoint(root, checkpointEntries) : tree(root);
    const all = [...state.files.keys()];
    const allBytes = new Map();
    const artwork = new Map();
    function bytes(p) { if (!allBytes.has(p)) {
        allowed(p, policy);
        const b = checkpointEntries ? state.snapshots.get(p).canonical : verifyTracked(root, p, state.files.get(p)).canonical;
        ensure(b.length <= limits.file, `Oversize file: ${p}`);
        scanRepositoryFile(b, p, artwork, policy);
        allBytes.set(p, b);
    } return allBytes.get(p); }
    const required = new Set(roots);
    const selected = new Set();
    const missing = new Set();
    const addPrefix = prefix => { const matches = all.filter(p => prefix.endsWith('/') ? p.startsWith(prefix) : p === prefix); if (!matches.length)
        missing.add(prefix); for (const p of matches)
        selected.add(p); };
    const moduleSeen = new Set();
    function selectModule(id) { ensure(typeof id === 'string' && /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/.test(id), 'Invalid upstream module ID'); if (moduleSeen.has(id))
        return; moduleSeen.add(id); const manifest = `docs/modules/${id}/CONTEXT_MANIFEST.json`; required.add(manifest); addPrefix(`docs/modules/${id}/`); if (state.files.has(manifest)) {
        const m = strictJSON(bytes(manifest));
        for (const p of m.requiredDocuments || [])
            required.add(p);
        for (const dep of m.upstreamModules || [])
            selectModule(dep);
    } }
    if (module)
        selectModule(module);
    if (workUnit) {
        const prefix = `docs/work_units/${workUnit}/`;
        if (mode !== 'planning' || all.some(p => p.startsWith(prefix)))
            addPrefix(prefix);
        if (mode !== 'planning')
            required.add(prefix + 'WORK_REQUEST.md');
    }
    for (const prefix of ['docs/governance/', 'docs/architecture/', 'docs/state/', 'docs/milestones/POC/', 'docs/templates/'])
        addPrefix(prefix);
    for (const p of ['docs/master/MASTER_MODULE_REGISTER.md', 'docs/master/MASTER_DEPENDENCY_MAP.md', 'docs/master/MASTER_ROADMAP.md', 'docs/master/MODULE_INDEX.json', 'docs/master/FRAMEWORK_DECISIONS.md'])
        required.add(p);
    // Living future guidance travels with every capsule; no extra source or binary assets.
    for (const p of all.filter(p => /^docs\/master\/(?:FUTURE_[A-Z_]+|RESOURCE_EFFICIENCY_STRATEGY)\.md$/.test(p)))
        required.add(p);
    if (mode === 'planning' && workUnit && !module) {
        for (const p of all.filter(p => /^docs\/modules\/[^/]+\/(?:MODULE_PLAN|MODULE_STATE|WORK_UNIT_ROADMAP|IMPLEMENTATION_REFERENCES)\.md$/.test(p)))
            selected.add(p);
    }
    if (mode !== 'planning') {
        for (const p of requiredWorkspace)
            required.add(p);
        for (const p of all.filter(p => !p.startsWith('docs/')))
            selected.add(p);
    }
    if (mode === 'full')
        for (const p of all)
            selected.add(p);
    for (const p of include) {
        allowed(p.endsWith('/') ? p + 'placeholder.md' : p, policy);
        if (mode === 'planning')
            ensure(p.startsWith('docs/') || /\.md$/.test(p), 'Planning includes documentation only');
        addPrefix(p);
    }
    for (const p of required) {
        allowed(p, policy);
        if (state.files.has(p))
            selected.add(p);
        else
            missing.add(p);
    }
    ensure(mode === 'planning' || !missing.size, `Missing required inputs: ${[...missing].join(', ')}`);
    if (mode !== 'planning')
        validateWorkspaceInputs(all, bytes);
    const resolvedFiles = [...selected].sort();
    collisionCheck(resolvedFiles);
    ensure(!selected.has('CONTEXT_MANIFEST.json'), 'Reserved context path');
    const entries = new Map();
    let total = 0;
    for (const p of resolvedFiles) {
        const b = bytes(p);
        total += b.length;
        ensure(total <= limits.total, 'Context too large');
        entries.set(p, b);
    }
    decodeArtwork(artwork);
    const manifest = { schemaVersion: checkpointEntries ? 2 : 1, ...(checkpointEntries ? { checkpoint: state.checkpoint } : {}), archiveType: module ? 'module-context' : 'work-unit-context', ...(module ? { module } : { workUnit }), baselineCommit: state.head, dirtyPaths: checkpointEntries ? state.dirtyPaths : [], validationScope: mode, requiredDocuments: [...required].filter(p => p.endsWith('.md') || p.startsWith('docs/')).sort(), sourceSelectors: include, resolvedFiles, missingRequired: [...missing].sort(), toolchain: { node: process.version, npm: process.env.npm_config_user_agent?.match(/npm\/([^ ]+)/)?.[1] || 'not captured (direct node invocation)', git: git(root, ['--version']).toString().trim(), platform: process.platform }, fileHashes: Object.fromEntries([...entries].map(([p, b]) => [p, sha(b)])), excludedCategories };
    entries.set('CONTEXT_MANIFEST.json', Buffer.from(JSON.stringify(manifest, null, 2) + '\n'));
    ensure((checkpointEntries ? verifyCheckpoint(root, checkpointEntries) : tree(root)).head === state.head, 'Baseline changed during export');
    return entries;
}
export function verifyContext(entries) {
    const b = entries.get('CONTEXT_MANIFEST.json');
    ensure(b, 'Missing context manifest');
    const m = strictJSON(b);
    ensure([1, 2].includes(m.schemaVersion) && ['module-context', 'work-unit-context'].includes(m.archiveType) && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(m.baselineCommit) && ['full', 'focused', 'planning'].includes(m.validationScope) && Array.isArray(m.dirtyPaths) && (m.schemaVersion === 2 || !m.dirtyPaths.length), 'Invalid context manifest');
    if (m.schemaVersion === 2) {
        ensure(m.checkpoint && /^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+$/.test(m.checkpoint.workUnit) && Number.isSafeInteger(m.checkpoint.revision) && m.checkpoint.revision > 0 && /^[a-f0-9]{64}$/.test(m.checkpoint.manifestSha256), 'Invalid context checkpoint');
        collisionCheck(m.dirtyPaths);
        for (const p of m.dirtyPaths) allowed(p);
    } else ensure(!Object.hasOwn(m, 'checkpoint'), 'Unexpected context checkpoint');
    ensure(Array.isArray(m.resolvedFiles) && Array.isArray(m.missingRequired) && m.fileHashes && typeof m.fileHashes === 'object', 'Invalid context inventory');
    collisionCheck(m.resolvedFiles);
    ensure(m.resolvedFiles.length === entries.size - 1 && Object.keys(m.fileHashes).length === m.resolvedFiles.length, 'Context inventory mismatch');
    const artwork = new Map();
    const policy = { sourceContext: m.validationScope !== 'planning' };
    for (const p of m.resolvedFiles) {
        allowed(p, policy);
        ensure(m.validationScope !== 'planning' || !isArtwork(p), 'Planning context cannot contain artwork');
        const bytes = entries.get(p);
        ensure(bytes && sha(bytes) === m.fileHashes[p], `Context hash mismatch: ${p}`);
        scanRepositoryFile(bytes, p, artwork, policy);
    }
    ensure(m.validationScope === 'planning' || !m.missingRequired.length, 'Incomplete executable context');
    decodeArtwork(artwork);
    return m;
}
export function scratchVerify(entries) { const m = verifyContext(entries); const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'cruxable-context-')); try {
    for (const p of m.resolvedFiles) {
        const target = path.join(scratch, p);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, entries.get(p), { flag: 'wx' });
        ensure(sha(fs.readFileSync(target)) === m.fileHashes[p], `Scratch mismatch: ${p}`);
    }
    return m;
}
finally {
    fs.rmSync(scratch, { recursive: true, force: true });
} }
// This is a conservative manifest/lock consistency check, not a dependency resolver.
// npm ci and the architecture/build gates remain necessary for executable closure.
export function validateWorkspaceInputs(all, bytes) {
    const lock = strictJSON(bytes('package-lock.json'));
    ensure(lock.lockfileVersion === 3 && lock.packages, 'Expected npm lockfile v3');
    const manifests = all.filter(p => p === 'package.json' || /^(?:apps|packages)\/[^/]+\/package\.json$/.test(p));
    const fields = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];
    const keys = o => Object.keys(o || {}).sort();
    const same = (a, b) => JSON.stringify(keys(a)) === JSON.stringify(keys(b)) && keys(a).every(k => a[k] === b[k]);
    for (const p of manifests) {
        const dir = p === 'package.json' ? '' : p.slice(0, -'/package.json'.length);
        const pkg = strictJSON(bytes(p));
        const record = lock.packages[dir];
        ensure(record && record.name === pkg.name && record.version === pkg.version, `Missing or stale lock record: ${p}`);
        for (const f of fields)
            ensure(same(pkg[f], record[f]), `Stale lock dependencies: ${p} (${f})`);
        if (dir) {
            const link = lock.packages['node_modules/' + pkg.name];
            ensure(link?.link === true && link.resolved === dir, `Missing workspace link: ${p}`);
        }
        for (const f of ['dependencies', 'devDependencies', 'optionalDependencies'])
            for (const dep of keys(pkg[f]))
                ensure(lock.packages[`${dir ? dir + '/' : ''}node_modules/${dep}`] || lock.packages['node_modules/' + dep], `Missing locked dependency: ${dep}`);
    }
}
