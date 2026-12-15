# G1-01 acceptance matrix R02 (proposed)
All gates below are pending; the archive and documentation checks in FEASIBILITY_REPORT are baseline planning observations, not candidate acceptance. Each applicable row requires actual evidence with baseline/candidate identity, commands or manual protocol, result, environment and reviewer. Failure blocks acceptance unless a separately approved, documented exception is permitted by governing policy. No implementation authorization from this matrix.

| ID | Acceptance criterion | Evidence / method |
|---|---|---|
| A01 | Current branch, clean baseline, exact commit, approved parallel roadmap authority and applicable standalone dependencies reconciled | Owner Git output, acceptance records or explicit approved roadmap amendment |
| A02 | Current accepted schema/registry/runtime reused; no competing authoring engine; WU10 reconciliation tracked | Architecture trace, config validation and deterministic runtime tests; preview parity when WU10 integrated |
| A03 | Fresh dependency-closed context, exact path scope and authorization | Manifest review and preflight |
| A04 | Subject hero links to dedicated Learn/Explore/Play pages | Desktop/tablet browser test, screenshots |
| A05 | Cross-mode sticky nav remains reachable without blocking content | Scroll/reflow/zoom, focus and touch tests |
| A06 | Old direct routes, refresh, history, unknown fallback and current nav state preserved | Route unit and browser tests |
| A07 | Catalog route not treated as ActivityId; focus and session navigation fences preserved | Route/identity tests incl. locked learner and failed save |
| A08 | Existing hero, guides and all seven thumbnails retained; added artwork only approved | Hash inventory, visual review and budget gate |
| A09 | All seven cards launch correct games, saved progress and Continue/Start New confirmation | Guest/registered E2E; stale intent and cancel tests |
| A10 | Active game state not lost by catalog navigation; scroll restored on safe return | Browser and recovery regression |
| A11 | Validated versioned lesson definitions reject unknown types, invalid bounds and executable content | Schema adversarial tests |
| A12 | Demo, guided practice, concrete-to-symbol connection and fresh independent try | Review six lesson flows, synthetic response tests |
| A13 | Count objects correctly including different layouts and zero; no double count | Domain/lesson cases |
| A14 | Group ten and represent tens/ones without conflating five with a decimal place | Conservation and valid/invalid representation cases |
| A15 | Number partners accept alternate valid compositions without false duplicate discovery | Exhaustive bounded cases |
| A16 | Put Together and Same Amount validate mathematical quantities, not appearance | Independent and alternative solution fixtures |
| A17 | Lesson completion only after required interactions; retries, replay and help distinguished | Sequence/recovery tests; educator content review separately |
| A18 | Discoveries complete without closing active Explore workspace | Lifecycle tests and browser continuation |
| A19 | Invalid discovery rejected; repeat/automatic output not treated as new independent work | Synthetic fixtures |
| A20 | Reset/undo bounded, no destructive unrelated session changes | Domain, persistence and E2E |
| A21 | Number Pieces bounds, 10:1 conservation and multiple valid representations | Unit/property tests |
| A22 | Number Frames valid occupancy/color and complements; Make Ten unchanged | Unit and E2E regressions |
| A23 | 1–100 grid, selectors 1–10; exact multiples for all 1,000 cell/selector pairs | Exhaustive table test; interactive browser assertions |
| A24 | Highlight immediately updates, accessible selection and repeated-addition display | Keyboard/touch, SR review, performance test |
| A25 | Optional 120 chart and prediction modes only if approved; no answer reveal in independent test | Scope review; if approved, separate boundary and help tests |
| A26 | Balance Tool both sides editable, correct comparison, bounds; Balance It unchanged | Unit and E2E |
| A27 | Stable versioned activity/content identity, no unrelated lesson overwrite | Registry/codec/active-session integration tests |
| A28 | Guest transient, registered learner isolation, PIN/lock and revocation maintained | Multi-learner browser tests |
| A29 | Save/retry and stale revision fencing preserve exact state, failed save cannot silently leave | Controlled commit failure tests |
| A30 | Recovery and backup reject malformed/incompatible/oversized records; old seven games restore | Recovery, backup and migration regression |
| A31 | Encoded snapshot size within approved bound; no excessive edit history | Size/boundary fixtures |
| A32 | Each lesson/tool documented objective and candidate criterion, task/encounter/response distinctions | Design review and standalone synthetic cases |
| A33 | Help/reveal and feedback order preserved; multi-criterion response one trial; resume not new response | Synthetic behavioral tests (no live Intelligence producer) |
| A34 | Unknown provenance remains uncertain, existing WU07 integrations unchanged | Boundary review, public isolation and regression tests |
| A35 | No live currency/Intelligence integrations, no invented rates, no academic gating | Static architecture inspection and standalone behavior |
| A36 | Native keyboard, pointer and touch alternatives, meaningful focus/labels, reduced motion, no color-only status | Browser/manual AT tests; qualified accessibility review distinct |
| A37 | No new network requirement, privacy leaks, unapproved external assets/deps or real learner data | Network observation, source/license/security review |
| A38 | Existing shell/lazy/artwork budget checks retained and new route coverage added | Build + budget gate, measured deltas |
| A39 | Low-end device latency, memory, idle CPU, repeated navigation; no new network dependency; WU11 offline restart qualification retained | Actual device measurements and standalone network checks; integrated offline protocol at WU11, no emulation-only claim |
| A40 | Save-only geometry stability ≤2 CSS px target, no unexpected scroll; zoom/reflow works | Existing WU06 style stability tests and manual checks |
| A41 | Full pinned `npm run verify`, `npm run check:docs`; applicable accepted serial profile and regression checks | Exact logs, counts, no hidden skips, resource-limited reruns separately identified |
| A42 | Updated living docs, compatibility mapping, source/research notes and outstanding qualification gaps | Documentation gate and decision register review |
| A43 | Secure exact baseline manifest, preview/apply/rollback, no unauthorized files, staged whitespace check | Disposable fixture plus owner actual application |
| A44 | Owner manual branch engineering acceptance and commit; combined upstream regression, M2, educational/accessibility/device/release qualification separately tracked | Signed-off acceptance report, Git verification |

## Evidence policy
Record educator review for mathematical content, developmental fit and transfer; do not claim efficacy from software correctness. Record device/browser and real assistive technology; automated checks do not establish conformance. Final qualification and release remain separate. If an optional feature is excluded by owner, record explicit out-of-scope disposition; do not count as passed. Full verification in pinned environment required; prior serial B3 acceptance is not permission to silently substitute a weaker gate.

## R02 gate handling
All 44 gates remain open until evidence exists. Distinguish standalone implementation tests from later WU10 preview parity, WU11 integrated offline qualification and M2/release gates; deferred integration evidence is explicitly pending, never reported as passing. No branch acceptance implies combined product or learner release acceptance.
