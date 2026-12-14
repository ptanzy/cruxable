# Quality, testing, accessibility and release gates

## Instructional and environment evidence

Verify software correctness with deterministic tests, mathematical correctness with validated problems and models, instructional validity with qualified educator review, and educational effectiveness with an appropriate learning outcome design. Include feedback, equivalent inputs, alternate or low-tech representation and independent or delayed transfer where relevant. Begin educator, accessibility and supported-device checks as useful slices become available.

Run `npm run verify` in the pinned supported environment. Record Windows temp directory, hardlink/symlink and sandboxed Chromium prerequisites when they affect results. Separate focused reruns from the full candidate gate. The read-only documentation gate runs with the tooling tests; see [documentation authority](DEVELOPMENT_WORKFLOW.md#documentation-authority).

## Engineering gates
For every WU: typecheck, targeted unit/domain tests, applicable integration/component tests, build, config/asset checks, privacy/security review, performance delta, documentation and acceptance matrix. Record exact commands, environment, versions, counts/failures/skips, test scope, and baseline. Full repository gate belongs on owner machine if selective archive is not a full integration workspace. Browser tests cannot be claimed from DOM tests; automated accessibility is not full conformance. Use the current npm commands and record the candidate that ran.

## Test design
Use deterministic seed/property tests for generated questions and solvable puzzles; quantity conservation, valid alternatives, invalid action/undo/reset. Test independent vs assisted evidence, no grade impact from coins, duplicate-event reward idempotence, atomic spending, inventory ownership, profile isolation, migrations, offline restart/cache update/recovery. Use synthetic fixtures only. Check input alternatives for drag, focus, keyboard, touch, audio/text, reduced motion, contrast, responsive layouts. Test on target low-end Chromebook and tablet; report actual device/browser. Teacher/educator verifies developmental suitability, content, feedback and transfer before claims of efficacy. Review connected school legal/privacy/security prior to any pilot involving real student data.

## Acceptance statuses
Planned → authorized → implemented/pending tests → delivered/pending local acceptance → accepted/committed. Blocked and rejected are explicit. Automated PASS needs actual execution. Mark manual/educator checks pending until performed. Required failing checks block acceptance; exceptions require owner-approved rationale, scope and follow-up. Never silently skip/disable tests, rewrite assertions to conceal defect or mark missing checks passed.

## Historical candidate quality commands (superseded by WU01 candidate)
`pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm test:e2e`, `pnpm build`, `pnpm verify`, and package-filtered tests; WU01 decides actual package manager/scripts and records Windows commands. Prefer Vitest, Playwright and fast-check only as appropriate. Full `verify` should include architecture rules, content schemas, budget/asset checks, licenses and regression. Use CI later, not necessary to begin local POC.

Current npm commands and blocked status: `README.md`, `docs/state/TEST_BASELINE.md`.

## Documentation reconciliation gate
Before engineering acceptance, verify new decisions/ideas have a living document or explicit backlog destination, appropriate status, applicable module context references and a traceable current-work-unit acceptance matrix. Review cross-document inconsistencies; preserve historic snapshots and note incomplete retrospective sources. Documentation completeness is distinct from implementing future features.

## Incremental exchange gate
Verify previous and target cumulative manifests, exact working-tree checkpoint, unchanged HEAD/index, path scope, delta and rollback before using checkpoint-based exchange. Reverify the final cumulative checkpoint and rerun normal owner verification. The checkpoint is not engineering acceptance. See SECURE_INCREMENTAL_EXCHANGE.md.

## Activity stability gate (WU06 r05)
Check semantic DOM identity, useful focus, ordinary action geometry and unexpected scroll under Guest/registered/PIN and controlled save delay. Match viewport and content; aim ≤2 CSS px save-only drift, excluding intentional game movement and accessibility/user reflow. Test focus and scrolling separately; keyboard reveal must be visible, and finish/replay may intentionally transition. Verify pending input restrictions, retry and revocation, real zoom/AT and representative physical hardware before appropriate acceptance/release. Recent-input layout metrics alone are insufficient. Keep prior security and mathematical regression requirements.

## Resource-controlled B3 verification profile R08

The R07 independent default `npm run verify` timed out in four unchanged unit tests when 17 workers spawned; an unchanged rerun passed all 114 unit tests but stopped at 117/118 browser executions with a 30-second timeout using three workers. The complete one-worker browser rerun passed all 118, and separate audit reported zero vulnerabilities. These observations support a concurrency/resource-contention hypothesis, not a proved root cause or a product defect finding.

The R08 candidate adds `npm run verify:serial`. It executes the same full typecheck, unit, tools, architecture, build, budget, auth-build, license, browser and audit stages as the default. Only the Vitest file-worker maximum and Playwright worker count are set to one. Test isolation, assertions, timeouts, configurations, dependencies and default `npm run verify` are unchanged. The stage-equivalence test prevents silent omission. Use the full serial command and `npm run check:docs` for independent R08 candidate verification in the pinned supported environment. Record exact commands, counts, tool versions and any failures. Do not count separate reruns as a completed integrated command, and retain the historical parallel failures. The independent integrated execution passed and the owner approved [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md) with the full serial command and documentation check as the pinned B3 public engineering gate. A green serial run alone does not prove the default is stable, waive other qualification gates or alter the global default verification policy.
