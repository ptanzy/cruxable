# WU06 manual acceptance tracker

December 10, 2026. The supplied tracker has 47 named checks and a heading that says 54. This record scores the 47 named checks. Seven unnamed entries are unscored.

**46 verified · 1 partial · 0 pending.** (Engineering checks; broader release checks remain separate.) Verification used the unified Windows localhost preview, an authorized adult's live Google development session, an isolated browser with a controlled authentication adapter and fictional learners, the current pinned Chromium suite, and native Microsoft Edge at 200% page zoom. Live A03 and engineering acceptance are owner-attested in [acceptance report](ACCEPTANCE_REPORT.md).

## A — Account Center visual review

| ID | Check | Result and evidence |
|---|---|---|
| A01 | Separate learner and adult controls | Verified. Preview and fixture rendered independent controls with distinct accessible names and destinations. |
| A02 | Google photo and fallback avatar | Verified for the approved design. Signed-in management displayed the generic AM fallback. The optional provider photo is omitted under the current privacy design. |
| A03 | Signed-out appearance | Verified. The preview showed the adult silhouette and the signed-out accessible name alongside Guest. |
| A04 | Navigation and capitalization | Verified. Section navigation and actions used consistent sentence case. |
| A05 | Overview | Verified. Empty and populated views showed profile counts, device status, and contextual actions. |
| A06 | Learner profiles | Verified. Populated cards showed the icon, level, relationship, PIN status, and edit control. |
| A07 | Device access | Verified. The device card and individual permission rows communicated effective access. |
| A08 | Security | Verified. The account status and appropriate PIN controls appeared per learner. |
| A09 | Data & backups | Verified. Export, restore, and deletion rendered as separate sections with distinct controls. |
| A10 | System health | Verified. The local status, timing sample, privacy notice, and advanced details rendered. |
| A11 | Learner setup and icons | Verified. The guided form and selectable icons were visible. The walkthrough saved a different icon. |
| A12 | Contextual back and cancel | Verified. The current browser evidence covers chooser-origin back, entry-specific cancellation, and focus restoration. |

The IDs in this table are local to this tracker. A03 in the engineering acceptance matrix refers to live Google verification in section B below.

## B — Live Google authentication (engineering A03)

| ID | Check | Result and evidence |
|---|---|---|
| B01 | Successful Google sign-in | Verified live. The owner completed the popup using an authorized adult test account. After handoff, the Windows in-app Chromium browser showed Signed in with Google and the account-scoped overview at `http://localhost:5175/`. |
| B02 | Close and reopen Account Center | Verified live. X dismissed the dialog and the header adult control reopened the authorized workspace without a sign-in prompt. |
| B03 | Return to learning and reopen | Verified live. Return to learning dismissed the workspace and reopening preserved management authorization. |
| B04 | Return to learner selection and reopen | Verified live. From Learner profiles, Back to learner selection opened the chooser and Manage account reopened the same authenticated workspace. |
| B05 | Get started reuses authentication | Verified live. From Guest, Get started opened the guided form directly. Cancelling returned to learning. |
| B06 | Create a learner using the current session | Verified live. Ordinary Add learner saved a fictional unprovisioned profile and listed its Edit profile action without a fresh sign-in. |
| B07 | Guided setup asks for fresh authentication | Verified by owner; see acceptance report for sanitized evidence. |
| B08 | Cancel fresh authentication safely | Verified by owner; see acceptance report for sanitized evidence. |
| B09 | Explicit sign-out | Verified by owner; see acceptance report for sanitized evidence. |
| B10 | Account switching and isolation | Verified by owner; see acceptance report for sanitized evidence. |
| B11 | Reload ends the adult session | Verified by owner in unified Google preview: refresh ended adult authentication while learner access remained. |
| B12 | Idle lock | Verified by owner; see acceptance report for sanitized evidence. |

