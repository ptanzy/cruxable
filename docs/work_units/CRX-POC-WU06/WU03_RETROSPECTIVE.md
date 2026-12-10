# Cruxable — WU03 discussion documentation reconciliation

Date: 2026-12-09 (owner local date). Status: preliminary retrospective audit; no implementation authorization or repository change.

## Evidence and limitations

Compared retrievable portions of the project conversation titled `WU03 - Number Builder Prototype` against the repository documentation in `CRX-POC-WU06-focused(2).zip` and the separately prepared `CRUXABLE_DESIGN_DISCUSSION_ADDENDUM_2026-12-09.md`. The focused archive is a historical source snapshot, not the owner's live working tree. The full chronological conversation transcript was not retrievable. The findings therefore do not certify exhaustive coverage. Do not infer owner approval of new features from this audit.

## A. Candidate additions and promotion of existing decisions

| ID | Finding | Status | Proposed documentation destination |
|---|---|---|---|
| V01 | Middle School should evoke the energy and polish of a Fortnite-like interface, with wholly original brand, art, layouts and interactions; no implication of shooter gameplay or multiplayer. | Retrieved owner direction; WU03 R04 records Level 3 but not this specific design reference. | CORE-01 module plan and future product visual direction |
| V02 | High School should evoke a modern Xbox/PlayStation-style console interface: more mature and sophisticated than Elementary. Level 4 is exploratory, not a commitment to real-time 3D or high hardware requirements. | Retrieved owner direction; WU03 R04 records potential Level 4 but not console aesthetic. | CORE-01 and future product visual direction |
| V03 | Consolidate the age-band visual ladder: PK/K Level 1–2, Elementary Level 2 animated 2.5D, Middle School Level 3, High School potential Level 4; unified professional adult theme. Preserve shared domain logic, semantic tokens, accessible controls, low-end device support and separate product skins. | Already documented in WU03 WORK_REQUEST R04; promote to durable cross-product documentation rather than depend on historical WU03 scope. | CORE-01, master brand guidance, module context selectors |
| V04 | Preserve direct interaction first (drag/touch/click), unobtrusive alternate controls for accessibility and failed dragging, feedback based on actual mathematical outcome, and consistent action placement. | Already documented/implemented within WU03–05; promote as reusable design principle, not a mandate for drag in every game. | CORE-01 and ACAD-01 reusable UI guidance |
| V05 | Preserve brand voice by age band and a clear separation between guide characters, future modular avatars, and platform mascot. Keep guide identity consistent during a session; later preference configuration. | WU03 BRAND_VOICE, ART_DIRECTION_ADDENDUM and WORK_REQUEST cover existing guides and copy; Crux lion/Ask Crux concept appears in the new separate discussion addendum, not established in the baseline repository. | Master brand guidance / CORE-01; cross-reference Cruxable Intelligence addendum |

Proposed documentation-only additions V01–02 should retain the specific aesthetic inspiration without copying any title, asset or interaction. V03–05 are promotion/reconciliation work, not previously missing gameplay requirements. No brand or artwork production is authorized.

## B. Confirmed existing records — do not duplicate as missing ideas

- `docs/work_units/CRX-POC-WU03/WORK_REQUEST.md` R02–R08: 1/5/10 quantities, hundreds deferred, five challenges (1–20 configurable), explicit check, optional alternative, no timer, product visual levels, guide/copy direction, quality and resource requirements. R09 and `docs/governance/STATIC_WEBP_EXCHANGE.md` record secure artwork exchange.
- `docs/work_units/CRX-POC-WU03/BRAND_VOICE.md`: Let's Go!, Keep On Cooking!, Skill Maxxing!, Let's Get Into It!, clear instructional language and no pressure to continue. `ART_DIRECTION_ADDENDUM.md`: selected natural-color guides, stable random single guide, paired hub/completion presentation, no cropping/stretching, provisional branding. `OWNER_APPROVAL.md` and `ACCEPTANCE_REPORT.md` distinguish planning and engineering acceptance.
- `docs/work_units/CRX-POC-WU01/VISUAL_DIRECTION_BACKLOG.md`: original sandbox-inspired Elementary (Roblox/Minecraft feeling); no imitation; original identity and accessibility/resource constraints.
- `docs/work_units/CRX-POC-WU04/GAMEPLAY_AND_VISUAL_SPEC.md` and `TECHNICAL_SPEC.md`: distinct Factory 1–10 groups, canonical representations/colors, Make Ten ten-frame, Number Builder remains 1/5/10.
- `docs/work_units/CRX-POC-WU05/REVISION_03.md` and `ACCEPTANCE_REPORT.md`: seven-activity corrections and engineering POC acceptance. `docs/state/KNOWN_ISSUES.md` retains cross-game animation/effects, guide feedback, typography, interaction and sound polish plus physical-device, AT, performance and educator-release gates. These are not a claim of learner-facing release readiness.
- `docs/master/FUTURE_ARCADE_AND_ECONOMY.md`: simple inherently educational arcade games first, later simulations; XP, Learning Coins, Gold proposal, private My World customization, safeguards and deferred status.
- `docs/master/FUTURE_MEDIA_AND_DISTRIBUTION.md`: music, original educational videos, podcast, curated media, optional faith catalogue, external distribution and low-cost storage candidates, rights and privacy gates.
- `docs/master/FUTURE_BUSINESS_AND_LICENSING.md`: mission-driven affordability, Catholic-school preferential access, illustrative pricing, sponsor acknowledgments without conventional in-app ads, external revenue opportunities, legal and provider checks.
- `CRUXABLE_DESIGN_DISCUSSION_ADDENDUM_2026-12-09.md` (separate, not merged): WU06 session/navigation refinements, learner card controls, local-first cloud continuity, optional AI, personalized assignments, mascot concept and documentation reconciliation map.

## C. Completion gate for retrospective reconciliation

Obtain the full named conversation (export or pasted transcript) and latest repository documentation snapshot; identify each distinct user proposal or decision, cite the exact message/date, map it to existing document/section and classify as documented, partial, missing, superseded, deferred, or unresolved. Separate owner decisions from assistant proposals and current implementation scope from future research. Preserve accepted work-unit records; update living master/module documents and applicable context manifests with owner-approved changes through the established ZIP preview/apply process. No repository edits, Git commits or work-unit acceptance are performed by this preliminary report.
