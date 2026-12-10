# WU06 — acceptance and regression matrix r1

## Revision 6 closeout disposition

Engineering acceptance recorded in [acceptance report](ACCEPTANCE_REPORT.md), including owner-attested live A03, integrated verification and remaining release gates. The dated requirements and candidate snapshots below are retained for traceability; aggregate success is not individual certification. R01–R04 release requirements remain open to the extent not separately evidenced.

## Historical Revision 6 evidence requirements

The unified localhost application uses the existing learner database for Account Center and learning. Verify actual learner setup, protected access and saved progress in the [owner's A03 walkthrough](FIREBASE_SETUP.md#a03-live-provider-walkthrough). The [Google implementation evidence](R06_GOOGLE_AUTHENTICATION.md) records the previous candidate. The [Account Center refinement evidence](R06_ACCOUNT_CENTER_REFINEMENT.md) records UI-01 through UI-13 and current verification. The [manual acceptance tracker](R06_MANUAL_ACCEPTANCE_TRACKER.md) records the visual, learner management, gameplay and accessibility walkthrough. Live OAuth still requires the owner check.

A03 and its related live-provider, reauthentication and resource checks remain open in [Project State](../../../PROJECT_STATE.md). Bind the actual integration and eligible adult origin to a verified checkpoint, record sign-in, sign-out and same-account reauthentication through the approved handoff, and show absence of provider traffic in ordinary Guest and learner play. Record the exact SDK/license and auth-only resource deltas. Strategic checks are recorded in the [R06 report](R06_STRATEGIC_RECONCILIATION.md). Owner manual, accessibility, responsiveness and release gates retain their original requirements.

## Earlier guidance
Current status: r04 owner-reported 322 counted executions passed across runs, including the corrected focus, migration and cross-tab tests. A single fully green pinned run including audit is still required. R05 owner-authorized candidate corrects confirmed gameplay defects GS-01–05 and management usability; its runtime tests remain pending. Live A03 remains mandatory and open. Historical rows below are requirements/evidence snapshots, not current pass labels. Original rows are retained as requirements; row-specific historical evidence below. Mandatory engineering gates must pass before owner acceptance; release gates separately marked. U = unit/domain; I = integration/tooling/graph; B = pinned Chromium desktop and emulated tablet; M = owner manual; R = pre-release. Each row requires actual evidence, version and test ID in candidate report; absence is pending, not a pass. Failure injection must exercise real adapter behavior where available; a mock alone cannot verify actual IndexedDB transaction behavior. Preserve WU05 284 passed tests/fixtures and underlying coverage (71 unit, 127 tooling, 28 graph fixtures, 58 browser executions; actual graph, typecheck/build/budget/licenses/audit separate). Counts may increase; explain intentional replacement without lost assertions.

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

## Revision 2 refinement cases — pending execution

| ID | Acceptance objective | Gate |
|---|---|---|
| RFX01 | Guest first load immediately playable, no durable guest history; startup restore neutral rather than guest flash | B/M |
| RFX02 | Unprotected same-tab refresh keeps authorized learner and committed game; protected refresh prompts same learner, wrong PIN rejects, correct PIN restores exact state | B/M |
| RFX03 | Chooser/menu cancel, wrong PIN for another profile, management open/close and sign-out preserve active learner; explicit lock survives reload | B/M |
| RFX04 | Switch only after pending save resolved; correct target's isolated hub and activity; no previous learner's content visible | B/M |
| RFX05 | Seven cards have consistent visible labels and distinct accessible names; progress scoped to selected learner; fresh/continue/abandon/replay behavior and cancellation | B/M |
| RFX06 | Stale hub revision/other-tab writes cannot auto-abandon newer game; direct URL and incompatible snapshot safe fallback | I/B |
| RFX07 | IndexedDB v1→v3 and v2→v3 preserve original IDs, rows, checkpoint, evidence/completion and PIN; completion index, relationship migration and bounded acknowledgement tail; unknown schema and blocked upgrade fail safely | I/B |
| RFX08 | Cross-tab access signal, focus, PIN reset, account change, revoke/delete/device lock: idle sessions invalidate, in-flight transaction ordering and retry/discard checked | I/B/M |
| RFX09 | Profile menu and Account Center touch/keyboard/focus/narrow layouts; notices do not style success as an error; no unnecessary game/management eager bundle | B/M/I |
| RFX10 | Documentation reconciliation: master guidance, roadmap/module references, context export coverage, retained/deferred statuses and no cloud/AI scope expansion | I/M |
| RFX11 | Live provider eligibility, exact SDK/licensing/size and actual same-account integration/reauthentication; synthetic is not live proof | I/M; blocked pending resolution |

Cases RFX01–RFX07 have candidate regression coverage of subsets; no new browser result claimed. RFX08–11 need additional verification/design. All original gates remain in force.

## Revision 3 acceptance
Add R3-01 through R3-07 in `REFINEMENT_R03.md`. R03 official browser suite passed 66/66; F01 independent focus probe failed, actual AT and other manual checks remain pending. R04 verification must rerun. Do not waive RFX or original acceptance.

## R04 acceptance overlay — historical versus current evidence
| Rows | R03 historical evidence (audit) | R04 required evidence/status |
|---|---|---|
| P01–P02, S/resource gates | 298 counted executions; full typecheck/build/budget/license/audit pass; original ancestry local | Cumulative package validation; full official local rerun pending |
| P03, A03, A12 live, RFX11 | Synthetic only, no Firebase; zero observed external requests | Mandatory live eligibility, SDK, origin, provider smoke and reauth OPEN |
| A01, A04–A06, A08–A11, RFX01–04 | Synthetic browser/source coverage, owner review incomplete | Preserve; new guided setup/startup/revocation scenarios pending |
| A07 | R03 returning-device behavior contradicted chooser requirement | R04 guest-first/returning chooser/explicit trust candidate; new browser/owner tests pending |
| N01–N05 | Foundation synthetic PIN coverage, live recovery and target KDF pending | One verification candidate, current/old PIN/fence test; target timing pending |
| D01–D05, RFX07–08 | Actual v1→v2, CAS, evidence rollback coverage; adversarial gaps | v1→v3 + seeded v2→v3, blocked upgrade, bounded tail, quota-class injection and cross-connection revoke fixture pending |
| D/backup/restore/delete rows | Prior unit/source/integration evidence; full destructive UI manual pending | Stale replacement/delete/recreate fence fixture pending; real UI and storage-pressure manual pending |
| RFX05–06, R3-03/06 | 7-game recovery and hub tests passed | Preserve full suite; pending r04 |
| RFX09, R3-01/02/04/05/07 | Modal visual/44px/keyboard partial; F01 focus failed | Explicit bidirectional wrap, cross-tab and setup E2E pending; actual AT and physical-device review pending |
| RFX10 / documentation | Audit found contradictions | Current capsule, preserved audit and R04 resolution report; final reconciliation after actual tests pending |
| All other original rows | Do not infer coverage from aggregate green suite | Review each original row against actual candidate evidence before acceptance; release-only items remain separate |

New acceptance checks R4-01–07: (1) transactional v1/v2 migration preserves learner, PIN, evidence/completion/active session and rejects blocked/unsupported cardinality; (2) bounded per-learner tail across sessions, recent ack retry and stale replay; (3) atomic setup/trust/PIN and cancel; (4) forward/reverse focus wrap including dynamic controls; (5) cross-tab pending write revoke and hide learner; (6) storage abort/retry, stale restore, deletion/recreation generation and isolated other learner; (7) owner manual review, pinned full verify, audit and budgets. All runtime checks pending. See R04_VERIFICATION.md for source checks and limitations.

## R05 acceptance overlay (open until evidenced)
| ID | Acceptance objective | Gate |
|---|---|---|
| R5-01 / GS-01 | All seven routes retain control, scene and board node identities through real delayed save; no save-only completion animation or collapse. Compare guest/unprotected/PIN, 0/50/100/250/500/1000 ms; ordinary save-only geometry and unexpected scroll ≤2 CSS px at matched viewport. | B/M |
| R5-02 / GS-02,04 | Stable semantic feedback region, guide and meaningful anchors; keyboard focus not BODY on pending/Next, visible deliberate reveal, pointer ordinary interaction avoids incidental scroll; optional practice/retry/finish/replay/narrow/zoom/AT. | B/M/R |
| R5-03 / GS-03 | Explicit availability while fenced, no silent enabled-control rejection; no duplicate commits; normal target-device p50/p95 responsiveness and repeat behavior. If necessary, review bounded ordered writer before acceptance; no weakened security. | B/M |
| R5-04 / GS-05 | Registered replay holds completed scene until durable start, intentional return to gameplay, failure/revoke safe; no scene replacement on ordinary save. | B/M |
| R5-05 / AC-01,02 | Authenticated status only for owner; one account-wide action without selected learner; configured vs effective permissions, confirm lock/revoke, per-learner switch shared, reactivation only configured, repeated mutation preserves grant/trust and no write. | I/B/M |
| R5-06 / AC-03,04 | Valid normalized dirty profile details, explicit Save/Discard, no unchanged write/timestamp, cancel navigation and close, stale profile conflicts fail, responsive icons/status. | I/B/M |
| R5-07 | Prior full regression preserved, corrected checkpoint verified, report reconciliation, full green official verification and mandatory live A03. | I/B/M |
Original requirements remain mandatory; see R05_VERIFICATION for prior r04 historical run and actual current gates. No inferred pass from test counts alone.

## WU06 R06 engineering POC closeout — 2026-12-10

Owner-approved engineering scope only. See `docs/work_units/CRX-POC-WU06/ACCEPTANCE_REPORT.md` for final verification, owner attestations and open release checks. The acceptance commit is to be created locally; earlier candidate statements are historical. WU07 planning is next; no WU07 implementation authorized.
