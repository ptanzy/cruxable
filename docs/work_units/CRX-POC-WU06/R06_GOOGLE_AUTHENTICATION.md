# WU06 R06 unified Google authentication

December 10, 2026. Working baseline `827e7f070b128b4541191323c731ffc1338d3315`. The unified development path supersedes the earlier demo implementation described in historical evidence.

## Implementation

At `http://localhost:5175/`, the main Cruxable application uses the existing Account Center, IndexedDB database and schema for Google-managed learner profiles. The same profiles can be provisioned for local PIN-protected playback, resume and backup. Account records use the existing provider/subject index. Distinct identity namespaces receive distinct internal account IDs, including equal-looking subjects. Sign-in does not transfer ownership or associate existing records by email. The same-origin device switch and grant fencing continue to apply.

Firebase App/Auth remain pinned and load only after opening the management view on the configured local origin. Their sessions exist in memory and are owned by the application document. Account Center subscribes when open and releases its subscription when it closes. The adapter checks the returning provider and development Firebase project before using the opaque UID. Sign-out, idle, a conflicting provider account, disposal and stale popups revoke management. Sensitive actions require genuine same-account reauthentication, with fresh authorization consumed once. Firebase tokens remain inside the adapter and never enter the learner data, diagnostics or backup interfaces. Production hostnames have no Google action. Playwright retains its explicit synthetic build and contains no Firebase SDK.

The standalone demo entry, preview scripts, build mode, output and alternate repository entry were removed. The existing learner database name was retained for compatibility. Existing learner and dormant demo browser-storage bytes were left intact. The ignored owner Web App configuration moved to `apps/elementary/.env.local` byte-for-byte. No backend, origin bridge, additional Firebase product or lockfile change was introduced in the unification. [Dependency evidence](../../state/DEPENDENCY_REGISTER.md)

The removed source entries were `apps/elementary/adult-auth/index.html` and `apps/elementary/adult-auth/entry.tsx`. Their configuration template moved to the Elementary app root. The former standalone-build check was replaced with the unified artifact check.

## Verification

- The first focused browser run passed the provider-isolation tests and reached backup selection after successfully creating and resuming the protected learner. The backup selector used the wrong locator. Using the rendered combobox role, the rerun passed all four focused browser checks. Coverage includes local PIN access while offline, namespace isolation, Account Center creation, game progress after reload and backup export without account identifiers.
- The configured Windows localhost preview loaded the real SDK only after opening Account Center and enabled the Google button. Guest and Number Builder loaded without SDK requests. No external traffic was observed in that smoke, which stopped before clicking the Google popup.
- The artifact gate found zero Firebase bytes in the initial closure and no Firebase SDK in the synthetic build. The manual build's additional authentication JS measured 98,021 raw bytes and 29,714 gzip bytes. Initial shell totals were 70,481 gzip bytes with 66,985 gzip JS bytes. Approved artwork remained 2,940,688 bytes and existing budget checks passed.
- The default full run reached the unit stage and passed 77/80 tests. Three unchanged computational tests hit their existing 5-second timeout. All 80 passed when Vitest used one worker with the same tests and timeouts.
- The full Windows `npm run verify` passed with `VITEST_MAX_WORKERS=1`. Typecheck, all 80 unit tests, 152 tooling tests, the dependency graph and 30 architecture fixtures, the build and budget checks, 150-package licensing and all 90 Playwright executions with three workers passed. The npm audit reported zero vulnerabilities. Documentation consistency and `git diff --check` passed separately. The index and stash reference stayed unchanged.
- The old demo preview process was replaced with the unified build. The running localhost listener served the verified build after the configuration was reused.

## Account Center lifecycle correction

The recording reproduced a session reset during ordinary navigation. In the prior implementation, Back explicitly called sign-out, and leaving management or unmounting the dialog disposed the provider. Google provider disposal also signed out of Firebase and deleted the SDK instance. The next dialog then initialized a new provider and began with a signed-out UI. Guided setup separately requested genuine same-account reauthentication before creating the learner and enabling device access. It also signed out after success.

The application now owns and reuses the in-memory adapter across dialog navigation, dismissal, and learner setup. Reopening reads the current provider state and refreshes account-scoped profiles. Explicit sign-out, idle expiry, native provider revocation, and a new page load still require sign-in. The guided setup form explains the fresh Google confirmation before the user submits. Plain profile creation still uses the current session.

The focused browser run passed all ten checks across desktop and emulated tablet. Tests observed a single provider connection and no sign-out or disposal during ordinary navigation. Guided provisioning requested one fresh confirmation. Idle expiry, provider-session loss and explicit sign-out each revoked management while leaving the existing local learner protections in place.

The full Windows `npm run verify` passed with `VITEST_MAX_WORKERS=1`. TypeScript, 80 unit tests, 152 tooling tests, the dependency graph and 30 fixtures, build, resource budgets, licensing and 94 browser executions with three workers passed. The npm audit reported zero vulnerabilities. Documentation consistency and Git whitespace checks passed separately. The running localhost preview served byte-identical HTML from the updated build. The new flows used test identities and a controlled Google adapter, with the live retest left to the owner. No source deletion, commit or stash occurred.

## Acceptance

The [A03 walkthrough](FIREBASE_SETUP.md#a03-live-provider-walkthrough) requires an authorized adult to complete the actual Google popup, same-account reauthentication and account switching. A03, WU06 owner acceptance, the combined checkpoint and the existing device/accessibility gates remain open. Production Google eligibility and privacy approval remain separate. [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy)

## Final closeout disposition

See [acceptance report](ACCEPTANCE_REPORT.md) for the owner-attested live A03 outcomes and final engineering verification. The prior open status above is historical. Production and instructional release remain separate.
