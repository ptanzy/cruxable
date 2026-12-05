# Component registry — WU01 verified candidate (acceptance pending)
| Owner | Path / public interface | Responsibility | Tests / limitations |
|---|---|---|---|
| CORE-01 | `apps/elementary/src/App.tsx`, `App` | semantic shell, navigation, focus | 6 owner Chromium tests pass |
| CORE-01 | `apps/elementary/src/routes.ts`, `resolveRoute` | hash route selection | 8 Vitest tests pass |
| CORE-01 | `apps/elementary/src/strings.ts`, `copy`; `skin.css` | app copy and grade-band skin | owner manual functional checklist and Chromium pass; styling provisional |
| CORE-01 / CORE-09 | `packages/ui/src/index.tsx`, `Panel`, `ActionLink`; `tokens.css` | used shared primitives and design tokens | browser and graph pass |
| CORE-01 | `tools/context/core.mjs` | path, Git, SHA-256, manifest, preflight, rollback | Windows and Linux fixtures pass; privilege exceptions recorded |
| CORE-01 | `tools/context/archive.mjs` | bounded ZIP adapter | real ZIP fixtures pass |
| CORE-01 | `tools/context/export.mjs`, `buildContext`, `verifyContext`, `scratchVerify` | source selection, dependency inventory, manifest and extraction | actual ZIP and scratch manifest checks pass; fresh restore pending |
| CORE-01 | `tools/context/cli.mjs`, `bootstrap.mjs`, `scripts/*Delivery.ps1`, `scripts/Export-*.ps1` | user CLI and explicit first-delivery bootstrap | CLI/extracted fixture verified; Windows wrapper and full restore pending |
| CORE-09 | `scripts/check-{architecture,budget,licenses}.mjs` | quality gates | actual budget, license and graph pass |
No game, learner profile, database, curriculum engine, wallet, backend or other product shell implemented. No accepted components until owner approval.
