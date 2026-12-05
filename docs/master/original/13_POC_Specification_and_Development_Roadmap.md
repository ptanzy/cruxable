# First-grade mathematics POC and development roadmap

## 1. POC objective

Deliver a usable local Cruxable Elementary prototype demonstrating meaningful mathematics gameplay, reusable content definitions, separate learning evidence and private lightweight progression. The original goal is testing with a first-grade learner; a school pilot is a later milestone, not part of initial connected infrastructure. Do not build the complete Pre-K–12 platform before proving the first experience.

## 2. Scope baseline

| Feature | POC priority | Notes |
|---|---|---|
| Elementary app shell and activity selection | Essential | First grade, accessible and child-friendly |
| Number Builder | Essential first vertical slice | Tens/fives/ones, collection, running total, addition/subtraction as reviewed |
| Number Factory, Make Ten, Number Jump, Balance It, Number Explorer | Proposed essential to complete math POC | Six distinct teaching methods; shared primitives |
| Versioned configs and deterministic generation | Essential | Validate ranges, answers, assets and skills |
| Hints, instructions, feedback, accessibility | Essential | Optional narration; keyboard/tap alternatives |
| Local profile, progress and evidence | Essential | Alias, IndexedDB, distinct mastery and reward models |
| Basic skill graph and parent summary | Essential proposed | Simple explainable logic, no unsupported diagnosis |
| Offline application/content after install | Essential | Test reload, updates and cache behavior |
| XP, earned coins, achievements, small shop/inventory | Proposed essential progression slice | Small catalog, local transaction integrity, no real purchases |
| Layered 2D avatar | Proposed essential progression slice | Minimal art set, private and non-hierarchical |
| Savings goal and personal room | Optional | Implement only if inexpensive and useful |
| Developer-facing game config / validation | Proposed essential | Foundation for Teacher Builder; simple files/CLI/form |
| Full visual teacher authoring, sharing, school accounts | Deferred | School pilot or later |
| Large Brain Gymnasium library, worlds, companions, stories | Deferred | Later incremental expansion; no 3D or multiplayer |
| Cloud sync, billing, entitlements, diocesan admin | Deferred | Connected school deployment only |
| Other curriculum, high school, standardized exams | Deferred | Separate milestones |

The progression slice is a new addition to the previously math-only POC, following the user's reward requirements. To protect schedule, complete the math vertical slice first and add only the smallest meaningful avatar/shop experience. If content creation or art becomes a blocker, use original simple placeholder SVG layers and clearly distinguish them from production art. Exact game rules, number ranges and reward values need educator/playtest input.

## 3. Proposed implementation work units

These work units are recommendations, not completed tasks or estimates of delivery time.

| WU | Deliverable | Acceptance gate |
|---|---|---|
| 01 — Project skeleton | React/TS/Vite app, selected workspace setup, scripts, design tokens, docs | Build/typecheck/test run; no unnecessary future packages |
| 02 — Math domain and schemas | Pure quantity/group logic, activity registry, seeded generators, skill IDs, validated config | Quantity conservation, valid generated problems and config errors tested |
| 03 — Number Builder vertical slice | Accessible manipulation, collection, totals, regrouping, instruction/feedback | Representative problems correct; pointer, touch and keyboard equivalents |
| 04 — Five additional games | Factory, Make Ten, Jump, Balance, Explorer | Distinct activities; domain tests; valid inputs, feedback and reset |
| 05 — Learning evidence and local storage | Profiles, evidence, small skill graph, parent summary | Independent vs guided evidence; reload, reset and isolation verified |
| 06 — Personal Adventures | Local reward rules, ledger, XP/coins, achievements, small catalog and avatar | Idempotent rewards, atomic spend, insufficient funds, persistent inventory; no real payments |
| 07 — Content authoring foundation | Config validator/preview and simple example custom activity | New configuration runs without editing engine; invalid content rejected |
| 08 — Offline and device QA | Service worker, pack cache, update/restore behavior, performance/accessibility | Download then disconnect; full representative flow; test on target low-end devices |
| 09 — Educational acceptance and pilot handoff | Reviewed content, observation protocol, documentation, known gaps | Educator review, supervised learner feedback, regression gates; no unsupported efficacy claims |

Suggested dependency order: WU01 → WU02 → WU03 → WU04/WU05 → WU06/WU07 → WU08 → WU09. Cross-cutting tests and accessibility start in WU01, not only at the end. Refine into small implementation requests with exact files, tests and review gates once code exists.

