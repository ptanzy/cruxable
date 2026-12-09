# Component registry — accepted foundations and WU03 engineering POC
| Owner | Path / public interface | Responsibility | Tests / limitations |
|---|---|---|---|
| CORE-01 | `apps/elementary/src/App.tsx`, `App` | semantic shell, navigation, focus | 6 owner Chromium tests pass |
| CORE-01 | `apps/elementary/src/routes.ts`, `resolveRoute` | hash route selection | 8 Vitest tests pass |
| CORE-01 | `apps/elementary/src/strings.ts`, `copy`; `skin.css` | app copy and grade-band skin | owner manual functional checklist and Chromium pass; styling provisional |
| CORE-01 / CORE-09 | `packages/ui/src/index.tsx`, `Panel`, `ActionLink`; `tokens.css` | used shared primitives and design tokens | browser and graph pass |
| CORE-01 | `tools/context/core.mjs` | path, Git, SHA-256, manifest, preflight, rollback | Windows and Linux fixtures pass; privilege exceptions recorded |
| CORE-01 | `tools/context/archive.mjs` | bounded ZIP adapter | real ZIP fixtures pass |
| CORE-01 | `tools/context/export.mjs`, `buildContext`, `verifyContext`, `scratchVerify` | source selection, dependency inventory, manifest and extraction | actual ZIP and scratch manifest checks pass; fresh restore confirmed by owner |
| CORE-01 | `tools/context/cli.mjs`, `bootstrap.mjs`, `scripts/*Delivery.ps1`, `scripts/Export-*.ps1` | user CLI and explicit first-delivery bootstrap | CLI/extracted fixture verified; Windows wrapper and full restore confirmed by owner |
| CORE-09 | `scripts/check-{architecture,budget,licenses}.mjs` | quality gates | actual budget, license and graph pass |
| ACAD-01 | `packages/learning-foundations/src/domain/index.ts`, `./quantity` | Checked quantities, constraints, exchanges, transfer, history | owner Vitest exhaustive and seeded tests passed |
| ACAD-01 | `src/domain/composition.ts` (internal), `./composition` generator via adapter | Seeded feasible target, witness, canonical identity | owner Vitest 847 fixed-target combinations passed |
| CORE-04 / LEARN-01 | `packages/learning-foundations/src/content/index.ts`, `./content` | Strict JSON fixture envelope, registry/skill resolution, provisional skills | owner Vitest invalid cases and deterministic tests passed |
| CORE-03 | `packages/learning-foundations/src/runtime/index.ts`, `./runtime` | Explicit descriptor registry and generic lifecycle | owner Vitest phase table and nonnumeric adapter passed |
| ACAD-01 / CORE-03 | `packages/learning-foundations/src/adapter/index.ts`, `./composition` | Synthetic composition definition, problem, observation, completion | test-only; no game route |
| CORE-03 | `tests/harness/main.tsx`, native controls | Test-only interaction proof using existing Panel/tokens | 12 Chromium executions passed (6 WU02); owner-reported manual smoke |
WU01 and WU02 applicable foundation scopes accepted by owner; WU02 commit confirmed (`9fda5e0961fbef6807acc07e0033707ebe507221`). At the WU02 baseline no learner-facing game, profile, database, mastery engine, wallet, backend or other product shell was implemented.

## WU03 A accepted tooling
| Owner | Path / public interface | Responsibility | Tests / limitations |
|---|---|---|---|
| CORE-01 / CORE-09 | `tools/context/webp.mjs`, `webp-decode.mjs` | narrow static WebP path and strict structural policy; bounded dev-only full browser decoding | structural/manifest and integration fixtures; pinned owner verification passed |
| CORE-01 | `tools/context/{core,archive,export,bootstrap}.mjs`, `.gitattributes` | exact raw binary bytes, scoped admission, early bounds and Git conversion guards | existing text regressions retained; new binary roundtrip/rollback tests |

## WU03 B r02 accepted engineering POC
A tooling accepted at `791573c8a82499b3d6e662501391ecb35943d938`; all prior evidence retained.
| Owner | Path | Responsibility |
|---|---|---|
| CORE-01 | `apps/elementary/src/{App,HomeHub,MathHub}.tsx`, `skin.css` | lazy illustrated routes, planned destinations, accessible navigation |
| ACAD-01 / CORE-03 | `packages/learning-foundations/src/adapter/index.ts`, `createNumberBuilderComposition` | compatible two-pile adapter, checked reset |
| ACAD-01 / CORE-03 | `apps/elementary/src/number-builder/session.ts` | deterministic finite activity, explicit completion, in-memory attempt evidence |
| CORE-01 / ACAD-01 | `apps/elementary/src/number-builder/NumberBuilder.tsx`, CSS and art map | native manipulatives and guide feedback |
| CORE-09 | `scripts/check-budget.mjs`, architecture rules, `tests/unit/number-builder.test.ts`, `tests/e2e/number-builder.spec.ts` | candidate regression and lazy/art budgets |
Exact WebPs and provenance in WU03 artwork manifest. Full local automated gate and owner visual POC review passed; manual device/AT and educator dispositions recorded separately.

WU03 B delivery r02: NumberBuilder.tsx uses a single tray, transient pointer capture/preview, and collapsed Extra controls. session.ts restricts the basic activity to left-pile add/remove/undo/reset; the reusable two-pile adapter and quantity engine remain intact. Revised E2E tests cover actual pointer and emulated touch drags, cancellation, optional controls and exact totals.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

## WU04 revision 2 — engineering POC closeout
| Owner | Path / interface | Responsibility |
|---|---|---|
| ACAD-01 | `packages/learning-foundations/src/domain/{number-groups,ten-frame}.ts` | Pure bounded group/assembly/split/frame operations |
| ACAD-01 / CORE-03 | `/factory-build`, `/factory-break`, `/make-ten`; private `adapter/factory-practice.ts` | Strict content configs, seeded problems, checked transitions, history and observations |
| LEARN-01 | `factorySkills` via `/content` | Additive provisional skill catalogue, original v1 intact |
| CORE-01 / ACAD-01 | `apps/elementary/src/activity-shared/` and three separate activity directories | Native direct interaction, guide, pieces, machines, accessible alternatives, CSS animation |
| CORE-01 | App/routes/MathHub | Three new lazy routes and cards |
| CORE-09 | Architecture and budget gates | Narrow imports; exact union of 17 art assets and transitive lazy resource budget |
See WU04 TEST_RESULTS and ACCEPTANCE_REPORT; pinned local verification passed.

WU04 engineering POC closeout: actual local graph/build/browser gates passed; these candidate components now have verified engineering evidence. Manual/release checks remain deferred. See `docs/work_units/CRX-POC-WU04/ACCEPTANCE_REPORT.md`.

## WU05 candidate additions
NumberJump, BalanceIt, NumberExplorer (independent lazy routes), Adventure and destination-aware pointer helper in adventure-shared; pure number-line, equality and number-relationships domains and three activity adapters; private adventure adapter. Reuse WU04 art/pieces and Number Builder workshop without changing prior games.

## WU05 revision 4 — engineering POC closeout
Seven lazy routes verified. R3 adds shared `PieceSlot` presentation and constrained lazy import boundary; Factory single belt, connected Number Jump generator v2 and camera, Explorer direct controls. R4 adds private `domain/make-ten-board.ts` and `make-ten/make-ten.css`; private factory practice and Make Ten adapters support fifteen cells while public ten-frame remains unchanged. See `docs/work_units/CRX-POC-WU05/ACCEPTANCE_REPORT.md`.