Follow the [live provider walkthrough](FIREBASE_SETUP.md#a03-live-provider-walkthrough). Use fictional learner records. Record the browser and sanitized outcome for each check.

## C — Learner management

| ID | Check | Result and evidence |
|---|---|---|
| C01 | Create and edit learner profiles | Verified. Created a fictional profile, changed its nickname, and checked the persisted card and relationship. |
| C02 | Activate and lock the device | Verified. Lock suspended effective access and reactivation restored the configured grant. |
| C03 | Enable and disable access | Verified. Removed and restored a single learner grant. |
| C04 | Set and change learner PIN | Verified. Set a PIN in Security and changed it using the current PIN in the chooser. |
| C05 | Recover learner PIN | Verified. The adult reset the PIN. The previous PIN failed and the replacement unlocked the learner. |
| C06 | Export and restore a backup | Verified. Exported practice records, restored the deleted fixture, explicitly granted access, and reopened the saved Number Builder state. |
| C07 | Delete a disposable test learner | Verified. Confirmed the named fictional learner in an isolated browser and verified removal. The test held a recovery backup. |
| C08 | Remember learner on a personal device | Verified. Explicit opt-in selected a single eligible unprotected profile in a new tab and left adult management signed out. |

## D — Gameplay and persistence

| ID | Check | Result and evidence |
|---|---|---|
| D01 | Registered progress saves | Verified. Registered Number Builder changes reached the committed save status. |
| D02 | Guest separation | Verified. Guest opened a fresh unsaved activity with none of the registered progress. |
| D03 | Refresh recovery | Verified. PIN unlock after refresh restored both previously saved changes. |
| D04 | Factory controls stay stable during saves | Verified in pinned Chromium. Controlled delays from 0 to 1,000 ms preserved the controls and the expected focus handoff. |
| D05 | Number Builder avoids unexpected jumps | Verified in pinned Chromium. Focus and the reserved feedback region stayed within the tested bounds through saves and narrow-view transitions. |
| D06 | Rapid interaction responsiveness | Verified for the desktop and emulated-tablet regression. Rapid input produced one applied update per accepted action and no duplicate save. Physical-device timing remains E07. |
| D07 | Completion and replay | Verified. Finished a registered activity and replayed with the same scene and reset progress. |
| D08 | Offline learning and local persistence | Verified for a loaded activity. Saved an offline change, reconnected, and recovered the result after reload. Installed offline refresh and restart belong to WU11. |

## E — Accessibility and devices

| ID | Check | Result and evidence |
|---|---|---|
| E01 | Keyboard-only navigation | Verified. Enter opened management, Tab moved within the dialog, and Escape restored the triggering control. Pinned tests also covered focus traversal and gameplay alternatives. |
| E02 | Visible keyboard focus | Verified. The focused Close control had a solid visible outline. The trigger regained visible focus on dismissal. |
| E03 | Actual browser zoom at 200% | Verified. The native Edge menu showed 200% while the header, sign-in, signed-in overview, setup fields and footer remained reachable. Scrolling reached PIN controls. Browser zoom was restored to 100%. |
| E04 | Narrow window and tablet layout | Verified. Native Edge reflow, the pinned 320 px enlarged-text check, and the Chromium emulated-tablet run covered the tested layouts. |
| E05 | Screen reader | Partial. Windows accessibility inspection found the named setup dialog, radio labels, PIN field, and submit control. Spoken announcements with Narrator or another screen reader remain unverified. |
| E06 | Reduced motion | Verified. Focused pinned gameplay tests ran with reduced motion, including pending saves and narrow-view transitions. |
| E07 | Physical-device responsiveness | Verified by owner; see acceptance report for sanitized evidence. |

## Execution and issue record

- Isolated Chromium walkthrough via `node .exchange/wu06-acceptance-walkthrough.cjs` passed eight learner operations and four gameplay and persistence checks. The current rendered-screen walkthrough via `node .exchange/wu06-account-center-visual.cjs` captured the fictional fixture views and passed the preview SDK-loading smoke.
- `npm run test:e2e -- tests/e2e/wu06-gameplay-stability.spec.ts --workers=3` passed all 12 executions. The previous current-candidate [full verification](R06_ACCOUNT_CENTER_REFINEMENT.md#verification) covers all 98 browser executions and the build, tooling, architecture and audit gates.
- The initial native zoom fixture watcher tried to watch a locked temporary Edge profile under `.exchange`. Scoped the temporary watcher away from that directory and completed the browser check. No application defect required a source change during this pass.

Spoken screen-reader check E05 remains partial; this is not an accessibility certification.
