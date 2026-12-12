# LEARN-02 — implementation research assignments
These pointers combine previous research and candidate references. Not freshly audited, licensed, benchmarked or approved. At activation verify current URL/repo, commit/release and code/content rights. Inspect relevant source files rather than copying feature descriptions. Record actual findings using `docs/templates/BUILD_VERSUS_REUSE.md`.

| Reference | Investigate | Status |
|---|---|---|
| [https://github.com/oppia/oppia](https://github.com/oppia/oppia) | targeted feedback | Research candidate; not approved |
| [https://www.khanacademy.org/](https://www.khanacademy.org/) | mastery model | Research candidate; not approved |
| [https://ies.ed.gov/ncee/wwc/](https://ies.ed.gov/ncee/wwc/) | instructional practices | Research candidate; not approved |

First inspect Cruxable's current registry and native browser capabilities. Compare adoption, adaptation and independent implementation against license, offline operation, compressed bundle delta, runtime speed, accessibility, privacy and maintenance. No dependency installation or source copying just because listed. For commercial products, use feature inspiration only unless explicit reuse rights exist. Select the relevant reference subset for each slot; document rejected alternatives and open issues.

## Completed research and selected technology direction (December 2026)

The R04 coordinated design, Engineering Feasibility R01, Runtime Comparison R01, independent runtime benchmark and Go preflight inform the [technology and validation plan](../../work_units/CRX-POC-WU07/TECHNOLOGY_AND_VALIDATION.md). Prefer native Go standard library for the protected core, native indexed structures, TypeScript public local reports, and optional standard-library Python for the independent lab. Gonum, scientific Python and Firebase Admin Go are deferred until a concrete approved requirement, versioned license/security review and measured benefit. Rust remains a measured alternative; no second backend. Existing research candidates above are not dependencies. Keep the detailed private research outside public application exchange; recheck licenses and versions at adoption.
