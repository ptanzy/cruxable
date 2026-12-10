# Cruxable independent product, architecture, engineering and UX audit

Date: 2026-12-10 (America/New_York)
Repository: `C:\Users\ptanz\job_search\cruxable`
Audited baseline: `827e7f070b128b4541191323c731ffc1338d3315` plus the intentional uncommitted WU06 revision 3 candidate
Decision: **do not accept or commit WU06 revision 3 yet**

## Scope and evidence boundary

This was an independent, read-only audit. Application source, existing tests, authoritative specifications, dependencies, lockfiles and Git state were not changed. One temporary Playwright probe was created and removed; its screenshots remain in ignored `.exchange/audit/`. Synthetic records were used in fresh Playwright browser contexts. The owner's browser storage was not used or cleared.

The supplied assignment is incomplete: the pasted request ends at line 502 in the middle of Account Center section 13, after “Evaluate whether these”. This report covers every complete requirement received, the repository's current WU06 specifications, and the observed application, but cannot address omitted assignment text.

Evidence classifications used below:

- **Observed**: directly inspected in source or a fresh browser context.
- **Automated**: exercised by the unchanged official test suite.
- **Documented**: stated by a specification but not independently demonstrated.
- **Pending**: not established by this audit and not safe to infer.

## Executive assessment

WU06 is a strong engineering POC, not an acceptance-ready identity foundation. The implementation gets several difficult boundaries right: learner identity is stable and separate from adult authentication; an active learner grant is not an auth token; account switching invalidates the local learner capability; registered saves are revision-checked and transactional; guest play remains storage-free; educational evidence is semantic rather than clickstream data; backups exclude PIN and provider material; diagnostics are allowlisted and local; and the work adds no external dependency or network telemetry.

Revision 3 also resolves the previously reported refresh, chooser and locked-navigation failures in the automated scenarios. The profile disclosure is compact, learner selection is visually clear, the Account Center is coherent on desktop, and the seven activities retain their educational behavior.

Acceptance should nevertheless be withheld for four substantive reasons:

1. Repeated keyboard traversal of the Account Center moved focus to `BODY` twice before returning to the dialog. That contradicts the revision 3 focus-containment contract and the WAI modal-dialog pattern.
2. The original WU06 mandatory live adult-provider gate remains unimplemented and eligibility/origin design remains unresolved. The candidate is explicitly synthetic only.
3. The IndexedDB relationship schema permits only one account relationship per learner, despite the long-term requirement for multiple guardians, educators, role changes and learner independence.
4. Idempotence records accumulate without a retention rule. This creates unbounded local storage growth in the very persistence layer intended to remain bounded and inexpensive.

The correct next step is a focused WU06 revision, not a redesign and not a new state-management or persistence dependency.

## Prioritized findings

### F01 — Modal focus containment is not reliable in the tested browser

Severity: **High; engineering acceptance blocker**
Evidence: observed in Chromium 156.0.8078.4 at 1280×720; official r03 browser test did not detect it.

The shared modal calls `showModal()` and restores prior focus on unmount (`apps/elementary/src/learner/Modal.tsx:6-7`). Initial focus was good: the chooser title received focus and the page beneath was inert. However, during 30 consecutive Tab presses in the signed-in Account Center, `document.activeElement` became `BODY` twice. A keyboard user therefore experiences a cycle point with no visible in-dialog focus.

The WAI-ARIA Authoring Practices modal pattern requires Tab and Shift+Tab to remain within the dialog. Native dialog remains the right primitive; do not replace it with a modal library solely for this issue. First create a minimal Chromium reproduction, test forward and reverse wrapping, and determine whether a small boundary-focus correction is required for this content/browser combination. Add an automated assertion that the active element is always the dialog or one of its descendants through more than one complete cycle.

Primary reference: <https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/>. Native-dialog behavior and focus guidance: <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog>.

### F02 — Live adult authentication is still a mandatory, unresolved scope gate

Severity: **High; WU06 scope/acceptance blocker and production release blocker**
Evidence: source, documentation and network observation.

Only `SyntheticAdultAuth` exists (`packages/identity/src/index.ts`). The UI clearly labels it synthetic, and both the official tests and exploratory probe observed zero external requests. That is safe and honest, but it does not satisfy acceptance row A03 or the original live-provider workstream. Firebase is absent from the dependency graph, no eligible adult origin is established, and no real provider smoke test exists.

