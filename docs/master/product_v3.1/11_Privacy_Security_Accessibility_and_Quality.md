# Privacy, security, accessibility and educational quality

## 1. Non-negotiable product safeguards

Children's progression is private and noncompetitive. No student can browse another student's character, village, inventory, achievements, levels, XP or coins. No public profiles, leaderboard, rank, trading/gifting, unrestricted messaging, ads, premium virtual currency, real-money coin purchases, cash-out or gambling-like rewards. Cooperative projects may occur as appropriate classroom activities, not shared progression. Do not label or score character, virtue, intelligence or mental health based on gameplay. Academic evidence is only accessible to authorized users. School payments never give a child virtual reward advantages.

## 2. Privacy and legal review gate

Use minimal data for educational purposes. Local POC can use aliases and avoid collecting real student names, emails or sensitive information. Before involving actual schools/students in connected deployment, obtain appropriate institutional permissions, clear notices, consent/authorization processes and professional review of COPPA, FERPA applicability, state student privacy and breach laws, contractual obligations and appropriate retention/deletion. Private religious schools' legal obligations may differ from public schools; do not assume blanket exemption. No claim of compliance, certification or legal advice. Review vendor agreements, data location, subprocessors and incident responsibilities. Verify requirements at the time of rollout.

Define data inventory, purpose, retention, access roles, lawful school/parent authorization and deletion/export process. Avoid collecting unrelated behavioral, advertising or profiling data. Do not upload raw mouse traces, unnecessary free-text disclosures, audio/video or identifiers by default. Teacher-created public materials must contain no student records. Aggregate reports should suppress or otherwise address small groups where reidentification is possible. Maintain separation between school records, private reward state, operational logs and billing. No production data in tests or development snapshots.

## 3. Security requirements

| Area | Required design |
|---|---|
| Identity | Established secure auth, school-managed accounts where appropriate; avoid student email requirement |
| Access control | Server-enforced role and tenant checks on each endpoint; parent authorization per child; limited diocesan access |
| Administration | Least privilege, MFA for privileged users, audit trail and scoped support access |
| Shared devices | Profile isolation, secure logout, no accidental prior-student visibility |
| Offline storage | Minimize cached PII; explicit persistence, logout, data loss and shared-device policy |
| Data transit/storage | TLS, appropriate encryption at rest, secure secrets management; threat-model local storage |
| Sync | Authenticated, idempotent, versioned messages; replay/conflict handling; no trust in client mastery or entitlements |
| Content | Schema allowlists, safe media, asset validation, resource limits, no arbitrary scripts or unsanitized HTML |
| Student code | Bounded isolated runtime, execution limits, no uncontrolled network/DOM/host capabilities |
| Dependencies | Pin versions, vulnerability and license scan, update policy |
| Recovery | Tested backups, restores, migrations, deletion propagation and incident response |

Threat model before pilot: cross-tenant access, ID enumeration, insecure direct object references, malicious curriculum uploads, unauthorized parental access, lost/shared devices, replayed reward/learning events, malicious code, insecure asset links, cache leakage and compromised staff accounts. A simple UI privacy toggle is insufficient. Coins have no real monetary value; avoid expensive anti-cheat systems, but ensure local consistency and do not confuse rewards with trusted academic evidence.

## 4. Accessibility and inclusive design

Target WCAG 2.2 AA where applicable and use CAST Universal Design for Learning as design guidance; validate actual activities rather than assert compliance. Large controls and minimal reading load for early ages, spoken instructions with textual equivalents, alt text and labeled controls, accessible keyboard and tap alternatives to drag/drop, touch support, visible focus, color-independent information, adequate contrast, adjustable text, reduced motion, audio controls, appropriate screen-reader behavior, simple layouts and accommodations for assessment. Provide alternative representations of mathematical ideas. No mandatory timers or audio-only instructions. Use accessible charts and plain-text summaries. Multilingual/localized content is a later capability; no assumed translations. Include diverse children and assistive technology users in usability evaluation.

## 5. Engineering quality gates

| Level | Example tests |
|---|---|
| Unit/domain | Math invariants, valid moves, generated solvability, constraint feedback, reward rules, exact balances |
| Schema/content | Stable IDs, valid refs, prerequisite cycles, allowed config, answer correctness, assets/checksums, accessibility metadata |
| Integration | Evidence vs. reward separation, local transactional updates, purchases, inventory, save/restore and migrations |
| Browser | Pointer/touch/keyboard parity, responsive layouts, offline reload, update, reset, shared profile isolation |
| Connected | Tenant boundary, authorization, retry/dedup, concurrent sync, conflict resolution, backup/restore, delete |
| Performance | Bundle/cache budgets, low-end hardware, memory, input response, offline and low bandwidth |
| Security | Threat-model tests, sandbox abuse, malicious input, dependency review and independent review before pilot |

Automated tests are necessary but do not establish educational efficacy. Use Vitest and Playwright candidates; test deterministic generation with many seeds and boundary values. Test accessibility both automatically and manually. Document supported devices and browsers.

## 6. Educational validation and healthy engagement

Educator review for scope, accuracy, instructional strategy, age, biases, language, faith-specific alignment and assessment validity. Test children with appropriate consent and supervision. Compare guided performance to independent transfer and delayed review; observe misconceptions, usability, learning enjoyment and natural stopping. Do not draw causal conclusions from simple correlations. Brain Gymnasium practices game-specific cognitive skills; broad transfer/IQ improvements cannot be presumed. Test prep score calibration requires actual evidence; no guarantees. Teacher-scored qualitative projects use rubrics with review, not AI personality judgments.

Assess reward design for autonomy, meaningful feedback, equitable rewards for different abilities, frustration, grinding, screen-time pressure and comparisons. No loss for absence or mistakes; no artificial scarcity or premium advantage. Disable or simplify gamification if it harms learning. Academic content remains available independent of personal reward systems.

## 7. Content and IP quality

Original or properly licensed media, curricula and question banks; record source, license, rights and reviewer. Public GitHub source may have restrictive terms; check code, fonts, art, audio, trademarks and data separately. Do not publish AI-generated educational content without qualified review. Distinguish official curriculum from teacher-created material and unreviewed drafts. Moderation and takedown process before public sharing. Document release/change history and preserve prior evidence against the correct content version. No current legal, security, accessibility or efficacy audit has been performed for Cruxable.
