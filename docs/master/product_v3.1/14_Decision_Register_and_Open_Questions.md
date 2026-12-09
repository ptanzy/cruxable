# Decision register and open questions

This register distinguishes explicit user direction from proposals and unresolved choices. It supersedes earlier contradictory brainstorming. The date/version is a compilation baseline, not a record of formal approvals for every recommendation.

## 1. User-directed decisions and current direction

| ID | Decision / direction | Status | Relevant document |
|---|---|---|---|
| D01 | First POC is first-grade mathematics, originating with groups of tens/fives/ones dragged into a running-total collection | Direction | 05, 13 |
| D02 | Distinct games teach distinct mathematical methods rather than one game's modes | Direction | 05 |
| D03 | Three separate student products: Pre-K–5, 6–8, 9–12 | Explicit direction | 01 |
| D04 | Include grade-specific critical thinking, CS, financial literacy and interpersonal skills alongside core academics | Direction | 04 |
| D05 | Brain Gymnasium is separate recreational thinking games, not compulsory academic curriculum | Explicit direction | 06 |
| D06 | Include test preparation (PSAT/SAT and possible additional exam tracks) | Direction | 04 |
| D07 | Start with mission-driven for-profit Option C; preserve future nonprofit or hybrid flexibility | Direction; exact legal formation open | 03 |
| D08 | Make Catholic school access inexpensive, expand to other schools at reasonable price | Direction | 03 |
| D09 | Teacher Builder lets teachers create their own sections and custom interactive content | Explicit direction | 08 |
| D10 | Working brand: Cruxable: Character First Education | Selected working name, clearance pending | 02 |
| D11 | Fun personal progression, XP, achievements and character development | Direction | 07 |
| D12 | Private characters and villages; children cannot browse others' progress; avoid constant social comparison | Explicit requirement | 07, 11 |
| D13 | Earn coins through completion; buy virtual items in shop; coins never purchasable with real money | Explicit requirement | 07 |
| D14 | Easy to implement, maintain and serve; cheap client/server execution | Explicit requirement | 09, 10 |
| D15 | Document product and business areas separately in a ZIP | Delivered documentation task | 00 |

## 2. Proposed engineering and product baselines

| ID | Recommendation | Status |
|---|---|---|
| P01 | Shared modular TypeScript/React/Vite codebase and separate shells/packs | Proposed, confirm during implementation |
| P02 | Offline-first PWA, static CDN, minimal serverless control plane, IndexedDB | Strongly aligned with cost direction; validate |
| P03 | Six games: Builder, Factory, Make Ten, Jump, Balance It, Explorer | Proposed POC scope |
| P04 | Four student learning environments + cross-cutting Personal Adventures | Proposed product organization |
| P05 | Separate academic evidence, XP, coin ledger, achievements and inventory | Proposed baseline; protects privacy and educational meaning |
| P06 | 2D layered avatars and static slot-based diorama, companions as collectibles | Proposed low-cost implementation |
| P07 | No ads, loot boxes, premium cosmetics, trading, public leaderboard or manipulative streaks | Proposed safety/product rules consistent with explicit direction |
| P08 | Basic local reward slice included after math vertical slice; room optional | Proposed scope change; confirm before WU06 |
| P09 | Teacher Builder and internal Curriculum Studio share schemas and runtime | Proposed baseline |
| P10 | Human review of official curriculum and privacy/security review before school deployment | Proposed release gates |
| P11 | Optional Catholic-specific packs alongside general academic content | Proposed approach; confirm scope and review |
| P12 | Free pilot, discounted Catholic licenses and charitable access options | Proposed implementation of business direction; no prices approved |
| P13 | Grade-specific content with skill-level adaptive remediation; no rigid grade gating | Proposed learning model |
| P14 | Candidate technologies/vendors and budgets in architecture/cost docs | Not selected or measured |

## 3. Open questions by area