Do not add Firebase to the learner surface merely to close the matrix. First resolve provider eligibility, genuine adult/learner origin separation, the local provisioning handoff and the production authorization model. If the owner explicitly removes live provider integration from WU06, revise the work request and acceptance matrix before acceptance rather than treating a deferral as a pass. Firebase also defaults web auth persistence to local unless explicitly changed, while the WU06 design calls for memory/session behavior; this must be configured and tested if integration proceeds. References: <https://firebase.google.com/docs/auth/web/auth-state-persistence> and <https://firebase.google.com/docs/auth/faq-and-troubleshooting>.

### F03 — The relationship table encodes one account per learner

Severity: **High architectural risk; fix before cloud continuity or school roles**
Evidence: source and master identity requirements.

The `links` store uses `learnerId` as its primary key (`packages/learner-data/src/repository.ts:35`), and `Link` contains one `accountId` and one role (`repository.ts:10`). This supports one manager or self relationship at a time. It cannot represent two guardians, guardian plus learner credential, household plus school relationship, educator assignments, or a managed-to-independent transition without overwriting the existing relationship.

This conflicts with the technical requirement that future relationship additions and revocation not rewrite history (`TECHNICAL_SPEC.md:11`) and the master plan for multiple guardians, school transitions and verified transfer. Learner identity itself is correctly independent and should be retained. Before the next identity expansion, migrate to a stable relationship identifier or a compound account/learner/role key with explicit status and history. Do not build full school tenancy now; only remove the one-link structural dead end and add migration fixtures.

### F04 — Idempotence operations grow without a bound

Severity: **Medium-high resource and longevity risk**
Evidence: source.

Every successful semantic commit adds an `operations` record (`repository.ts:169-177`). Records are removed only on learner replacement or deletion (`repository.ts:199,207`). They are not included in backups, compacted after an acknowledgement window, capped per session, or expired. Over lifelong use this store grows once per saved action even though its purpose is short-lived retry idempotence.

Define a bounded retention rule that preserves retries across ambiguous acknowledgements and multi-tab races. Reasonable options include retaining a bounded tail per session, removing records after a completed/abandoned session plus a safety window, or storing the most recent operation identities with the session. Verify crash-after-commit/before-ack retry before pruning. Do not weaken operation replay protection.

### F05 — First-use and browser-reopen behavior does not implement the specified chooser policy

Severity: **Medium product/UX and specification gap**
Evidence: observed, source and candidate documentation.

A fresh visitor goes directly to guest mode. The only persistence explanation on the home view is the compact header label “Guest - progress not saved”; the page does not explain the benefit of a learner profile or offer a visible setup path in its main content. After a tab/browser session ends, the tab-local learner hint is gone, so provisioned learners are not proactively offered unless the user discovers the header control. This is consistent with the refinement document's statement that new tabs remain guest, but not with `TECHNICAL_SPEC.md:14` and acceptance A07, which call for a default chooser and an explicit trusted single-profile preference.

Immediate guest play is a good product decision and should remain. Resolve the contradiction explicitly: either approve guest-first entry and revise the matrix, or add a lightweight first-use/returning-device choice that never blocks guest play. Explain the benefit in child/parent language (“save adventures on this device”), not in account or provisioning jargon. A full wizard is not required to fix discoverability.

### F06 — The chooser has three equivalent exit controls

Severity: **Medium UX clarity issue**
Evidence: observed screenshot and source.

The empty chooser presents the header ×, a `Cancel` button, and a footer `Return to learning` button, all of which dismiss the same modal. This increases visual noise and makes “Cancel” appear to cancel a change when no change exists. Retain one persistent close control plus, at most, one contextually named footer action. The guest card already provides the meaningful alternative.

### F07 — PIN change repeats expensive verification work

Severity: **Medium performance issue on target low-cost devices**
Evidence: source; device benchmark pending.

The UI first calls `unlock(id, oldPin)` and then calls `changeOwnPin(access, oldPin, newPin)` (`ProfilePanel.tsx:38`). `changeOwnPin` calls `unlock` with the old PIN again before deriving the new verifier (`repository.ts:135-140`). A successful change therefore performs three 600,000-iteration PBKDF2 derivations and writes two successful attempt updates. This is unnecessary latency and battery use. Refactor the contract so the current PIN is verified exactly once while preserving the stale-revision and grant checks. Benchmark set, unlock, change and reset on the intended low-end Chromebook/tablet before choosing the final work factor.

### F08 — Adult and learner surfaces share an origin and deployment hardening is undefined

