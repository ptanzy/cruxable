# Quality, testing, accessibility and release gates
## Engineering gates
For every WU: typecheck, targeted unit/domain tests, applicable integration/component tests, build, config/asset checks, privacy/security review, performance delta, documentation and acceptance matrix. Record exact commands, environment, versions, counts/failures/skips, test scope, and baseline. Full repository gate belongs on owner machine if selective archive is not a full integration workspace. Browser tests cannot be claimed from DOM tests; automated accessibility is not full conformance. WU01 candidate defines actual commands; dependency-backed execution remains pending.

## Test design
Use deterministic seed/property tests for generated questions and solvable puzzles; quantity conservation, valid alternatives, invalid action/undo/reset. Test independent vs assisted evidence, no grade impact from coins, duplicate-event reward idempotence, atomic spending, inventory ownership, profile isolation, migrations, offline restart/cache update/recovery. Use synthetic fixtures only. Check input alternatives for drag, focus, keyboard, touch, audio/text, reduced motion, contrast, responsive layouts. Test on target low-end Chromebook and tablet; report actual device/browser. Teacher/educator verifies developmental suitability, content, feedback and transfer before claims of efficacy. Review connected school legal/privacy/security prior to any pilot involving real student data.

## Acceptance statuses
Planned → authorized → implemented/pending tests → delivered/pending local acceptance → accepted/committed. Blocked and rejected are explicit. Automated PASS needs actual execution. Mark manual/educator checks pending until performed. Required failing checks block acceptance; exceptions require owner-approved rationale, scope and follow-up. Never silently skip/disable tests, rewrite assertions to conceal defect or mark missing checks passed.

## Historical candidate quality commands (superseded by WU01 candidate)
`pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`, `pnpm verify`, and package-filtered tests; WU01 decides actual package manager/scripts and records Windows commands. Prefer Vitest, Playwright and fast-check only as appropriate. Full `verify` should include architecture rules, content schemas, budget/asset checks, licenses and regression. Use CI later, not necessary to begin local POC.

Current npm commands and blocked status: `README.md`, `docs/state/TEST_BASELINE.md`.
