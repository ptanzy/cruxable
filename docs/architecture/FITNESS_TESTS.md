# Architectural fitness checks (planned)
Begin with enforceable import rules and deterministic domain tests in foundation. Evaluate dependency-cruiser or simpler tooling; add as code grows. Track each check's real status in test baseline.

| ID | Rule | Verification | First relevant gate |
|---|---|---|---|
| FIT-01 | Pure domain imports no UI/HTTP/storage | import rule + unit tests | foundation/math |
| FIT-02 | Shared logic imports no product shell | package graph | foundation |
| FIT-03 | No circular/private cross-package imports | dependency analysis | foundation |
| FIT-04 | Activity never writes wallet/grade directly | boundary checks + integration | math/rewards |
| FIT-05 | Alternate valid configs work | schema and generation property tests | math |
| FIT-06 | Installed activities work offline | network disabled browser flow | POC |
| FIT-07 | Reward replay safe, atomic spend, profile isolation | integration/reload tests | progression |
| FIT-08 | Academic evidence independent of XP | integration tests | learning/progression |
| FIT-09 | Shell excludes optional heavy chunks | build manifest/budget check | foundation onward |
| FIT-10 | Saved schema updates preserve records | migration fixtures | persistence |
| FIT-11 | No mandatory external runtime requests | network intercept + dependency audit | POC |
| FIT-12 | Teacher data bounded/validated | malformed config tests | content |
| FIT-13 | Accessible interaction alternatives | keyboard/touch tests and manual review | first activity |
| FIT-14 | Selective context is honest and complete | exporter/manifest fixtures, scratch build | foundation |
| FIT-15 | Future connected tenant/profile isolation | authorization integration tests | before pilot |

Rules should be as narrow as needed and exceptions documented with rationale/expiry. Tests validate architecture, not replace human review or performance measurement.

## WU01 evidence (verified candidate)
FIT-01/02/03: actual graph and six fixtures pass; actual domain absent. FIT-09: real bundle budget passes, 63,468 gzip bytes. FIT-11: production shell network test passes on both Chromium projects; no offline-installed claim. FIT-14: actual ZIP, Git and manifest fixtures pass; full export scratch/hash check and fresh Windows npm restore/build/verify passed. FIT-13: shell keyboard/touch and manual functional checklist pass; actual activity accessibility remains future gate. All other future fitness checks retain original deferred gates.

## WU02 accepted foundation evidence
FIT-01/02/03/04: actual graph + 14 fixtures passed locally. FIT-05/12: official Vitest passed all 26 cases including 847 fixed-target combinations and 256 seeds × seven sets; bounded malformed input tests. FIT-09: actual production build/budget unchanged (63,468 gzip / 200,840 raw). FIT-11/13: both Chromium projects passed network, input, focus, contrast and enlarged layout checks; owner-reported Narrator/zoom manual smoke, not full AT certification. FIT-14: 191 hashes, actual exporter workspace closure, delivery manifest validation and 69/69 local infrastructure tests. Owner local application evidenced by candidate test execution and status; actual preview transcript not supplied. Other fitness gates remain deferred; no installed-offline, hardware or release conformance claim.

## R06 evidence provenance fitness gates

B3 acceptance requires separate scoped event/evaluation identities, independent learning and scoring chronology, correct first-response attribution, safe legacy ambiguity handling, evidence conservation, separate criterion-level uncertainty, explicit correction semantics and catalog independence. Exercise both legacy and explicit fictional inputs through one protected engine, with closed response guards and separately frozen expectations. Verify full native public/protected suites, actual pinned bridge, resource limits, cancellation, repeatability and independent adversarial review. Verify documentation reconciliation and private/public boundaries. These engineering checks do not qualify actual event provenance or learner release; B4 and inherited gates remain open.

## B3 R08 verification-only supplement

R07 remains historical and unaccepted: native reasoning checks and semantic documentation review passed in the tested scope, but two independent response-guard weaknesses blocked acceptance. Owner approved R08 verification hardening. The R06 provenance architecture and R07 shared reasoner remain unchanged. Independent verification must detect omitted unresolved criteria beside a valid hypothesis and unjustified limited results, while preserving legitimate coverage/resource bounds, appropriate closure, catalog independence and audit separation. The owner approved the full serial profile and documentation checker for B3 engineering. The native verification and owner disposition are recorded in [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md). No B4 authority/persistence, actual learner processing, migration, UI or release qualification is established.