Severity: **High production release blocker; acceptable only for the labeled synthetic POC**
Evidence: source and documented threat model.

The lazy Account Center and learner gameplay execute in one origin and can access the same IndexedDB. There is no production CSP or HTTP security-header evidence in this static preview. The code avoids raw HTML injection, external traffic, tokens in storage and telemetry, which materially reduces current risk, but any same-origin XSS would still expose local educational records. OWASP explicitly warns that browser storage is accessible to same-origin scripts and does not provide confidentiality.

Keep the current POC wording and synthetic-only restriction. Before real learner data, define deployment headers, dependency/script policy, adult-origin separation and the minimum trusted backend/authorization boundary. Do not imply that IndexedDB, local PINs or an adult route provide server authorization or encryption. Reference: <https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html>.

### F09 — Current-status documentation is internally inconsistent

Severity: **Medium process and handoff risk**
Evidence: repository documents.

`PROJECT_STATE.md` correctly calls r03 an unaccepted candidate. In contrast, `WORK_REQUEST.md:2` still says implementation is not authorized while line 28 instructs implementation; `ACCEPTANCE_MATRIX.md:2` says every runtime item is not run; and `ARCHITECTURE.md` ends at a WU04 “commit pending” description. Historical evidence is useful, but the reader lacks one authoritative current-status capsule.

After the candidate is corrected and rerun, reconcile status without rewriting history: add a current WU06 verification/acceptance report, update the matrix row-by-row, and bring `ARCHITECTURE.md` to the latest accepted baseline plus pending WU06 boundaries. This audit is evidence, not acceptance.

### F10 — The Account Center is viable now but will outgrow a modal

Severity: **Low-medium future UX risk**
Evidence: observed at 1280×720 and 390×844.

Desktop presentation is professional and coherent. At 390×844 it has no horizontal overflow and measured buttons meet the 44px target, but six navigation sections, long forms, sticky header/footer and native confirmations make the workspace dense and scroll-heavy. The modal is sufficient for the present synthetic POC. When educator tools, device lists, account recovery or cloud conflicts arrive, move Account Center to a dedicated adult workspace/page rather than nesting more modal states. Keep the chooser and PIN flow modal.

## Identity and persistence architecture

| Concern | Assessment |
|---|---|
| Account identity | Stable internal account ID mapped from provider namespace + subject; email is not used as a key. Good. |
| Provider identity | Provider-neutral contract shape, but implementation validates only two fixed synthetic identities. Live design pending. |
| Account ownership | Repository methods require a current `AdultAccess` and account-owned link. Good for the POC; not verified guardian authority. |
| Learner identity | Opaque random ID independent of alias, grade, PIN and account. Strong foundation. |
| Account–learner relationship | Explicit role exists, but schema is one relationship per learner. F03. |
| Device authorization | Epoch-checked singleton device/account scope; account switching invalidates prior grants. Coherent but intentionally one-account-at-a-time. |
| Local learner access | Ephemeral object capability backed by a private WeakMap grant and revalidated against device/link epochs. Strong application boundary. |
| Active learner | Separate React/app state and tab-local non-credential hint. Opening/closing management no longer deactivates a valid learner. |
| PIN protection | Salted PBKDF2 verifier, persisted cooldown, constant-time comparison and clear non-encryption wording. Low entropy/offline attack risk is honestly documented. |
| Management authorization | Synthetic 15-minute idle session plus one-use five-minute freshness. Correct shape; synthetic reauth is not real proof. |
| Educational records | Per-learner sessions/evidence/completions with atomic revisions, semantic validation, bounded backup and explicit restore rules. Strong POC design, with F04 longevity gap. |

Authentication state is not conflated with active learner state: management sign-out preserves explicitly provisioned local learner access, while management account switching invalidates the current device grant. That is the right product model. The remaining coupling is the singleton device account, which is acceptable for the current one-account POC but must not become the future household/school authorization model.

## State-transition matrix

