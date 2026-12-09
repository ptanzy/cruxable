# WU06 — acceptance and regression matrix r1
Planning only. All WU06 runtime items are NOT RUN. Mandatory engineering gates must pass before owner acceptance; release gates separately marked. U = unit/domain; I = integration/tooling/graph; B = pinned Chromium desktop and emulated tablet; M = owner manual; R = pre-release. Each row requires actual evidence, version and test ID in candidate report; absence is pending, not a pass. Failure injection must exercise real adapter behavior where available; a mock alone cannot verify actual IndexedDB transaction behavior. Preserve WU05 284 passed tests/fixtures and underlying coverage (71 unit, 127 tooling, 28 graph fixtures, 58 browser executions; actual graph, typecheck/build/budget/licenses/audit separate). Counts may increase; explain intentional replacement without lost assertions.

| ID | Scenario and expected result | Gate |
|---|---|---|
| P01 | Clean focused archive, all hashes/files, actual WU05 ancestry, committed approved planning revision, complete source/config/lock/tests; wrong/missing context blocks | I/M |
| P02 | Fresh unchanged baseline official verify succeeds; compare recorded counts and resource closure; no hidden test skip | I/M |
| P03 | Approved SDK version/lock/licensing/audit, old dependency changes justified, provider eligibility and separate adult dev origin design | I/M |
| A01 | Guest enters without sign-in and no auth SDK chunk or external request; empty/config unavailable mode clear | B |
| A02 | Adult auth states synthetic deterministic, missing config fail closed, cancel/error/retry accessible, no fake real login | U/B |
| A03 | Real Google sign-in and sign-out on eligible adult test environment; capture actual UID mapping behavior without raw identifiers; provider/popup error handled | M; mandatory live gate, pending if blocked |
| A04 | Account identity mapping stable across sign-in, independent of email; no learner identity reassigned; provider/project mismatch rejects | U/I/B |
| A05 | Two adults create and manage own learners; foreign learner route/read/write/export/PIN reset/delete blocked at app boundary, old UI cleared | U/I/B |
| A06 | Self-managed adult profile works, optional learning level; independent learner ID stable on rename/icon/level change | U/B |
| A07 | Default chooser and explicit single-profile preference, active alias/icon, no score leakage; PIN not bypassed by auto-selection | B/M |
| A08 | Adult sign-out/idle/close/reload locks management; explicit retained local device access works without Google; revoke/lock hides profiles | U/B/M |
| A09 | Stale auth completion/account change while operation pending cannot expose another account or reopen management | U/B |
| A10 | Guest no persisted profile/evidence/completion/PIN/reward, refresh behavior explained, no merge with registered history | U/I/B |
| A11 | Adult route/operation deep-link and stale callback checks fail closed; no raw token in learner DB/logs/export | U/I/B |
| A12 | Online fresh reauth for sensitive actions; wrong account, offline, timeout, cancellation and provider failure block action without data mutation | U/B/M |
| N01 | Set optional PIN, correct entry opens only target; wrong fails; PIN masked, verifier salted/versioned, no plaintext | U/I/B |
| N02 | Rate-limit persists across reload, multiple tabs, clock rollback and storage error; no permanent lock; success resets failures | U/I/B |
| N03 | Learner changes only own PIN with current PIN; old no longer works; other profile unchanged | U/B |
| N04 | Adult reset/replace/remove forgotten PIN after fresh same-account reauth; preserve learner ID and all session/evidence/completion data | U/I/B/M |
| N05 | No PIN verifier/salt/counter in export/diagnostics; restore prompts for new PIN/unprotected confirmation | U/I/B |
| D01 | Actual IndexedDB first open creates versioned stores/indexes; reload persists; unknown newer version refuses unsafe write/reset | I/B |
| D02 | Migrate prior fixture atomically and preserve IDs/evidence/session; failure rollback leaves original; blocked upgrade closes/asks other tabs | I/B |
| D03 | Incremental writes scoped to correct learner/session; unique indexes and bounded pagination; no full history rewrite/startup scan | I/B |
| D04 | Check, evidence, completion and checkpoint commit atomically; fail mid-transaction rolls back all, UI not Saved | I/B |
| D05 | Rapid check/retry/double click/animation/reload and duplicate operation IDs yield one record/event per intended operation | U/I/B |
| D06 | Stale revision/multi-tab conflict does not overwrite; UI retry/reload, captured context; pending write never changes owner after switch | I/B |
| D07 | IDB unavailable/quota/transaction abort/corrupt/evicted data handled honestly; preserve original or pending safely, no destructive reset/guest fallback | I/B/M |
| D08 | Pointer movement/animation/hover generate zero persistence operations; settled state checkpoint bounded; no unload-only saving or runaway queue | I/B |
| D09 | Backup export bounded, versioned, per learner, explicit sensitive data warning, no PIN/auth/diagnostic/other-profile data | U/I/B/M |
| D10 | Valid restore preserves IDs, snapshots, observations and completions; correct scoped mapping, no duplicate or auto reward | I/B/M |
| D11 | Reject malformed/oversized/deep/unknown/foreign/duplicate/reference-invalid/prototype-pollution/checksum-invalid restore before mutation; failure atomic | U/I/B |
| D12 | Existing authorized learner replacement confirmed and all-or-none; conflicts no implicit merge/clone; reauth required | I/B |
| D13 | Delete authorized learner with confirmation and reauth; all related local records gone, other learner intact, stale pending commit fenced | I/B/M |
| S01 | For each game, same learner one resumable session; different games independent; another learner has distinct state; correct guest mode | I/B |
| S02 | Restore seed/config/version/current challenge/guide/semantic state/history and assistance, no partial drags or duplicate check; unsupported versions preserved with error | U/I/B |
| S03 | Continue/Start New confirmation; cancel retains; abandon preserves prior evidence without completion; legitimate replay new ID | I/B |
| S04 | Refresh/navigation/close/reopen with committed state; pending save failure visible; correct active identity; pointer cancellation safe | B |
| E01 | Typed observation and stable actual skill/content IDs; incorrect and correct explicit checks, ordered attempts, no raw moves; derive truth from domain | U/I/B |
| E02 | Hint exposure, prior feedback/reveal recorded across undo/reset and restart; accessible control not assistance; no mastery/diagnosis/reward | U/I/B |
| E03 | Correct challenge and final activity emit unique distinct scoped completion; wrong/incomplete/guest no eligible completion; repeat submission idempotent | U/I/B |
| G01 | Number Builder target/composition, alternative valid groups, undo/restore/replay and explicit check retained | U/B |
| G02 | Factory Build component groups and total, continuous belt one row and accepted history preserved on resume; wrong no advance | U/B |
| G03 | Factory Break exact requested pair either order, prior belt outputs/queue, wrong pair rejected even if sum matches, resume correct | U/B |
| G04 | Make Ten dedicated 15 cells with separate overflow, locked givens, >10 editable not auto-correct, explicit exact-ten check, undo/reset/resume | U/B |
| G05 | Number Jump current start/continuous journey, signed 1/2/5 steps bounds, camera follows, no early answer, restore history and current reset | U/B |
| G06 | Balance It locked givens, editable side bounds/composition, equal alternative groups, exact check and resume | U/B |
| G07 | Number Explorer compare/order/missing modes, required distinct values, direct gates/puzzle movement, correct sequence and resume | U/B |
| G08 | Each G01–G07 exercise wrong/correct, check/next, reset/undo, assistance when available, partial resume, completed replay, guest no persistence, separate profiles; desktop/tablet; no artwork or game rule regression | B/M |
| H01 | Error/rejection/boundary capture and typed auth/storage diagnostics; unknown exceptions generic, repeated dedup, recursion prevented | U/I/B |
| H02 | Inject sentinel alias/email/PIN/token/answer/URL/stack into arbitrary error and resource input; absent in ring, persistent store, export and console logging | U/I/B |
| H03 | 200 entries/1 MB cap including repeated aggregates; diagnostics unavailable/full/throw does not prevent save/gameplay; clear authorized | U/I/B |
| H04 | Native timings where available, unsupported metrics show unavailable; no misleading CPU/GPU/RAM; cleanup listeners/timers/observers; zero background polling | U/B |
| H05 | Sanitized local export adult/development only, no upload/beacon, no third-party diagnostic SDK, guest transient history | I/B/M |
| F01 | Actual graph preserves pure foundations and lazy game closures; adult SDK/export code absent from game/eager chunks; test negative dependency fixtures | I |
| F02 | Existing static art inventory hashes 22 / 2,940,688; shell/route/art limits unchanged, no new assets; measure all actual closures and auth closure separately | I |
| F03 | No additional third-party requests during guest/learner, diagnostics or ordinary local play; only approved adult auth context request allowlist | B/M |
| F04 | Snapshot/backup/write-volume bounded, optional diagnostic incremental JS and processing targets measured with repeatable baseline; unsupported/noisy reported | I/B |
| F05 | Repeated navigation/auth switches/session open-close no runaway observers/loops/DOM/DB connections; controlled memory measurement where supported | B/M |
| X01 | Keyboard-only, touch/pointer alternative equivalence, focus/order/skip/accessible names, announcements and errors, reduced motion, no narrow layout clipping at 320px and tablet orientations | B/M |
| X02 | Full pinned npm run verify: typecheck, unit, tooling, actual graph+negative fixtures, build, budgets, license inventory, Playwright, audit; no known failures | I/M |
| X03 | Text-only delivery manifest exact origin, scope, SHA, no secrets/real data; secure preview/apply, git diff checks, reports accurate | I/M |
| R01 | Actual screen reader, 200% browser zoom, physical tablet/pen, rendered contrast/focus, assistive technology support, low-end hardware p50/p95 input/warm/cold/memory | R; open from WU05 |
| R02 | Educator review and supervised validation, content provenance and accessibility, no efficacy claim | R |
| R03 | Installed offline restart/cache/update (WU11), connected authorization, real guardian/school consent, deletion/retention/records, legal/security/provider eligibility, origin/privacy policy | R |
| R04 | Centralized telemetry/media/entitlements production feasibility and applicable terms prior to introduction, not WU06 gate | R/future |

## Manual sequence after secure implementation apply
Stop servers, run pinned full verify. Start production preview on existing learner origin, use synthetic identities/fixtures and approved adult test surface. First guest launch and no-network gameplay. Create A with two learners and adult self-profile, B another; play all seven, verify current state and saved indicator, check wrong and right, suspend/restore, abandon/replay; protect one PIN, forget/reset with fresh reauth, account switch, local retained access and revoke, backup/restore/delete synthetic learner, diagnose simulated storage error, export sanitized report, inspect devtools requests and emitted closure. Test keyboard and emulated tablet plus actual device/AT if available. Record actual observed checks and open issues. Owner acceptance cannot substitute for known failed gates. Release items explicitly deferred, never marked pass by engineering smoke. No real learner records.
