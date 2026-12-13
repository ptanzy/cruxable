# WU07A focused implementation context and change ceiling R01

**R04 narrow owner-approved amendment:** [Scoped storage amendment R01](SCOPED_STORAGE_AMENDMENT_R01.md) supersedes only the original no-migration restriction for the synthetic-only additive v3→v4 `intelligenceMeta` store and associated exact changes. Original R01 planning language is retained as history. No new index, dependency, release authority or acceptance-gate waiver.

## Public application
Documentation closeout first: use governed text-only delivery pinned to owner-reported 0cb0e55f2aa09945daee44c820f7bb781278f69c. Preview with independent explicit path scope; actual hashes and Git baseline verified locally. Commit approved docs only, after local documentation check and mutation tests. Keep research/untracked files outside app; no deletion or blanket ignore. Use clean HEAD and verify ancestry from stabilized SHA. Then export using existing CLI from application root (PowerShell; no redundant planning export):

```powershell
npm run context:export -- --work-unit CRX-POC-WU07A --mode focused `
  --include docs/work_units/CRX-POC-WU07/ `
  --include docs/modules/LEARN-02/ `
  --include docs/modules/LEARN-01/ `
  --include docs/modules/EDU-01/ `
  --include docs/work_units/CRX-POC-WU06/ `
  --include docs/master/STRATEGIC_DECISION_REGISTER.md `
  --output .exchange/CRUXABLE_WU07A_IMPLEMENTATION_CONTEXT_R01.zip