| Initial state | Action | Required authorization | Expected result | Actual result/evidence | Persistence and security notes | Defect |
|---|---|---|---|---|---|---|
| First visit | Load `/` | None | Guest can start immediately | Observed/automated pass | No learner DB opened by game flow; no external request | F05 discoverability |
| Guest | Refresh/direct activity URL | None | Remain guest; ephemeral state may reset | Automated pass | No durable guest evidence | None |
| Provisioned unprotected learner, same tab | Refresh | Revalidated device/link grant | Restore active learner and activity | Automated pass | Session hint is not a credential | None |
| Provisioned protected learner | Refresh | Correct PIN | Show chooser/PIN, then restore | Automated pass | Gameplay hidden until unlock | None |
| Active learner | Open/close chooser | Existing learner grant | Learner remains active | Automated pass | `currentProfile` revalidation on close | None |
| Active learner | Open/close Account Center | Existing learner grant; auth only for management | Learning context preserved | Automated pass | Management state independent | F01 focus only |
| Active learner | Switch learner | Target grant/PIN; no pending failed save | Old state retained, target isolated | Automated pass | Revision fence and separate access object | None |
| Active learner | Cancel selection | None beyond existing grant | Return to same learner/activity | Automated pass | No authorization mutation | F06 redundant exits |
| Protected learner | Wrong PIN | Device/link valid | Deny, persist attempt/cooldown | Automated repository/browser pass | Five failures begin exponential delay | Low-end/AT manual pending |
| Protected learner | Change own PIN | Current PIN | Replace verifier, invalidate grant | Automated unit coverage | Epoch change forces unlock | F07 duplicate KDF |
| Managed profile | Adult resets PIN | Fresh same-account auth | Preserve ID and records | Automated foundation coverage | Verifier excluded from export | Live reauth pending |
| Active protected learner | Lock learner | Live grant | Hide game and require PIN | Automated pass | Tab hint stores ID + locked flag only | None |
| Any local learners | Lock device/revoke access | Fresh owner auth | Invalidate grants and hide affected profiles | Automated foundation/r03 pass | Epoch/device checks fail closed | Cross-tab pending-write stress pending |
| Account A learner active | Sign into account B | Account B auth | Invalidate A; B cannot see A | Automated r03 pass | Device account cleared; A game hidden | One-account UX limitation documented |
| Management authenticated | Idle expiry/sign out | None/sign-out action | Lock management, retain provisioned play | Unit/source evidence | Synthetic timer only | Live/manual pending |
| Registered activity | Meaningful action | Live learner grant | Atomic session/evidence/completion save | Automated unit + real IDB browser pass | CAS revision, unique indexes, retry operation | F04 retention |
| Registered activity | Save failure | Live grant | Show unsaved, retry or confirmed discard; block navigation | Unit/browser coverage for coordinator | No silent guest fallback | Quota/eviction manual pending |
| Saved activity | Continue/Start New | Live grant; expected session revision | Resume or abandon old and start new | Automated pass | Prior evidence retained | None |
| Existing learner | Restore backup | Fresh owner auth + confirmations | Validate, recovery-export, atomic replace | Unit/integration source coverage | Checksum is corruption detection only; no PIN restored | Full UI destructive-path manual pending |
| Existing learner | Delete | Fresh owner auth + confirmation | Remove all learner rows, retain others | Source/unit coverage | External backups unaffected | Full UI and pending-write manual pending |
| Two tabs | Revoke/switch account | Owner auth in one tab | Other tab revalidates and cannot write | Storage signal/focus checks exist | LocalStorage carries random signal only | Adversarial pending-write case still pending |
| Browser closed/reopened | Return | None initially | Policy should be explicit | New tab has no session hint and enters guest | Provisioned profiles remain in IDB | F05/spec contradiction |

## UX, educational and accessibility review

### First impression and learner experience

The home and mathematics hubs look like an educational game rather than an administrative site. Artwork, cards, direct activity actions and the age-band palette are coherent. Navigation uses plain language and all seven math activities remain distinct. The profile control is visually subordinate to learning, which appropriately avoids registration pressure.

The guest limitation is concise and consistently visible, but profile value is under-explained. A first-grade learner can reach Mathematics and Play Now without help. A parent is less likely to infer that “Manage account” is how to create durable local learning, activate the browser, enable a learner and optionally set a PIN. The current sequence is technically correct but administrative. A short guided setup should eventually combine those decisions without collapsing account, device, learner and PIN concepts in the data model.

### Profile menu and chooser

The anchored menu fit the trigger, did not clip, supported Escape and arrow navigation, and kept 44px targets. Lock Learner appears only for protected profiles, which is the correct contextual rule. The chooser's cards are fully selectable, status text distinguishes current/protected/ready, and no score or educational detail is disclosed. Long aliases are wrap-safe in CSS and validation is capped at 32 code points, although the input's `maxLength=64` creates avoidable validation surprise.

The chooser is more “profile selection” than “game character selection”; that is adequate for WU06 and should not trigger new artwork. Future profile customization can strengthen delight without putting progress or status on public display.

