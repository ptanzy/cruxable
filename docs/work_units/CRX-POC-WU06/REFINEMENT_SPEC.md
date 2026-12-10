# WU06 refinement specification — cumulative revision 2 candidate

Owner requested completion and documentation reconciliation following manual observations. Baseline 827e7f070b128b4541191323c731ffc1338d3315; replaces the earlier integrated r01 delivery from that baseline, not an overlay onto a dirty tree. Preserve original authorized gates. No change to mathematical domain, activity art, account ownership rules or production scope. Only synthetic identities are available until actual provider eligibility and integration are verified. Future ideas in the master documents are retained, not implementation authorization.

## Session policy and navigation

| Event | Expected behavior |
|---|---|
| First visit, no selected learner | Immediate ephemeral guest play; visible unsaved status; no sign-in required. |
| Same-tab refresh, previously selected unprotected learner | Recheck provisioned device and profile; establish a new in-memory grant. Restore committed unfinished game at its route where available. No grant, credential or PIN persisted. |
| Same-tab refresh, PIN-protected or explicitly locked learner | Show chooser with targeted PIN unlock where applicable; never auto-unlock a PIN. Do not render guest gameplay during resolution. |
| New tab/browser without selection hint | Guest plus explicit learner selection. Optional remembered single-profile preferences and device presets are future decisions. |
| Open/cancel profile menu or chooser | Preserve active learner and committed/visible game state. Do not close live repository merely for navigation. |
| Open account center | Separate management screen with sections; explicit synthetic sign-in; management remains independently locked upon leaving. |
| Return from management | Revalidate existing grant, update profile metadata; when access changed, lock and require chooser rather than silent guest. |
| Wrong PIN when switching | Prior learner remains selected until successful switch. |
| Successful switch | Never proceed with pending/unsaved action; revoke prior in-memory grant, close repository; different learner at activity route returns to math hub. Same learner resumes committed state. |
| Explicit lock | Clear live grant, remember locked selection hint, chooser, no auto-unlock on reload. |
| Explicit guest | Clear selected hint and grant, separate temporary session; no durable guest evidence. |
| Revocation/delete/PIN/device changes | Epoch checks in every repository read/write; send non-identifying cross-tab signal, check on focus/pageshow. Idle views lock on failed revalidation. Pending-write UI handling requires further adversarial testing; transaction guard remains authoritative. |
| Management sign-out | End administrative access, not authorized local learner access. |
| Provider or storage unavailable | No fabricated sign-in or silent registered-to-guest transition; explain failure and recovery or explicit guest choice. |

The sessionStorage hint is an untrusted learner ID plus explicit-lock flag, not an authentication session. Never store reusable grant, raw PIN, provider credential, or educational records there. Browser session restoration may retain tab hints, but authorization is always revalidated. Local PINs provide app-level isolation, not encryption/server access control. No claim of strong shared-OS-user security. New device preferences, guest conversion and provider linking deferred pending decisions; see master identity strategy.

## Activity launcher

Use the existing seven cards and artwork. Visible labels Play Now, Continue Playing, Start New, Play Again; accessible names contain activity title. Query only learner-specific active slots and indexed completed-session counts; derive bounded progress summaries from current snapshots. Do not hydrate full activity engines on hub. One active slot per activity; IndexedDB schema v2 adds an activity/status index, v1 migration changes no records. Count detects prior completed activity even after abandoned sessions. A hub action captures learner ID, activity, expected session ID/revision and explicit start-new confirmation. Re-read checkpoint on entry; if changed, show existing safe choice screen. Continue validates semantic restore and version before showing play. Starting a new game marks prior unfinished session abandoned without deleting historical evidence; cancellation makes no write. Direct URL remains safe recovery fallback. A completed replay starts a new ID. Guests play directly.

## Management UI

Persistent compact header profile menu, chooser separate from Account Center; retain native form semantics, separate section navigation for learner profiles, device access, data/backups and system health, clearer local-access copy and status feedback. This candidate intentionally retains synthetic setup actions and the existing administrative permission model. A polished first-use guided wizard, full device policy selection, dedicated security subpage, and final age-appropriate visual/accessibility review are still pending. All sensitive operations continue to require original fresh same-account authorization and confirmation where applicable.

## Gates

See original ACCEPTANCE_MATRIX.md plus appended refinement cases. Full pinned verification, actual migration/browser scenarios, manual backup/restore/deletion/diagnostics, resource/AT checks and live eligible Firebase integration remain required as originally applicable. No formal WU06 acceptance until owner reviews results and resolves live-provider gate. Full retrospective conversation transcript unavailable; retain audit and source limitations.

## Revision 3 superseding presentation
See `REFINEMENT_R03.md` for the owner-approved hybrid modal presentation and locked-navigation correction. Original r02 lifecycle and security gates remain applicable except that a locked user may dismiss chooser to a locked landing with accessible profile menu.