```
Exporter includes all tracked workspace non-doc files, required governance/state and master inputs, and current work request. Validate manifest no missing, clean exact commit, closure, actual asset decode, lock, source and test preimages; no Git metadata, private repo or real data. No manual substitute archive. Owner separately supplies private origin commit and controlled bootstrap scope; no fabricated SHA. Existing local full verification recorded on previous code baseline; rerun baseline verification against actual docs commit before implementation or obtain fresh owner evidence.

## Proposed authorized public change ceiling (not permission until explicit A authorization)
Exact existing files (modify only if necessary):
- `packages/learner-data/src/repository.ts`, `packages/learner-data/src/contracts.ts`
- `apps/elementary/src/learner/ProfilePanel.tsx`, `AccountControls.tsx` (same learner directory), `account-authentication.ts`, `continuity.ts`, `management.css`, `apps/elementary/src/App.tsx` (only narrow report/lifecycle wiring; no auth replacement)
- `scripts/check-architecture.mjs`, `scripts/architecture.config.cjs`, `scripts/check-budget.mjs`, `scripts/check-auth-build.mjs` (only add rules/proof; preserve existing thresholds and negatives)
- `docs/state/COMPONENT_REGISTRY.md`, `docs/state/TEST_BASELINE.md`, `docs/state/KNOWN_ISSUES.md`, `PROJECT_STATE.md`, `docs/modules/LEARN-02/MODULE_STATE.md` (record actual evidence at acceptance)
- `docs/work_units/CRX-POC-WU07A/` (reports and detailed mapping/acceptance only; no unilateral scope changes)
Narrow new file scopes: `packages/intelligence-contracts/src/`, `packages/learner-data/src/intelligence/`, `apps/elementary/src/intelligence/`, `tests/unit/wu07a-*.test.ts`, `tests/e2e/wu07a-*.spec.ts`, `tests/tools/wu07a-*.test.mjs`, `tests/fixtures/wu07a/` (public synthetic fixtures only). Existing applicator supports exact paths or trailing-slash directory prefix, not globs; enumerate actual new test paths individually in authorized delivery preview. No deletions. No production dependency/lock, .gitattributes, exchange allowlist, new binary, IDB schema/migration, existing gameplay, teacher/child flows or unrelated files within this ceiling. Use relative TS imports like existing learner-data; no new workspace manifest required. A00 confirms config actually tracked and dependencies resolved; if missing or needing additional paths, propose explicit narrow amendment. Public npm verify remains independent; operator aggregate verification runs separately, no mandatory Go/Python for normal app builds. No code yet.

## Private sibling — separately controlled bootstrap and later delivery
Proposed `../cruxable-intelligence`, never nested/symlinked/linked to public build. Owner reviews private handling plan, then separately authorizes creation of a fresh empty local Git repository (no remote, no existing contents overwritten). Record clean initial empty commit and full path, with owner-generated SHA; no fake baseline. No production code before explicit A authorization. Approved eventual private path ceiling: `go.mod`, `go.sum` only if justified, `README.md`, `.gitignore`, `.gitattributes` (initial explicit LF for text), `cmd/intelligence-dev/`, `internal/contract/`, `internal/catalog/`, `internal/evidence/`, `internal/analysis/`, `internal/subject/math/`, `internal/authority/`, `internal/transport/`, `validation/`, `docs/`, `tools/exchange/` for isolated exchange verifier only. No binaries, secrets, caches, real learner data, private dependency in app, new prod deps or host config. Separate root-specific allowlist, SHA-256 manifest and prior Git blob hash per modify, no deletion by default, independent explicit scope, UTF-8 and secret scan, path/size/entry/collision/link/hardlink/attribute protections, clean HEAD and index, read-only preview, explicit apply, rollback with raw bytes and journal, adversarial fixtures. Do not use current public applicator for Go extensions or broaden its rules. Initial bootstrap verifier delivered for separate review/approval before any private source applied, evaluated in disposable private checkout (wrong root/baseline, traversal, symlink/hardlink, collision, oversized, altered hash, injected failure rollback, unrelated untracked, ignored targets); no automatic execution. Once reviewed, use separate private archive and exact scope. Both deliverables record contract version and matching public/private SHA; independently verify both; no combined public archive or public copy of private oracle. Detailed independent tests in operator companion. No remote Git repo or deployment required in A.

# R06 candidate preview scope

Synthetic-only cumulative public revision 6, original baseline; protected R03 unchanged. HOLD until final integrated review and owner disposition. The approved scoped storage amendment remains in force. No new schema or dependency. Explicit preview paths:

- `apps/elementary/src/App.tsx`
- `apps/elementary/src/intelligence/LearningProgress.tsx`
- `apps/elementary/src/intelligence/describe.ts`
- `apps/elementary/src/intelligence/report-scope.ts`
- `apps/elementary/src/learner/AccountControls.tsx`
- `apps/elementary/src/learner/ProfilePanel.tsx`
- `docs/work_units/CRX-POC-WU07A/FOCUSED_CONTEXT.md`
- `docs/work_units/CRX-POC-WU07A/IMPLEMENTATION_CANDIDATE_R05.md`
- `docs/work_units/CRX-POC-WU07A/IMPLEMENTATION_CANDIDATE_R06.md`
- `docs/work_units/CRX-POC-WU07A/SCOPED_STORAGE_AMENDMENT_R01.md`
- `docs/work_units/CRX-POC-WU07A/SECURITY_PRIVACY_RESOURCES.md`
- `docs/work_units/CRX-POC-WU07A/TECHNICAL_SPEC.md`
- `docs/work_units/CRX-POC-WU07A/WORK_REQUEST.md`
- `packages/intelligence-contracts/src/catalog.ts`
- `packages/intelligence-contracts/src/shapes.ts`
- `packages/intelligence-contracts/src/types.ts`
- `packages/intelligence-contracts/src/wire.ts`
- `packages/learner-data/src/contracts.ts`
- `packages/learner-data/src/intelligence/certification-state.ts`
- `packages/learner-data/src/intelligence/certification.ts`
- `packages/learner-data/src/intelligence/reader.ts`
- `packages/learner-data/src/intelligence/types.ts`
- `packages/learner-data/src/repository.ts`
- `scripts/architecture.config.cjs`
- `scripts/check-architecture.mjs`
- `scripts/check-auth-build.mjs`
- `scripts/check-budget.mjs`
- `tests/e2e/wu07a-certification.spec.ts`
- `tests/e2e/wu07a-reader.spec.ts`
- `tests/e2e/wu07a-report.spec.ts`
- `tests/fixtures/wu07a/certification.html`
- `tests/fixtures/wu07a/certification.ts`
- `tests/fixtures/wu07a/reader.html`
- `tests/fixtures/wu07a/reader.ts`
- `tests/fixtures/wu07a/report-lifecycle.html`
- `tests/fixtures/wu07a/report-lifecycle.tsx`
- `tests/fixtures/wu07a/request.json`
- `tests/tools/wu07a-boundary.test.mjs`
- `tests/unit/wu07a-certification.test.ts`
- `tests/unit/wu07a-contract.test.ts`
- `tests/unit/wu07a-report-scope.test.ts`
- `tests/wu06/hardening-fixture.ts`
