# Secure incremental revision exchange

Owner-authorized tooling refinement during WU06 r04. No new dependencies or runtime application changes beyond the existing r04 candidate. Cumulative schema-v1 deliveries remain supported unchanged; the new checkpoint path is opt-in.

## Checkpoint model
A checkpoint is a reviewed cumulative delivery archive against the accepted Git HEAD, not an arbitrary dirty tree or a new commit. `verify-checkpoint --checkpoint ZIP` validates manifest, replacement and report hashes, original baseline blob hashes, exact unstaged status and untracked inventory, unchanged tracked contents, file safety, modes where supported, and a clean HEAD-matching index. Ignored build/test/exchange outputs remain outside the checkpoint, but an ignored destination cannot be overwritten. No staging, stash, reset, clean, commit, or push. Changes to .gitignore or .gitattributes require a separate clean-baseline delivery. Only consecutive revisions of the same work unit and same Git baseline are accepted. Unexpected owner edits fail closed; preserve and reconcile them, never auto-adopt or overwrite them.

## Commands
From repository root, with the existing pinned dependencies installed:

- `node tools/context/cli.mjs verify-checkpoint --checkpoint <reviewed-cumulative.zip>`
- `node tools/context/cli.mjs apply --checkpoint <previous-cumulative.zip> --archive <next-compact-or-cumulative.zip> --work-unit ID --revision N --scope PATH ...` (preview)
- Repeat with `--apply` only after reviewing exact delta and approved scope. Actual incremental deletes require `--allow-delete` even if they undo a previous addition.
- `node tools/context/cli.mjs export --work-unit ID --mode focused --checkpoint <current-cumulative.zip> --output <new-context.zip>` (or planning/full as appropriate). The v2 context includes checkpoint work unit, revision, manifest hash and dirty paths; it is a self-contained selected context, not a differential context archive. Older exporters/consumers that only accept v1 must reject it. Normal clean exports remain v1.

Compact delivery: `INCREMENTAL_MANIFEST.json` identifies the previous cumulative manifest by SHA-256. The archive includes the next complete cumulative manifest, next reports, and only new/changed replacement payloads. Omitted payloads must exactly match verified previous payload hashes. Reconstruct and validate the complete target before touching files. The two manifests alone are not a cryptographic signature or proof of owner approval; use trusted archives and explicit scope. The final cumulative archive is provided separately for the next checkpoint or clean-baseline recovery. Retain both reviewed checkpoints; compact archives are not usable alone by the clean applicator.

## Atomicity and limitations
Incremental apply derives the exact file-level delta, including changes to formerly untracked additions and reversion to baseline. It reuses the existing transactional journal, safe-path checks, payload scanning, artwork policy, raw backups, explicit delete authorization and rollback. Verify the complete prior state immediately before writing and final cumulative state after writing, along with unchanged HEAD/index. On an injected or ordinary handled failure, rollback and reverify prior state; if recovery fails, retain the recovery journal and stop. Do not edit files or run concurrent Git operations during exchange. This is not a filesystem-wide lock or automatic power-loss recovery; existing recovery journals are for inspection and controlled recovery. The tool never executes delivered code. Review any tooling update before executing it. The initial bootstrap runs a reviewed copy of the updated CLI from ignored .exchange; it uses existing npm dependencies and is not loaded from the application payload.

## Verification gate
Run existing tools suite and full npm verify after applying; test the checkpoint again with the final cumulative archive. Keep owner acceptance, live auth eligibility, browser database migration and release gates separate. No real learner data. Code rollback is not database rollback.
