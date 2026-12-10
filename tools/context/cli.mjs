import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { applyDelivery, applyIncremental, ensure, git, repo, verifyCheckpoint } from './core.mjs';
const help = `Cruxable Git-based exchange (run from repository root or subdirectory)
  export --work-unit ID [--mode full|focused|planning] [--include PATH ...] [--output ZIP] [--checkpoint CUMULATIVE_ZIP]
  export --module ID --mode planning|focused [--include PATH ...] [--output ZIP] [--checkpoint CUMULATIVE_ZIP]
  verify-checkpoint --checkpoint CUMULATIVE_ZIP
  apply --checkpoint CUMULATIVE_ZIP --archive NEXT_ZIP --work-unit ID --revision N --scope PATH [--scope PATH ...] [--apply] [--allow-delete]
  apply --archive ZIP --work-unit ID --revision N --scope PATH [--scope PATH ...] [--apply] [--allow-delete]
  Scope is an exact repository path or directory prefix ending in '/'. Default apply is preview only.
  Export output defaults to ignored .exchange/ID-MODE.zip; existing files are never overwritten.
  Review archive contents and scope before authorizing. No restore, code execution, commit or push occurs.`;
async function main() {
    const [command, ...args] = process.argv.slice(2);
    if (!command || command === '--help' || args.includes('--help')) {
        console.log(help);
        return;
    }
    const options = command === 'verify-checkpoint' ? { checkpoint: { type: 'string' } } : command === 'export' ? { 'work-unit': { type: 'string' }, module: { type: 'string' }, mode: { type: 'string' }, output: { type: 'string' }, include: { type: 'string', multiple: true }, checkpoint: { type: 'string' } } : command === 'apply' ? { archive: { type: 'string' }, 'work-unit': { type: 'string' }, revision: { type: 'string' }, scope: { type: 'string', multiple: true }, apply: { type: 'boolean' }, 'allow-delete': { type: 'boolean' }, checkpoint: { type: 'string' } } : null;
    ensure(options, 'Unknown exchange command');
    const { values: v } = parseArgs({ args, options, strict: true, allowPositionals: false });
    const root = repo();
    const { readZip, writeZip } = await import('./archive.mjs');
    if (command === 'verify-checkpoint') {
        ensure(v.checkpoint, 'Checkpoint archive required');
        const result = verifyCheckpoint(root, await readZip(path.resolve(v.checkpoint)));
        console.log(`Verified ${result.checkpoint.workUnit} revision ${result.checkpoint.revision}, ${result.dirtyPaths.length} working-tree paths, HEAD ${result.head}`);
        return;
    }
    if (command === 'export') {
        const { buildContext, scratchVerify } = await import('./export.mjs');
        const mode = v.mode ?? 'full';
        const entries = buildContext(root, { workUnit: v['work-unit'], module: v.module, mode, include: v.include, checkpointEntries: v.checkpoint ? await readZip(path.resolve(v.checkpoint)) : undefined });
        const output = path.resolve(v.output ?? path.join(root, '.exchange', `${v['work-unit'] || v.module}-${mode}.zip`));
        ensure(output.toLowerCase().endsWith('.zip'), 'Output must be ZIP');
        const rel = path.relative(root, output);
        const inside = rel !== '' && !rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel);
        if (inside) {
            ensure(rel.split(path.sep)[0] === '.exchange', 'Output inside repository must use .exchange');
            ensure(git(root, ['check-ignore', '--', rel]).length, 'Exchange directory must be ignored');
        }
        const parent = path.dirname(output);
        if (!fs.existsSync(parent)) {
            ensure(parent === path.join(root, '.exchange'), 'Output parent must exist');
            fs.mkdirSync(parent);
        }
        ensure(fs.realpathSync(parent) === parent, 'Unsafe output parent');
        await writeZip(output, entries);
        try {
            const m = scratchVerify(await readZip(output));
            console.log(`Exported ${m.resolvedFiles.length} files, ${m.validationScope}, HEAD ${m.baselineCommit}\n${output}\nRestore/build not executed. Missing inputs: ${m.missingRequired.join(', ') || 'none'}`);
        }
        catch (e) {
            fs.rmSync(output, { force: true });
            throw e;
        }
    }
    else {
        ensure(v.archive && v['work-unit'] && /^[1-9]\d*$/.test(v.revision ?? '') && v.scope?.length, 'Archive, work-unit, revision and explicit scope are required');
        const entries = await readZip(path.resolve(v.archive));
        const options = { workUnit: v['work-unit'], revision: Number(v.revision), scopes: v.scope, applying: v.apply === true, allowDelete: v['allow-delete'] === true };
        const m = v.checkpoint ? applyIncremental(root, await readZip(path.resolve(v.checkpoint)), entries, options) : applyDelivery(root, entries, options);
        for (const f of m.files)
            console.log(`${f.operation.toUpperCase()} ${f.path}`);
        console.log(v.apply ? 'Applied. Review git diff and run npm run verify. No commit performed.' : 'Preview only; no files changed. Add --apply to authorize changes. Deletions also require --allow-delete.');
    }
}
main().catch(e => { console.error(`Blocked: ${e.message}`); process.exitCode = 1; });
