# CRX-POC-WU06 — engineering POC acceptance report (R06)

Owner-directed closeout, 2026-12-10. Approved planning HEAD: `827e7f070b128b4541191323c731ffc1338d3315`. WU05 origin: `af4d13ac619d86fd2eb31ee4ebb1b7cfce9c6008`. Acceptance commit is pending creation; verify actual Git history after committing.

## Scope and decision

Owner accepts the applicable WU06 engineering POC slices: local learner identity, device grants, PIN and recovery, persistence and educational evidence for seven activities, backups, bounded diagnostics, unified Account Center and development Google authentication. No WU07 implementation authorization. No public release, guardianship, WCAG, efficacy or production-provider eligibility claim.

## Integrated verification

Prior local full run: 80 unit, 152 tooling, 30 architecture fixtures and 97/98 Chromium browser executions; audit not reached. Failure was a Playwright strict name collision (Choose gate 1 / Choose gate 17). Owner corrected both Number Explorer locators to exact accessible-name matching and reports successful subsequent verification; supplied audit tail shows zero vulnerabilities. Final 80 + 152 + 30 + 98 = 360 counted tests/fixtures, subject to owner confirmation below. Typecheck, actual graph, build, budgets, auth closure, licensing and audit are distinct gates. Prior measured initial shell 71,087 gzip bytes, initial Firebase 0 bytes, additional Firebase 29,714 gzip bytes, artwork 2,940,688 bytes. 150 locked external packages. Full post-fix log was not supplied to the closeout author.

## Owner evidence

The manual tracker already recorded 39 verified checks, one partial and seven pending. Owner subsequently confirmed that refresh ends adult authentication and retains authorized learner access (B11). The following additional evidence is owner-attested, not independently observed by the script.

### fullVerify — Final npm run verify exited 0 after selector fix; 80 unit, 152 tooling, 30 fixtures, 98 browser; audit zero

Owner reported successful verification after correcting both Choose gate locators; supplied final audit output reports zero vulnerabilities. Owner confirms the final verification is satisfactory. Complete post-fix output was not supplied; the exact final counts are owner-attested, not independently checked.

### liveOrigin — Authorized adult development account, browser and localhost configuration scope; first popup cancellation; no provider traffic in ordinary Guest/learner play

Owner confirms the listed live Google development-origin checks are satisfactory in the overall acceptance confirmation on 2026-12-10. No additional individual observations or account identifiers were supplied.

### B07 — Guided setup fresh same-account Google confirmation, protected learner and saved progress recovered

Owner confirms guided setup and fresh Google confirmation are satisfactory in the overall acceptance confirmation. No separate walkthrough log supplied.

### B08 — Live sensitive-action cancellation leaves records/grants unchanged; wrong-account reauth revokes authority; successful same-account PIN/backup confirmation

Owner confirms sensitive-action reauthentication and cancellation checks are satisfactory in the overall acceptance confirmation. No separate walkthrough log supplied.

### B09 — Explicit live sign-out revokes management

Owner confirms explicit Google sign-out is satisfactory in the overall acceptance confirmation.

### B10 — Two authorized adult test accounts; ownership/isolation and stable identity on return

Owner confirms Google account switching and isolation checks are satisfactory in the overall acceptance confirmation. No account identifiers or separate walkthrough log supplied.

### B12 — Actual live idle lock; learner access remains separately authorized

Owner confirms live idle-lock behavior is satisfactory in the overall acceptance confirmation.

### E07 — Representative physical tablet/pen and low-resource hardware, input feedback and save duration p50/p95 with sample count; R5-03 suitability

Owner confirms physical-device responsiveness is satisfactory in the overall acceptance confirmation. Device model, sample count and measured p50/p95 timings were not supplied; no numeric performance result or independent device certification is asserted.

### engineeringReview — Review remaining mandatory matrix rows and applicable source/test/owner evidence, including gameplay, storage failure, diagnostics, delivery integrity and no unresolved failures; identify evidence references

Owner confirms WU06 engineering acceptance is satisfactory and requests completion of the owner evidence. Existing implementation, verification and audit-resolution reports and the manual acceptance tracker remain the supporting record. No new independent source review is claimed.

### releaseDeferral — Explicit owner decision to retain spoken AT, comprehensive release-device/educator/offline/production checks as open, not passed; no known defect waived

Owner approves engineering closeout under the previously described scope. Partial spoken assistive-technology verification and outstanding comprehensive release-device, educator, installed-offline and production eligibility checks remain open; no release certification is asserted.

## Remaining release gates

Spoken screen reader E05 remains partial unless additional evidence is separately documented; full rendered accessibility, representative release hardware, educator review, installed offline restart/update (WU11), institutional authorization and production provider/privacy eligibility remain separate. Original requirements and historical reports are preserved.

Next: WU07 planning/feasibility after a clean acceptance commit.
