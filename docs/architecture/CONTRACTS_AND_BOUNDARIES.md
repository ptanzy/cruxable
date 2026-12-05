# Preliminary contract map
These are logical responsibilities, not final TypeScript APIs. Specify fields and invariants at first use; record public version and tests. No unsupported future schema variants need implementation today.

| Contract | Producer → consumer | Stable responsibilities |
|---|---|---|
| Activity definition/lifecycle | content + registry → shell/activity | stable activity/config/version IDs; start, action, suspend/resume, complete, reset; validation; lazy load; support independent activity types |
| Learning evidence | activity → learning intelligence | profile/attempt/skill/content identity, typed observations, assistance, outcome, version; distinguish observation from mastery inference |
| Completion event | activity → progression | unique event/attempt, profile, activity identity, eligible outcome; replay idempotence; no reward amount decided by activity |
| Content package | authoring → runtime | version, validation, assets/license/provenance, dependencies, compatibility; no executable teacher content |
| Persistence | domains → local adapter | scoped reads/writes, atomic operations, schema migration, explicit errors, recovery; future sync separate |
| Progression | eligible events → ledger/shop/UI | rules, XP, integer coin ledger, ownership, purchase atomicity, catalog version; private, no monetary interface |
| Skill graph | curriculum → evidence/adaptive | stable skill identity, prerequisite edges, versions, validation, provenance; no arbitrary hard grade lock |
| Assessment policy | assignment/exam → activity | assistance rules, timing/accommodations when appropriate, independent evidence; not reward or grade conflation |
| Identity/entitlement (later) | auth/admin → access adapter | authorized tenant/profile/role and access policies; no coupling to academic score or coins |

Rules: publish small public surface; no import from dependent app; no direct writes to another module’s storage; avoid circular imports and synchronous global event buses with hidden effects. Make event processing explicit/testable. Backward compatibility via versioned migrations or documented atomic upgrade. Review downstream consumers before modifying an established interface. Prefer types and tests to speculative abstraction. For local POC do not claim a profile alias is authenticated. Shared dependencies use focused exports and lazy load where possible.