## 4. Acceptance criteria

**Math and learning:** representative activities cover quantity recognition, groups of five/ten, composing numbers, base-ten exchange, addition/subtraction strategies, number-line reasoning, equality and comparison. Domain calculations remain correct for all allowed moves. Hints, independent checks and evidence mapping are distinct. Educator validates scope and feedback. Child can demonstrate concepts in another representation, not just complete a memorized interface flow.

**Progression:** completion of appropriate activity awards configured XP and coins exactly once. Repeated processing of same event does not duplicate reward. Purchase deducts known price, creates ownership atomically and rejects insufficient funds. Equipped items must be owned/available; no public comparison, transfers, paid coin flows or real-money purchase. Reward policy does not alter mastery. No loss due to inactivity or errors. Use lightweight assets and no background game loop.

**Storage/offline:** local profiles and data survive reload; profile switching cannot reveal another child's state accidentally; installed content works without network; incomplete or corrupted packages fail safely; update behavior preserves appropriate records; clear local data only with confirmation; disclose limitations of browser storage. No student email or cloud backend required in POC.

**Accessibility/performance:** touch, pointer and keyboard alternatives; visible focus, readable labels, contrast and non-color-only cues; optional reduced motion/audio; test on intended school hardware. Measure actual bundle and content sizes against document 10 targets. No requests necessary for installed learning or progression. Document limitations rather than claim universal compatibility.

**Quality:** typecheck, unit/domain, integration, browser and production build gates; deterministic seed tests; review licenses and all included content; no real student data in automated tests; report defects and out-of-scope features explicitly. No code has been implemented as part of this documentation pack.

## 5. Mature product roadmap

| Stage | Deliverable and validation |
|---|---|
| 1 — First-grade math POC | Six candidate games, local evidence, smallest private progression, accessible offline runtime |
| 2 — Reusability validation | Add a small recreational puzzle (e.g. Master Code or Memory Island), a branching interpersonal story and Robot Rescue; validate shared schemas and engines |
| 3 — First-grade product | Complete reviewed grade-1 math; add initial literacy/science/social studies and enrichment; basic no-code Teacher Builder |
| 4 — Catholic school pilot | Security/privacy review, identity/tenancy, roster, assignments, teacher reports, sync, onboarding, support, pilot licensing and evaluation |
| 5 — Elementary commercial product | Expand Pre-K–2 then 3–5, more Brain Gymnasium games, Discovery Workshop, teacher/school libraries; launch first separately licensable app when coverage is sufficient |
| 6 — Middle product | Grades 6–8, sophisticated simulations, coding/finance/interpersonal curricula, mature presentation, HSPT and PSAT 8/9 as appropriate |
| 7 — High product | Grades 9–12, advanced subjects, career/life skills, portfolios and test preparation (SAT/ACT/PSAT; AP later where justified) |
| 8 — Institutional scale | Diocesan licenses, authorized aggregate reporting, interoperability, reviewed sharing, access program and sustained support |

Advance only after the prior milestone demonstrates value, maintainability and affordability. Reorder subject or exam packages based on actual demand and reviewed content capacity; do not presume timeline or national adoption. Build small working slices, not a large collection of abstract engines.

## 6. High-priority risks and controls

| Risk | Control |
|---|---|
| Scope and overengineering | Strict POC boundary; extract reusable components only after working use cases |
| Content production | Template authoring, procedural validation, educator review and appropriate licenses |
| Weak educational efficacy | Independent transfer and retention tests, learner/teacher pilots |
| Reward pressure or social comparison | Private state, parallel customization, earned-only coins, no manipulative mechanics |
| Device and offline limitations | Low-end tests, asset budgets, recovery and explicit sync policy |
| Privacy/security | Threat model, minimization and legal/security gates before connected school use |
| Intellectual property and naming | Formal trademark, content and dependency clearance |
| Business sustainability | Measure total cost to serve and willingness to pay, avoid unvalidated pricing commitments |
| Unstaffed public sharing | Private/school-first authoring; moderation and rights review before public launch |

## 7. Recommended immediate next action

Review the decision register, specify the initial Number Builder interaction precisely, obtain grade-appropriate math review, and define testable WU01–03 requirements. Then implement a small end-to-end vertical slice before committing to the full roadmap. Prototype progression with data-driven simple assets; build only the minimum local economy required to demonstrate motivation without expense or pressure.