### PIN experience

Masked numeric inputs, automatic focus, form submission and clear incorrect/cooldown messages are sound. Recovery wording directs management rather than revealing a secret. The PIN is correctly described as local application protection, not encryption. Paste behavior was not explicitly blocked and should remain allowed. Narrator/VoiceOver/TalkBack announcement quality, cooldown announcement, switch-control behavior and physical touch entry remain pending.

### Modal and Account Center

Native `dialog` is the correct current choice: it supplies the top layer, inert background, Escape and accessible dialog exposure without a dependency. Initial title focus and return to the profile trigger worked. F01 must be resolved before accessibility acceptance. There was no overlay stacking in the exercised flows; the Start New confirmation is a separate, context-specific modal rendered only outside Account Center.

The Account Center has a good professional information architecture. Overview, learners, device, security, backups and health match the product concepts. It should remain adult-styled rather than adopting the learner game skin. Destructive actions are clearly separated and backups are labeled unencrypted. Native `window.confirm` is acceptable for this POC but the multi-confirm restore sequence should become one review summary with a final explicit action before release.

### Educational integrity

WU06 does not change mathematical rules. Evidence is emitted only from trusted checked transitions and records semantic observations, outcomes and assistance rather than raw interaction telemetry. Completion remains distinct from evidence and no XP, coins, diagnosis or mastery estimate is generated. This correctly preserves the constitution's academic/reward separation.

The implementation is not evidence of instructional efficacy. Educator review, transfer validity, first-grade language review, assistive-technology review and actual target-device review remain open. Saved evidence should not be surfaced as a grade or ability estimate without a separately validated interpretation model.

## Security and privacy review

Positive controls observed:

- No external request in the independent probe or WU06 browser flows; no analytics or telemetry SDK.
- No raw HTML injection, dynamic code execution, provider token, child email, DOB, legal name or school data.
- Adult access is generation-fenced; stale access checks account/device/link epochs.
- PIN salt and verifier are versioned; verifier, failures and auth/device data are excluded from backup.
- Backup parsing enforces byte, depth, node, record, shape, reference, uniqueness, checksum and activity-semantic validation before mutation.
- Restore replacement compares a freshly exported baseline to prevent silent concurrent overwrite.
- Diagnostics accept only fixed codes and quantized maxima; no URL, stack, alias, answer or identifier leaves the process.
- Account switching hides another account's learners and invalidates the active learner rather than relabeling work as guest.

Residual risks and gates:

- Local PINs do not protect against XSS, extensions, browser-profile access or offline database copying.
- Backups are unencrypted educational records and rely on user file handling.
- Provider/guardian authority, consent, revocation and cloud enforcement do not exist.
- CSP/security headers, production origin separation, incident response and retention policy are unverified.
- Quota failure, browser eviction, private mode, corruption, cross-tab write/revoke timing and backup/delete UI paths need adversarial/manual evidence.
- `npm audit` reporting zero vulnerabilities is useful but is not a security review or future vulnerability guarantee.

No real learner data should be used until these release gates are separately closed.

## Performance and resource efficiency

The unchanged budget gate passed. Measured production shell: 219,175 raw / 69,324 gzip bytes; JS: 208,558 raw / 66,029 gzip. WU05 accepted shell was 205,567 raw / 65,392 gzip, so WU06 adds 13,608 raw / 3,932 gzip to the eager shell. Transitive activity JavaScript is 19,127–22,458 gzip, versus 11,066–14,211 in WU05, reflecting session/evidence/repository integration. The Account Center remains lazy (`ProfilePanel` 7.31 gzip plus shared repository/backup chunks), and approved artwork is unchanged at 2,940,688 bytes. All configured limits passed.

The increase is reasonable for the capability delivered and there is no new runtime dependency. The main resource concerns are F04's unbounded operations records, F07's repeated PBKDF2 work, and the lack of controlled low-end cold/warm navigation, decode memory, IndexedDB growth and KDF measurements. The browser probe's one navigation sample (~270 ms in the test environment) is not a target-device performance result.

For the lifelong roadmap, the 10 MiB/50k-record backup ceiling needs an explicit archival/segmentation story before many subjects and years of evidence are added. It does not need to be solved in this POC, but export must fail with a recovery path rather than becoming unusable after the cap.

## Documentation and product-fit assessment

