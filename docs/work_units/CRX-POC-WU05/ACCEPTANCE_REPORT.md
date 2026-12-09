# CRX-POC-WU05 — engineering POC acceptance report

Owner-directed engineering POC acceptance of WU05 revision 4, 2026-12-08 (owner local date). All seven games manually approved at overall gameplay level; official Windows verify passed 284 tests/fixtures (71 unit, 127 tooling, 28 architecture fixtures, 58 browser executions). Actual graph, typecheck, build, resource budgets, installed licensing inventory and audit passed. No known failing automated gate. Acceptance commit pending actual local Git commit; do not invent SHA. WU06 planning only after clean acceptance commit. Earlier candidate/pending statements are historical.

Planning baseline: `aa6673188ba7f0b757f22d36ce40a435731fb40f`. WU04 accepted predecessor `3ce85bc05e644e66c4907320bc2307f88c1e1934`. Revision 2 introduced three games and five approved assets; revision 3 refined all seven games; revision 4 changed Make Ten only. Owner approved other games and final Make Ten correction, supplied successful verification log, and requested closeout. Source remains exact verified r04; this overlay is documentation-only.

## Official verification
Official owner Windows run, 2026-12-08 (Vitest start 19:03:55 local; supplied console log):
- Revision 4 preview validated 63 revision 3 operations and 273 hashes; apply verified all 11 text corrections. Post-apply `git diff --check` produced no output.
- TypeScript typecheck passed; Vitest 5.1.2: 71/71, five files, 4.44 s. Tooling: 127/127, zero failed/cancelled/skipped/todo, 96.169 s. Actual dependency graph and 28 architecture fixtures passed.
- Vite 7.3.8: 101 modules, final verify build 1.38 s. Budget passed. 143 locked external packages inventoried; esbuild Windows notice inherited from matching wrapper. npm audit reported zero vulnerabilities.
- Chromium 156.0.8078.4: 58/58 (29 desktop, 29 emulated tablet), 1.7 min. R3 factory alignment/target pair, camera and resize, grouped Balance It inventory, and R4 overfill/exact check/recovery/narrow layout passed on both projects.
- Total 256 test executions plus 28 architecture fixtures = 284. Other gates and actual graph counted separately. Earlier fallback and pending pinned toolchain statements are historical; owner official run supersedes them.
- Shell 205,567 raw / 65,392 gzip bytes; JS 199,649 raw / 63,154 gzip. Lazy JS gzip bytes: home 1,340; math 1,191; Number Builder 11,066; Factory Build 13,739; Factory Break 13,419; Make Ten 12,545; Number Jump 12,304; Balance It 14,211; Number Explorer 12,559. Approved 22 WebPs total 2,940,688 bytes (359,312 headroom under 3,300,000); largest route art 841,750 bytes (math). All resource gates passed. No new external dependencies or artwork in revisions 3/4.
- WU02 benchmark medians per 10k: generation 51.044 ms; transitions 96.524 ms. Browser harness timing is not controlled device latency. No physical device or performance certification inferred.

## Accepted scope
Number Builder, Factory Build It Up, Factory Break It Down, Make Ten, Number Jump, Balance It, Number Explorer. R3 integrated trays, centered Check Number, continuous conveyor with exact requested decomposition, connected number-line camera, direct Explorer interaction. R4 fifteen-cell private board, exact-ten check, protected givens and overfill recovery. No learner profiles, storage, rewards, arcade, shop or backend added.

## Manual and release limitations
Manual approval is owner-reported overall gameplay/visual review, not itemized accessibility certification. Actual Narrator/assistive technology, physical tablet/pen, actual 200% zoom, comprehensive rendered contrast/focus review, controlled low-end input-to-paint, warm/cold navigation and memory, installed offline verification and educator review remain open before learner-facing release. No known functional or accessibility failure may be waived. No WCAG, educational efficacy, full module or pilot readiness claim.

## Handoff
Apply closeout with explicit confirmation of no known failures and release deferrals. Commit exact scope locally; record actual SHA and clean status. WU06 planning only. Future Arcade/economy backlog documented separately; not authorized implementation.