| Area | Question / action required | Decision timing |
|---|---|---|
| Brand | Professional name/tagline clearance, domains, company name and final visual identity | Before public branding |
| Business | Entity form, ownership agreements, tax and legal structure, school pricing, free tier, support levels | Before commercial operations |
| Business | Pilot school willingness, buying authority, purchasing process and cost-to-serve | Before school pilot/launch |
| Business | Charity partnerships or nonprofit conversion; IP and related-party governance | Only if actual demand/funding justifies |
| Curriculum | Exact grade-1 scope and Georgia/other standards, number ranges, math strategies, reviewer | Before POC content freeze |
| Curriculum | Full subject and grade mapping, religious content and review authority, high-school course sequence | Per content milestone |
| Evidence | Mastery criteria, hints, retention intervals, uncertainty, misconception thresholds, teacher override | POC and pilot validation |
| Test prep | Current exam specs, authorized content, scoring validity and accommodations | Before exam development |
| UX | Age themes, reading/audio choices, avatar/scene style, progression opt-out, natural stopping | Prototype/playtesting |
| Economy | XP thresholds, coin amounts, prices, reward caps, replay eligibility, mission bonus policy | Before progression release |
| Economy | Catalog versioning, purchase confirmation, offline multi-device conflict rules | Before connected rewards |
| Teacher Builder | Minimum templates, custom section hierarchy, permissions, review and sharing rights | Config prototype; school pilot |
| Architecture | Package/schema interfaces, storage choice, dependency licensing, offline update and cache policies | WU01–08 |
| Infrastructure | Hosting choice, current pricing, real payload/storage estimates, sync frequency, entitlement grace | Before connected pilot |
| Privacy | Applicable laws, data inventory, access/retention, guardian/school authority, security threat model | Before real school data |
| Accessibility | Supported devices and assistive technologies, measured compliance, accommodations | From POC onward |
| QA | Educational evaluation method, device benchmarks, acceptance thresholds, regression matrix | Per milestone |

## 4. Superseded or intentionally deferred concepts

- LearnFun, WordLight, LogoLumia, LogosLumia, Crucible and Cruxible remain historical names, not alternative active product brands.
- Earlier Pre-K–8-only scope was expanded to three products through grade 12; still begin with grade 1.
- Earlier superhero rank progression with visibly superior gold armor is replaced by private, branching personalization. No public prestige or classroom comparison.
- Earlier shared classroom village is removed from personal progression; cooperative instructional activities remain appropriate.
- Rich RPG mechanics, real-time city simulation, 3D world and live companion AI are not planned for Personal Adventures. Static diorama and local lightweight rendering replace them. Advanced bounded science/strategy simulations remain possible as distinct future activities.
- A donation-only or hybrid nonprofit is not the starting structure; future transitions remain possible subject to legal review.
- Full authoring studio, cloud accounts, institutional services, advanced integrations and nationwide content are deferred beyond the first local POC.
- Numerical pricing, XP/coin values, catalog costs, school counts, sizes and scaling examples are illustrative, not contractual or measured.

## 5. Change-control recommendation

Keep this pack in the repository under `docs/`. When a decision changes, record date, rationale, alternatives, impact on documents, owner and acceptance criteria. Distinguish new user directions from assistant recommendations and actual verified implementation. Update the README and affected documents; do not silently treat old conceptual demos as production requirements. Maintain a separate test report and implementation log once development begins. No code, business entity, trademark registration, verified cost estimate, curriculum certification or school agreement has resulted from this documentation exercise.

## Current WU06 addenda (2026-12-09)
Original v3.1 is historical baseline. Later owner-approved directions and scope limits recorded in [WU06 work request](../../work_units/CRX-POC-WU06/WORK_REQUEST.md) and [reconciliation](../../work_units/CRX-POC-WU06/RECONCILIATION.md). See [identity/access](../FUTURE_LEARNER_IDENTITY_AND_ACCESS.md), [Arcade/economy](../FUTURE_ARCADE_AND_ECONOMY.md), [media/distribution](../FUTURE_MEDIA_AND_DISTRIBUTION.md), [business/licensing](../FUTURE_BUSINESS_AND_LICENSING.md), [resource efficiency](../RESOURCE_EFFICIENCY_STRATEGY.md). These distinguish approved directions, illustrative estimates and open feasibility. Future items are not authorization.

| Later decision | Status |
|---|---|
| Guest/self-managed/managed learner, stable ID, local profiles, optional PIN and recovery, limited adult Firebase auth, bounded local diagnostics | Owner-approved WU06 planning scope, implementation pending |
| Seven-game accepted POC replaces original six-game proposal | WU05 engineering accepted, release review open |
| No in-app ads; sponsor thanks only, future external media | Owner direction, implementation deferred |
| Teen account transition, Cruxable Lifelong, media network and Arcade/Gold | Future direction/candidate features; permissions, licensing, economics open |
| 30 MB Elementary catalogue and infrastructure costs | Provisional planning targets, no current gate increase or validated pricing |