The repository is unusually disciplined about distinguishing synthetic, implemented, verified, accepted and release-ready states. The master identity document correctly separates chronological age, proficiency, account ownership, provider eligibility and management permission. Future cloud, AI, economy, media and educator features are documented as deferred rather than smuggled into WU06. That discipline should be preserved.

The architecture remains appropriately small: pure learning foundations do not import React/storage/auth, presentation is lazy, IndexedDB uses browser primitives, and no universal engine or global event bus was introduced. A new state-management library, Dexie, crypto package or modal framework is not justified by current evidence.

`ARCHITECTURE.md` and the WU06 status capsule now need reconciliation because an auditor cannot reliably derive current truth from their headings alone. The latest accepted product baseline remains WU05; WU06 is a verified candidate with unresolved acceptance and release gates.

## Verification evidence

### Official unchanged gate

Command: `npm run verify`

First run (restricted sandbox): TypeScript and 76 unit tests passed; tooling stopped with 5 failures because the pinned Chromium WebP decoder could not launch. This was an environment limitation, not an application result. The same unchanged command was rerun with browser permission.

Permitted rerun result:

- Environment: Windows workspace; Node v24.19.0; npm 11.21.3; Git 2.19.1.windows.1; Chromium 156.0.8078.4.
- TypeScript: pass.
- Vitest 5.1.2: 76/76, 10 files.
- Secure tooling: 128/128, no skip.
- Architecture: actual graph plus 28 fixtures pass.
- Vite 7.3.8: 127 modules, build pass.
- Resource budgets: pass; measurements above.
- Licenses: 143 locked external packages inventoried.
- Playwright/Chromium 156.0.8078.4: 66/66 in 2.6 minutes, desktop and emulated iPad projects.
- `npm audit --audit-level=high`: zero reported vulnerabilities.
- Counted executions: 76 unit + 128 tooling + 66 browser + 28 architecture fixtures = 298; actual graph, typecheck, build, budgets, license and audit are separate gates.
- `git diff --check`: no output.

### Independent fresh-context probe

Temporary command: `npx playwright test tests/e2e/audit-temp.spec.ts --project=desktop --workers=1` (temporary test removed afterward).

Observed:

- Fresh guest entry and account flows made zero external requests.
- No page/dialog horizontal overflow at 1280×720 or 390×844.
- All measured dialog buttons were at least 44×44 CSS px.
- Chooser initial focus was its heading; main content was inert.
- Desktop and mobile screenshots were captured.
- The probe intentionally failed its focus-containment assertion because focus reached `BODY` twice. This is F01, not an official-suite regression.

Evidence:

- `.exchange/audit/first-visit-desktop.png`
- `.exchange/audit/profile-menu-desktop.png`
- `.exchange/audit/chooser-empty-desktop.png`
- `.exchange/audit/account-signin-desktop.png`
- `.exchange/audit/account-center-desktop.png`
- `.exchange/audit/account-center-mobile.png`

## Required acceptance plan

1. Reproduce and correct F01; add forward/reverse focus-cycle coverage and perform Narrator plus at least one other target AT check.
2. Decide whether live provider integration remains in WU06. If yes, resolve eligibility/origin/handoff and execute A03; if no, explicitly rescope the work request and matrix.
3. Remove the one-relationship schema dead end with a narrow versioned migration design before any cloud/school identity work.
4. Add bounded operation-id retention with crash-before-ack and multi-tab replay tests.
5. Resolve guest-first versus default-chooser policy and remove redundant chooser exits.
6. Eliminate duplicate PIN verification and benchmark the KDF on representative low-cost hardware.
7. Exercise cross-tab revoke during a pending write, quota/IDB failure, blocked upgrade, backup replace, restore conflict and delete isolation in actual browser storage.
8. Rerun the full official gate in one green run; run `git diff --check`; record exact environment/counts/budgets.
9. Perform owner manual review at desktop, tablet, 320px, actual 200% zoom, keyboard, reduced motion and the target physical device. Keep educator and learner-facing release review separate.
10. Reconcile `PROJECT_STATE`, `ARCHITECTURE`, WU06 status/acceptance documents and known issues without converting pending release gates into passes.

## Final recommendation

Retain the current architecture and revision 3 interaction direction. Do not introduce a framework rewrite. Treat WU06 as a well-tested synthetic engineering candidate that has successfully resolved its original learner-continuity defects, but not as an accepted identity foundation or a production authentication/privacy system. A focused corrective revision addressing F01–F07 and an explicit provider-scope decision should be sufficient for engineering acceptance; production and instructional release remain later, separate gates.
