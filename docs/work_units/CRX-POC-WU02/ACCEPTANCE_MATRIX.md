# Acceptance matrix — CRX-POC-WU02
All checks pending; no source or tests executed in planning. Requirement IDs refer to WORK_REQUEST; Fxx to CONTENT_AND_FIXTURES. Gate G0 blocks implementation; G1–G4 follow workstreams. No required failure or skip may be recorded PASS. Synthetic-only educator deferral must be explicit owner decision, not a pass. Record actual environment, command, date, output and artifact paths in implementation matrix.

| ID | Requirement | Preconditions and inputs | Expected | Method / command | Actual evidence | Status |
|---|---|---|---|---|---|---|
| G00 | Preflight / G0 | Planning commit and accepted WU01 evidence, focused archive | Exact hashes/closure; baseline descendant, source and prior scope reviewed; no unresolved owner blocker | manifest/preflight + git status + npm run verify | Not run | Pending |
| M01 | M01/M02 | F01/F02; all count triples <=120 | Correct totals, decimal view, no five digit; all legal representations equal | Vitest exhaustive independent oracle | Not run | Pending |
| M02 | M03/M04 | F03/F04/F05; legal/inverse for each triple | Transfer and exchange conserve; open add/remove exact delta; reverse works | Vitest tables/properties | Not run | Pending |
| M03 | M03/M04 | F06/F12; invalid state/commands | Typed reject; immutable input, no partial mutation | Vitest negative | Not run | Pending |
| M04 | M05 | F07; 120+ history entries | Undo/reset exact; no rejected history; bounded behavior | Vitest | Not run | Pending |
| M05 | M02/M04 | F13; different orders and overshoot | Equality based on total and legal constraints, no greedy requirement | Vitest | Not run | Pending |
| C01 | C01/C04 | F11/F12; malformed/oversize/depth/prototype/accessor | Fail closed path/code; no execution, generator not called | Vitest boundary cases | Not run | Pending |
| C02 | C02/C03 | F08; 0/1/max seeds and fixed 0/120 | Known golden outputs, valid target/witness, replay same | Vitest golden + repeat | Not run | Pending |
| C03 | C03/C04/C05 | F09; all seven denomination sets and fixed 0..120 | Oracle agrees feasibility; impossible rejected; reachable generated | Vitest exhaustive | Not run | Pending |
| C04 | C03/C05 | F10; 256 seeds x valid configs | Stable identity/canonical normalization; deterministic inputs, no mutation | Vitest property tests | Not run | Pending |
| C05 | C06 | Unsupported schema/content metadata, locale, keys, assets | Strict supported versions, provenance/keys/IDs; no remote asset or HTML | Vitest | Not run | Pending |
| C06 | C04/Q02 | 1,000 deterministic action sequences | Bounds, conservation, invalid rejection, reset; seed printed on failure | Vitest | Not run | Pending |
| L01 | L01/L02 | Catalog known/duplicate/unknown IDs | Stable distinct IDs, grade/subject/version, provenance/review status, refs resolve | Vitest + docs review | Not run | Pending |
| L02 | L02 | Educator review / owner synthetic-only deferral | Correct edition/mappings and range approved before learner use; explicit deferred record allowed for foundations only | owner / educator manual | Not run | Pending |
| R01 | R01 | Two kinds, duplicate/unknown kind/version | Explicit registry, safe reject, no arbitrary import path | Vitest | Not run | Pending |
| R02 | R02 | F14; every transition incl zero target | Legal transitions, invalid unchanged, exact reset, no repeated completion | Vitest transition table | Not run | Pending |
| R03 | R03 | F15 synthetic nonnumeric adapter; math adapter | Both work; no hard numeric score; observations separated, no grade/reward writes | Vitest integration + code review | Not run | Pending |
| R04 | R04/U01 | Harness same action via click/tap/Enter/Space | Exactly one domain action each; identical state; disabled actions explained | Playwright desktop/tablet | Not run | Pending |
| U01 | U01/U02 | Keyboard navigation/focus, status and errors | Labels, visible predictable focus, no color-only feedback, no drag requirement | Playwright + manual | Not run | Pending |
| U02 | U02/U03 | 320px, 200% zoom, reduced motion, targets/contrast | No clipping/hidden controls; target size and contrast measured; no motion dependence | browser + manual | Not run | Pending |
| U03 | U03 | Screen reader on actual available environment | Role/name/status sensible, no repeated announcement; document tool/device | manual assistive-tech smoke | Not run | Pending |
| S01 | S01/P02 | No external runtime network; synthetic config; source review | Local execution only; no PII, storage, eval, remote requests; no installed-offline claim | Playwright network intercept + code review | Not run | Pending |
| S02 | S02/Q03 | Lock, notices, audit, existing exchange safety | No new external dependencies or unauthorized churn; no regressions | npm run check:licenses; npm run check:audit; npm run test:tools | Not run | Pending |
| P01 | P01 | Production build vs WU01 63,468 gzip | 300,000/1,000,000 hard gates; no unexplained initial growth, no fixture/domain eager graph | npm run build; npm run check:budget; manifest review | Not run | Pending |
| P02 | P01/P02 | 10k generation/actions, 5 repeats, warmup; optional device timing | Record median/max and environment; investigate thresholds, no idle loop; report device limitations | benchmark report + browser profiling if available | Not run | Pending |
| Q01 | Q01 | Actual domain import graph; negative fixtures UI/HTTP/storage/app/private/cycle/wallet | Real FIT checks pass, forbidden examples fail; global usage review | npm run test:architecture + code review | Not run | Pending |
| Q02 | Q02/Q03 | WU01 tests preserved + WU02 unit suite | At least baseline cases preserved (8 route,69 tools,6 graph fixtures,6 e2e); exact new counts, no required skips | npm run typecheck; npm test; npm run test:e2e | Not run | Pending |
| Q03 | Q03 | Owner clean accepted baseline and applied delivery | Full verify pass; home/math/fallback + history/refresh/focus/network unchanged | npm run verify; manual shell regression | Not run | Pending |
| Q04 | Q04 | State, registry, contracts, modules, test baseline, findings | Partial slot scope and explicit deferred items, actual accepted commit recorded by owner only | documentation review | Not run | Pending |
| Q05 | Q05 | Delivery against focused baseline | Full replacements/manifest hashes, scope, no unauthorized deletes; preview safe, rollback/hand-off | actual WU01 apply preview and owner acceptance | Not run | Pending |

## Owner regression commands (repository root; stop preview/dev server before browser gate)
```powershell
node --version
npm --version
git --version
npm ci
npx playwright install chromium
npm run typecheck
npm run test:unit
npm run test:tools
npm run test:architecture
npm run build
npm run check:budget
npm run check:licenses
npm run test:e2e
npm run check:audit
npm run verify
git diff --check
```
Do not regenerate lockfile on restore. Record actual command changes only if justified by source. Full verify duplicates component checks intentionally at final gate; focused iterations can run targeted tests. Manual preview via `npm run dev` (root, http://127.0.0.1:5175/), stop with Ctrl+C before `npm run test:e2e`/verify. Physical Chromebook/tablet timing, installed-offline and educator release reviews remain pending unless actually executed. A missing screen reader check is a pending manual gate, not automated pass. No real student data.
