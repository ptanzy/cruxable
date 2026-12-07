# WU03 acceptance matrix — draft revision 1
All checks below are pending; no implementation test was run. Expand to individual test IDs after source preflight.

| ID | Requirements | Expected evidence | Method | Status |
|---|---|---|---|---|
| MAT | R01–02 | Seeded generator validity, 0/20 boundaries, cap, all supported exchanges, quantity conservation, invalid action atomicity, undo/reset, exact segments/equation; alternate compositions for 14 (10+1+1+1+1 and 5+5+1+1+1+1) where valid | Domain/property/component tests | Pending |
| ACT | R03 | Default 5, valid alternate configured count, invalid configs rejected; explicit check; wrong answer not complete; optional alternate no increment; duplicate check idempotent; early exit no completion; replay resets | Integration/browser | Pending |
| NAV | R04 | Routes/back/refresh/fallback and lazy code/asset loading; future destinations not playable; visual hub consistency | Browser/build | Pending |
| GUIDE | R05 | Injected randomness maps evenly; stable guide across actions/challenges; correct pose and copy; duo waving hubs; both individual celebration poses at full completion; no cropped bodies | Unit/browser/manual | Pending |
| EVD | R06 | Supported practice versus assistance; reset preserves assistance within attempt; alternative attempt distinct; no duplicate outcomes or direct mastery/reward/persistence | Contract/integration/architecture | Pending |
| ACC | R07 | Keyboard only, tap/click without drag, touch, visible focus, screen-reader labels and live feedback, 320px and 200% zoom, portrait/landscape, reduced motion, contrast | Browser + owner Narrator/device review | Pending |
| PERF | R08 | Raw/gzip static/lazy code, route and total art, decoded memory, cold/warm p50/p95, no external requests, idle loops, navigation cleanup; document device limits | Build/browser/device | Pending |
| SEC | R09 | Reject invalid format/chunks/animation/size/dimensions/path/undeclared/hash; retain traversal, collisions, symlink, archive and baseline guards; valid static WebP preview/apply/rollback; text-only checkpoint first | Infrastructure tests and owner local gate | Pending |
| REG | R10 | All WU01/WU02 official gates pass; no silent skips; record toolchain and exact results | npm run verify; git diff --check | Pending |
| DOC | R10 | Source preflight, updated ADRs/registry/manifest, rights provenance, rollback and actual evidence; no autoaccept | Document and owner review | Pending |
| EDU | R02–07 | Educator reviews age appropriateness, representations, language, assistance and transfer before release | Educator gate; pending | Pending |

Owner visual acceptance of actual integrated screens, physical tablet, low-end hardware and Narrator are not replaced by emulation. No school/educational release claim.
