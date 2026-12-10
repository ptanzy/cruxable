# WU06 R06 Account Center refinement

December 10, 2026. Follow-up to the unified Google development candidate at Git HEAD `827e7f070b128b4541191323c731ffc1338d3315`. The supplied brief defined the behavior. The proposed images guided the layout. The previous [lifecycle correction](R06_GOOGLE_AUTHENTICATION.md#account-center-lifecycle-correction) already moved session ownership to the application document and remains in effect.

## Implementation

- The header separates the active learner and save policy from the adult management session. The registered learner label describes where saves go. Activity save regions still report pending or failed writes. The manager uses generic role initials, an account silhouette or a lock indicator. The status reflects the existing session observer and can render before Firebase loads.
- The learner chooser, focused sign-in, dedicated add/edit/setup forms and six-section workspace reuse a single native dialog. Sign-in cancel, X and Escape return to the invoking surface. Learner-selection Back appears only on the chooser path. Closing management and returning to learning preserve a valid in-memory adult session. Idle expiry, provider revocation, explicit sign-out and reload still require sign-in.
- Overview uses authorized profile counts and effective device access. Learner profile cards show existing roles and PIN state. Add creates an unprovisioned profile. Guided setup explains activation and any required Google confirmation before the existing atomic write. The form keeps the PIN and personal-device opt-in rules and protects unsaved changes. Management reads expose the existing relationship role only within the account-scoped status query. The stored schema, grants and backup format are unchanged.
- Device access distinguishes configured individual permissions from effective access on a locked device. Security shows account status and per-learner PIN actions. Backups keep export, restore and deletion in separate sections, with deliberate learner selection for deletion. Health summarizes actual local measurements, with a disclosure for sanitized diagnostic details and no telemetry.
- The light Sign in with Google art is Google's pre-approved Android + Web PNG at 2×, used as the label of a native button with a separate accessible name. Its SHA-256 is `fdd355abc194d6acc0837c9b5e8a3170d6ae07dfeb85a63d3eb4b7fbfc2bb63f`. It is embedded in the lazy Account Center chunk. No external font, avatar request, SDK or other dependency was added. [Google Identity branding guidelines](https://developers.google.com/identity/branding-guidelines#download-pre-approved-brand-icons)

## Acceptance evidence

| Brief | Automated evidence and remaining checks |
|---|---|
| UI-01–03 | Foundation browser tests distinguish header identities, exercise session reuse and expiry, and verify contextual cancel and focus. Real Google sign-in and same-account confirmation remain open under A03. |
| UI-04–06 | Foundation and learner browser tests cover bounded section layout, empty and populated learner views, shared forms, edits, dirty cancellation, atomic setup and personal-device preferences. |
| UI-07–10 | Foundation/learner suites exercise configured and effective access, account isolation, local PINs, backup export/restore rules, sanitized diagnostics and Guest. |
| UI-11 | Pinned Chromium covers desktop, emulated tablet and 320 px with 200% text sizing. Actual browser zoom, assistive technology, rendered focus/contrast and physical devices remain manual gates. |
| UI-12–13 | The unified preview and explicit synthetic build remain separate origins. Build, budget, provider isolation and the seven-activity regression suite apply. No later work unit was started. |

## Verification

- Windows PowerShell `$env:VITEST_MAX_WORKERS='1'; npm run verify` exited 0. TypeScript, 80 unit tests, 152 tooling tests, the actual dependency graph and 30 fixtures, Vite build, build budgets, authentication isolation and the 150-package license inventory all passed. Pinned Chromium 156.0.8078.4 passed all 98 desktop and emulated-tablet executions with three workers. `npm audit --audit-level=high` reported zero vulnerabilities.
- `npm run check:docs` and `git diff --check` passed separately. The localhost preview served HTML with the same SHA-256 as the verified `dist/index.html`. Git HEAD, the empty index delta and the pre-existing stash reference were preserved.

The first focused Windows browser run passed 25 of 28. It caught a desktop click intercepted at 320 px with 200% text and an outdated submit locator in both protected learner projects. A first rerun passed both protected learner tests and exposed a clipped footer at the same desktop size. At the smallest sizes the dialog now uses one scroll region and one-column navigation. Both desktop and tablet enlarged-text reruns passed, including an actionable submit control. The first sandboxed architecture run reported a missing expected violation in its temporary-directory fixture. The unrestricted rerun passed the actual graph and all 30 unchanged fixtures.

Pinned Chromium rendered the proposed surfaces with fictional data at desktop size and rendered the add form at 320 px with 200% text. The configured localhost smoke confirmed that Guest and Number Builder use no Firebase chunk. Account Center opening loaded it and made the Google button available. The smoke stopped before the live popup.

The source change covers the Elementary shell, account session view, shared identity icons and learner form, Account Center panel and CSS, and the account-scoped relationship read. The existing Foundation and learner browser suites cover the behavior. This refinement added the provider branding file and this report. No source file was deleted.

### Resource measurements

| Build artifact | Current measured size | Prior lifecycle candidate |
|---|---:|---:|
| Initial HTML, JS and CSS | 223,788 raw / 71,087 gzip bytes | 70,710 gzip bytes |
| Initial JavaScript | 67,554 gzip bytes | 67,217 gzip bytes |
| Account Center's own lazy JS and CSS | 17,764 + 2,826 gzip bytes | About 8,970 + 1,840 gzip bytes |
| Additional Firebase JS closure | 98,021 raw / 29,714 gzip bytes | 98,021 raw / 29,714 gzip bytes |
| Approved emitted artwork | 2,940,688 bytes | 2,940,688 bytes |

The initial shell increased 377 gzip bytes. The lazy Account Center grew roughly 9.8 kB gzip, including the embedded provider button and the expanded forms and sections. The build guards measured zero Firebase bytes in the initial load and zero Firebase artifacts in the synthetic build. The largest measured activity JS closure was Balance It at 22,929 gzip bytes. Existing resource limits passed.

## Owner acceptance and release

Complete the [A03 live walkthrough](FIREBASE_SETUP.md#a03-live-provider-walkthrough) with an authorized adult and fictional learner data. Verify the two reported session paths, popup cancellation, guided setup confirmation, PIN and backup reauthentication and switching Google accounts. The existing owner manual acceptance, physical devices, assistive technology, responsiveness and combined checkpoint gates remain open. Production provider eligibility, production security and child privacy remain separate release gates.

## Final closeout disposition

See [acceptance report](ACCEPTANCE_REPORT.md) for the owner-attested live A03 outcomes and final engineering verification. The prior open status above is historical. Production and instructional release remain separate.
