# Cruxable — Character First Education
# Educational Expansion Master Specification

**Document ID:** CRX-EXP-MASTER-R01
**Date:** 2026-12-15
**Status:** Consolidated planning candidate — owner review required; no implementation authorization
**Scope:** Grade 1 Mathematics Learn / Explore / Play; two age-independent Brain Gymnasium construction games
**Source baseline:** public research export `1871bb1e9d3b61a003c0496021ebdeac31cd024d` (WU07B B3 R08 engineering closeout)

## 1. Purpose and decision authority

This document consolidates the completed initial educational expansion research into a repository-ready planning baseline. It defines the intended experiences, educational coverage, technical direction, reference investigations, prospective Intelligence compatibility, economy boundaries, work packages and acceptance gates. It is not a replacement for the canonical roadmap, an approved work request, a release qualification, or a claim that the proposed activities have been implemented.

Interpret requirements using these statuses:

- **Established direction:** explicit owner decisions in the research discussion or applicable accepted repository requirements. Preserve unless separately amended.
- **Proposed:** recommended catalog, names, mechanics, resource limits, work-package placement and technical implementation choices. Review and approve before implementation.
- **Open:** decisions or empirical evidence still required. Do not infer approval from completion of the research discussion.

### 1.1 Established direction

| ID | Requirement |
|---|---|
| DIR-01 | Expand Grade 1 mathematics only in this academic development set; retain future PK–12 scope without implementing other grade curricula now. |
| DIR-02 | Learn is guided interactive instruction; Explore is open-ended discovery with meaningful objectives; Play comprises distinct academic games. |
| DIR-03 | Favor concrete examples and manipulation before representations and formal definitions. Use brief, familiar, developmentally appropriate language; distinguish reading demands from mathematical demands. |
| DIR-04 | Favor original games with distinct primary mechanics; multiple games can address the same concept. Prefer reusable mathematical tools over cloned gameplay. |
| DIR-05 | Study legitimately accessible external behavior and independently implement it. Reuse code only after explicit license, dependency, security and suitability review. |
| DIR-06 | Client-first, offline-compatible, low-resource design; support low-end computers and tablets. Do not require cloud computation for routine activity operation. |
| DIR-07 | Design prospective Intelligence compatibility for every activity but do not implement new Intelligence integration until WU07 is completed and accepted and integration is authorized. Preserve existing seven-game integrations. |
| DIR-08 | Brain Gymnasium is age-independent. Block World and Shape Forge each have Free Build and Challenges; include both as the last two game development packages in this set. |
| DIR-09 | Academic Learn, Explore and Play earn Crux Coins. Crux Coins are spent to play Brain Gymnasium. Brain Gymnasium plays earn Crux Gold. Crux Gold purchases items in Crux World. Greater challenge gold rewards are a candidate, not a finalized rule. |
| DIR-10 | Rewards are earned, private and not purchasable with real money; no peer comparison. Completion, reward and educational evidence are separate. |
| DIR-11 | Number Chart includes a Number Patterns exploration mode with a 1–100 grid, selectors 1–10 and immediate highlighting of all multiples of the selected number. |
| DIR-12 | Do not disturb accepted POC work, existing security/architecture boundaries, local delivery controls or separate release gates. |

### 1.2 Scope summary

| Mode | Proposed inventory | Definition |
|---|---:|---|
| Learn | 54 topics in 9 units | Reusable lessons with varied examples and interactive application |
| Explore | 19 tools in 5 labs | Open-ended manipulation, optional discoveries and validated submissions |
| Play | 19 games (7 existing, 12 new) | Distinct mathematical gameplay; extend existing games selectively |
| Brain Gymnasium | 2 new construction games | Free Build and structured spatial challenges, age-independent |

Counts describe the initial catalog, not a maximum. Additional games require a gap, distinct mechanic, feasible behavior reference and cost review. Number Patterns is a mode of the Number Chart, not a twentieth tool. The six starter lessons are part of the 54, not additional topics. The existing Brain Gym backlog (Memory Island, Master Code, Shape Shifter, Crate Escape, Pipe Panic and Fantastic Factory) remains intact and is not silently authorized by this expansion.

## 2. Baseline and roadmap reconciliation

The supplied public archive passed ZIP integrity validation and contains the stated Git archive commit comment. It is a static source export, not a Git checkout or a complete build context. Root tooling and protected Intelligence source are not included. The exact current local/public/protected heads and ancestry must be reverified in the next planning export.

| Source-controlled decision | Expansion treatment |
|---|---|
| `docs/milestones/POC/MILESTONE_PLAN.md` — M1 seven-game POC | Preserve canonical order: WU07 (A–C), WU10, WU08, WU09, WU11. Existing WU01–06 closeouts unchanged. |
| WU07B B3 R08 acceptance and ADR-006 | B3 engineering accepted only; B4/C and live producer authority, persistence, UI and qualification remain separately gated. No expansion implementation against provisional v2 reasoning. |
| WU10 authoring | Use accepted objective maps, configuration, generators and preview where available. Do not preempt its design with another lesson/config framework. |
| WU08/WU09 | Preserve private progression, atomic ledger, inventory and purchase foundations. Explicitly reconcile the new two-currency economy and Brain Gym session spending before any such transactions go live. WU09's small cosmetic POC is not automatically full Crux World. |
| WU11 | Preserve installed/offline, recovery, device, educational and integrated verification. Do not claim offline support based on design alone. |
| WU12 | Adaptive Challenge and Instructional Scaffolding is a proposed future WU, not an approved canonical insertion; reconcile before planning scaffolding extensions. |
| `docs/master/MASTER_ROADMAP.md` — M2 | Cross-subject reuse gate follows M1 and precedes significant single-subject expansion. Preserve bounded literacy, character/interpersonal, coding and cognitive-puzzle experiments. These are existing roadmap obligations, not expansion of this Grade 1 academic catalog. |
| M3/M5 | Grade 1 product and later Elementary scope are wider than this mathematics set. Do not claim completion of other subjects, pilot readiness or full Elementary release. |
| `docs/modules/BRAIN-01/WORK_UNIT_ROADMAP.md` | Preserve existing puzzle backlog and M2 prototype. The two construction games are new proposed slots, not a substitute for the M2 puzzle or all previous Brain Gym plans. |

**Proposed placement:** after applicable M1 gates and M2 reuse validation, execute the mathematics expansion and then the two construction games, unless the owner explicitly approves a revised roadmap. Planning and disposable, separately authorized feasibility probes can occur earlier; production implementation, integration and release require their own gates. The package IDs in §12 are provisional and not canonical WU numbers.

## 3. Instructional and interaction design

### 3.1 Learn

Use a small validated sequence of demonstrations, guided actions, connections between representations and a fresh independent try. Example: show 8 objects plus 5 objects; let the child move 2 to fill a ten-frame; connect 10 + 3 to 13; offer a fresh problem without completing it for them. The sequence may vary according to the concept and accessibility need; do not force identical instructional pacing.

Use six reusable interaction families: select/tap, move, arrange, adjust, construct, enter numeral. Prediction and error correction are task configurations, not new engines. Optional narration must work with locally admitted assets, not mandatory cloud speech. Avoid interpreting inability to read an instruction, handwriting difficulty or motor difficulty as lack of mathematical understanding. Formal terminology and teacher explanations belong in a separate layer from short learner prompts.

Content is validated data referencing trusted components, objectives, bounded generators and validators. No arbitrary executable lesson scripts or untrusted HTML. Config versions, task identity and semantic recovery must remain aligned with WU10. Do not implement a competing authoring system.

### 3.2 Explore

Each tool provides free manipulation, reset/undo where appropriate, optional example demonstrations and suggested discoveries. Learners may continue exploring after a discovery is complete; completion must not force the entire workspace to terminate. Distinguish automatically displayed results from learner-generated predictions and submitted discoveries. Reward meaningful validated actions under the eventual economy, not time spent idling, rapidly toggling controls or repetitive undo/redo. Preserve exploration even when all suggested objectives are completed.

### 3.3 Play

Provide game-specific goals, challenge sets, short contextual feedback, optional scaffolding, replay and accessible alternative input. Default POC pattern of five challenges may be reused where appropriate; individual games may need different configured challenge lengths. Never impose speed pressure as the default for educational validity. Keep games original and distinct; cosmetic scene differences alone do not justify a new game.

Visual direction: game-like Elementary 2.5D using original optimized artwork, simple animations, SVG/DOM interactions, concise voice and positive feedback. Preserve established guide-character and brand rules where applicable. Avoid unnecessary animation, reading, mandatory drag-only input and automatic next-task transitions. Adult/educator surfaces use their separate professional theme.

## 4. Learn catalog (54 topics)

IDs below are planning labels, not production skill identifiers. Each topic requires examples, a supported step, a fresh task, valid alternatives, assistance metadata and a content review. Multiple topics may share a component and each may contain many task variants.

| Unit | Topics | Design requirements |
|---|---|---|
| L01 Numbers (6) | Count the Objects; How Many?; Read the Number; Write the Number; Count On and Back; Numbers to 120 | One-to-one correspondence, cardinality, spoken/visual numeral mapping, numeric entry, count both ways from arbitrary starts. Optional guided numeral formation without handwriting-recognition requirement. |
| L02 Tens and Ones (6) | Groups of Ten; Tens and Ones; Make a Number; Break Apart a Number; Ten More and Ten Less; Compare Numbers | Show actual groups and exchanges; five is a useful chunk, not a place-value digit; show 10 as 1 ten and zero ones. Compare using objects, words, symbols. |
| L03 Adding and Taking Away (8) | Put Together; Take Away; Count On; Count Back; Make Five and Ten; Adding with Tens and Ones; Taking Away with Tens and Ones; Add and Subtract Tens | Join, separate, missing quantities, make-ten strategies, regrouping and appropriate one/two-digit problems within 100. |
| L04 Number Relationships (6) | Same Amount; More or Less; Find the Missing Number; Number Partners; Turn It Around; Addition and Subtraction Families | Equal sign as relation, true/false equations, unknown at different positions, commutativity, associative grouping, related problem strings and inverse operations. |
| L05 Patterns (4) | Spot the Pattern; Find the Missing Piece; Make a Pattern; Growing and Shrinking Patterns | Repeating unit length up to 3, visual and optional sound patterns; core increments/decrements 1, 2, 5, 10. |
| L06 Shapes (6) | Meet the Flat Shapes; Sides and Corners; Meet the Solid Shapes; Sort the Shapes; Put Shapes Together; Make New Solid Shapes | Vary rotation, size and appearance; classify by properties; compose flat and solid figures; include curved shapes, cones and cylinders as specified in curriculum. |
| L07 Measuring (4) | Long and Short; Estimate the Length; Measure with Blocks; Put Lengths in Order | Common baseline, equal units, no gaps/overlaps, estimate then verify, record and compare up to three lengths. |
| L08 Time and Money (6) | Meet the Clock; Hours; Half-Hours; How Much Time?; Meet the Coins; Compare Coin Values | Coupled hands, analog/digital reading and writing, whole-hour intervals; penny, nickel, dime, quarter and compare collections. |
| L09 Sharing and Data (8) | Fair Shares; Halves; Four Equal Parts; Sort a Collection; Make a Picture Graph; Read a Graph; Compare the Groups; Ask a Data Question | Equal collections and equal-area partitions distinguished; multiple orientations; tally, table, one-unit graphs; child-generated investigation and interpretation. |

Foundation slice: Count the Objects, Groups of Ten, Tens and Ones, Number Partners, Put Together, Same Amount. Suggested six-topic engineering slice, not a restriction on final instructional sequence.

## 5. Explore catalog (19 tools)

Each entry requires a bounded workspace, appropriate accessible controls, demonstration mode, optional discoveries and tests of manual versus automatic support. Discovery examples below are illustrative, not an exhaustive question bank.

| ID | Laboratory / tool | Core interactions and example discovery |
|---|---|---|
| E01 | Number Lab / Number Pieces | Move, group and exchange ones/fives/tens; make the same number in two ways; make ten ones into one ten. |
| E02 | Number Lab / Number Frames | Fill, clear, move counters on five/ten/double frames; discover complements. |
| E03 | Number Lab / Number Rack | Move red/white beads in groups of five, two bounded rows; show 8 as 5 + 3 or 10 − 2. No physics. |
| E04 | Number Lab / Number Line | Move/jump, compare endpoints, record forward/back intervals; include a bounded 120 range where appropriate. |
| E05 | Number Lab / Number Chart | Select cells, find missing numbers, explore place-value columns and Number Patterns (§5.1). |
| E06 | Number Lab / Balance Tool | Place quantities/expressions on sides; explore equal and unequal relationships; hide results in independent tasks. |
| E07 | Geometry Lab / Shape Playground | Select, rotate, compose and compare tiles; form a rectangle in more than one way. |
| E08 | Geometry Lab / Geoboard | Connect points on bounded grid; build and inspect triangles/quadrilaterals; direct vertex selection instead of simulated elastic bands. |
| E09 | Geometry Lab / Solid Shapes | Inspect solid figures and bounded composite arrangements; combine cone and cylinder; use validated views and attachments. |
| E10 | Geometry Lab / Pattern Playground | Create repeating cores and growing/shrinking sequences; switch materials; predict next elements. |
| E11 | Measurement Lab / Length Playground | Align objects, add units, estimate and compare; measure one object with differently sized units. |
| E12 | Measurement Lab / Clock Playground | Move linked hands and reveal/hide digital time; observe hour hand halfway between hours at half-hour. |
| E13 | Measurement Lab / Time Line | Label hours; count intervals rather than ticks; whole-hour duration with supplied line. |
| E14 | Money & Sharing Lab / Coin Playground | Compare individual coins and trays; optional exact totals/equivalent exchanges, value bars; dime smaller than nickel but worth more. |
| E15 | Money & Sharing Lab / Sharing Playground | Move objects to 2/4 plates; compare portions; conserve collection; fairness requires equal counts when sharing identical objects. |
| E16 | Money & Sharing Lab / Equal Parts Playground | Divide/reassemble circle and rectangle, compare equal/unequal parts, vary valid orientations. |
| E17 | Data Lab / Sorting Playground | Manually classify same objects by different attributes; avoid color-only categorization. |
| E18 | Data Lab / Tally Station | Record observations once, group marks by five; correct record; optional local real-world counts without personal data. |
| E19 | Data Lab / Graph Playground | Create picture/bar graphs and tables; compare groups, zeros and ties; keep manually submitted graph separate from automatically derived graph. |

### 5.1 Owner-requested Number Patterns mode (E05)

**Required behavior:** display an ordered 10 × 10 grid numbered 1–100, with buttons 1–10 above it. Choosing `k` highlights every `n` such that `n % k === 0`. Selection replaces the prior single pattern. For example, selecting 2 highlights 2, 4, 6, …, 100; selecting 3 highlights 3, 6, …, 99. Selecting 1 highlights every cell and 10 highlights the final column. Always preserve readable labels and provide a non-color indicator (outline, marker or emphasis) and accessible selected state. Avoid announcing 100 individual changes to a screen reader; provide a concise pattern summary and accessible inspection.

Show repeated addition through short examples, e.g. 3 + 3 + 3 = 9, and optionally a count-along animation with pause and reduced motion. Use grade-core intervals 1, 2, 5 and 10 for required pattern practice. Other selectors encourage discovery and early multiplication intuition, not a claim of Grade 1 multiplication mastery. Counting from arbitrary starting numbers is a separate task from highlighting multiples starting at k.

Proposed extensions: sequential reveal, predict-before-reveal, compare two patterns with a distinct overlap marker, hide/reveal numerals, alternate 1–120 grid for counting scope. Comparison of 2 and 3 shows 6, 12, 18, etc.; do not require common-multiple terminology. Keep the basic tool free of dependencies, CSS Grid or simple SVG, O(100) calculation per selection, no idle timer. Test all 10 selectors against expected values, upper boundary, reset/recovery, keyboard/touch, contrast and independent prediction before revelation. Selection alone is exposure/exploration, not independent arithmetic evidence or automatically a reward event.

## 6. Play catalog and individual gameplay requirements

All new games require distinct original scenes/content, deterministic challenge generation from known valid solutions, a clearly defined response and validation boundary, configuration versioning, recovery, accessibility and prospective compatibility. Existing games retain accepted behavior and integrations; changes require regression and evidence review. IDs are catalog labels only.

### 6.1 Existing seven games — preserve and selectively extend

| ID / game | Existing core | Proposed extension / acceptance emphasis |
|---|---|---|
| P01 Number Builder | Quantity composition with live total | Tens/ones regrouping, alternative combinations, operands and missing totals within reviewed ranges. Hide running total for appropriate independent tasks; preserve founder's five-group strategy without misrepresenting place value. |
| P02 The Factory: Build It Up | Combine quantities and groups | Bounded tens/ones assembly and arithmetic within 100; demonstrate conservation and carry/exchange behavior. |
| P03 The Factory: Break It Down | Decompose groups | Exchange tens into ones, alternative decompositions, subtraction and inverse problems; no accidental negative quantities. |
| P04 Make Ten | Ten-frame complements | Varied small-number addition strategies, bridges across ten, untimed fluency; preserve core frame mechanic. |
| P05 Number Jump | Movement on number line | Forward/back, appropriate jumps and ranges, missing starts/endpoints; separate time-labeling model from integer line. |
| P06 Balance It | Equality | Explicit true/false equations, unknown positions, equivalence of alternative expressions. Maintain existing Equality Workspace/projection boundaries. |
| P07 Number Explorer | Comparison, ordering and sequences | Extend appropriate range, +/−10, comparisons to 100 and mental ten more/less without revealed answers. |

Actual exported domain is not full Grade 1 coverage. `domain/index.ts` uses denominations 1, 5 and 10 and a total limit of 120; do not reinterpret five as a place value. Existing challenge ranges and enumerative algorithms need targeted review, not a global cap increase. `domain/number-line.ts` currently supports bounded 0–20 lines and 1/2/5 jumps; `domain/number-relationships.ts` supports narrow comparison/sequence ranges. Validate every new generator constructively and recheck old seeded fixtures.

### 6.2 Twelve new games

| ID / game | Primary mechanic and setting | Initial challenge families | Core checks and exclusions |
|---|---|---|---|
| P08 Rescue Rangers | Solve story problems by manipulating illustrated rescue scenes | Join/separate, part–whole, compare, equalize, missing change/start, three-addend cases | Use actual quantities and story roles; accept correct alternative strategies; minimal reading and optional narration; no pathfinding or combat. |
| P09 Shape Builder | Complete geometric construction orders | Fill outline, finish object, alternate composition, build from instructions, bounded solid builder | Multiple valid fits and rotations; actual attributes, not decorative appearance; flat and solid compositions; no general CAD/physics. |
| P10 Pattern Party | Create and transform visual/rhythmic patterns | Repeat, missing piece, find core, create, switch materials, grow, shrink | Correct repeating unit and rule, alternative valid representations; sounds optional, visual equivalent; distinct from Number Explorer. |
| P11 Measurement Workshop | Repair bridges, shelves and pipes using measured materials | Measure order, fix bridge/pipe, build shelf, order lengths, estimate, correct mistakes | Equal-size units with no gaps/overlap; require measurement before selecting material where targeted; preserve estimate separately; no fluid simulation. |
| P12 Clock Adventure | Help characters complete time-based missions | Wake up, catch bus, open shop, meet friend, duration, plan day, fix clock | Linked hour/minute hands, analog/digital matching and writing, provided hour line; no timed pressure, no required 5-minute reading. |
| P13 Mini Market | Select products and fulfill orders at checkout | Coin finder, price match, better buy, compare coin trays; optional exact payment and alternate payment | Integer cents, authentic coin recognition and size/value distinction; fictional store currency separate from both Crux currencies; no advanced change or budget simulation. |
| P14 Sharing Kitchen | Divide food and serve fair portions | Share cookies, pizza for two, cake for four, fix order, reassemble whole, alternate cuts | Equal counts for identical collections, equal areas for partitions; accept multiple cut orientations; no arbitrary slicing or cooking physics. |
| P15 Data Detective | Investigate a scene and collect information to solve a case | Garden, missing toys, traffic, aquarium, repair chart, stock choices, make own case | Unique observation identity, manual classification/graphs, ties and zeros, question selection/formulation, supported conclusions; no guessing completion before required collection. |
| P16 Treasure Map | Navigate a number grid by numerical clues | Find number, before/after, forward/back, +/−10, restore grid, follow clues | Grid through 120 where needed; independent mental variants conceal answers; distinguish row movement from numerical step at boundaries. |
| P17 Number Post | Deliver packages using spoken/visual addresses and numeral entry | Listen/deliver, read address, fix address, count package, tens/ones, mixed digits | Numerals through 120, keyboard/on-screen entry, optional narration, distractors such as 24/42; no speech or handwriting recognition. |
| P18 Power Circuit | Allocate limited numbered cells to satisfy connected arithmetic targets | Three cells, make ten first, swap/group, missing cell, network, repair circuit | Known-solution construction, unique piece identities, all valid assignments; grouping recorded through actual manipulation, not inferred from final total. Hide totals when appropriate. |
| P19 Domino Quest | Construct a trail of mathematically related tiles | Match quantity/result, inverse, number families, related problem strings, complete trail | Explicit relationship rule per task, correct orientation and multiple valid chains; inverse relation not merely same numerical answer; no opponent AI or physics. |

Proposed reserve candidates (not in 19-game count): Critter Collector (counting), Coin Vault (currency equivalence), Puzzle Pictures (arithmetic reveals), Math Bingo (numeral/recall), Shape Splitter (partitions). Admit only if a separate mechanic adds educational value beyond the accepted catalog. No arbitrary maximum game count.

## 7. Curriculum traceability

Planning crosswalk to Georgia's August 2021 K–12 Mathematics Standards for Grade 1 [S1, S2]. The following are short planning labels and proposed product coverage, not quotations or claims of certified instructional alignment. Verify current state guidance and exact expectation text with a qualified educator at content acceptance. All 22 numbered content expectations are mapped; mathematical practices require cross-cutting treatment. The map identifies planned coverage rather than proving each requirement implemented.

| Standard | Planning objective | Primary activity coverage | Required verification |
|---|---|---|---|
| 1.NR.1.1 | Count/read/write/represent to 120 | L01; E01,E04,E05; P01,P16,P17 | Arbitrary starts, both directions, numeral production and object count. |
| 1.NR.1.2 | Two-digit place value | L02; E01–E03; P01–P03,P17 | Tens and ones, zero ones, correct exchange. |
| 1.NR.1.3 | Compare/order to 100 | L02,L04; E05,E06; P06,P07,P16 | Models, words, comparison symbols, equality. |
| 1.NR.2.1 | Strategies within 20 | L03; E01–E04; P01–P05,P08,P18 | Distinct strategies and both operations. |
| 1.NR.2.2 | Related problem strings | L04; E02,E06; P04,P19 | Related sequences, representations and reasoning. |
| 1.NR.2.3 | Inverse operations | L04; E01,E06; P02,P03,P08,P19 | Use inverse reasoning in practical tasks. |
| 1.NR.2.4 | Fluency within 10 | L03; E02,E03; P04,P05,P18,P19 | Varied practice, accuracy and strategy; no speed-only inference. |
| 1.NR.2.5 | Equation truth | L04; E06; P06,P18 | True/false, nonstandard equation forms. |
| 1.NR.2.6 | Unknown number | L04; E06; P06,P08,P18 | Unknown at different positions. |
| 1.NR.2.7 | Operation properties | L03,L04; E01,E02; P01,P18,P19 | Reorder/group addends; do not imply subtraction is commutative. |
| 1.PAR.3.1 | Repeating cores | L05; E10; P10 | Core length up to 3; predict, describe and construct. |
| 1.PAR.3.2 | Arithmetic patterns | L05; E05,E10; P07,P10,P16 | +/−1,2,5,10; distinguish repeated patterns and increasing/decreasing sequences. |
| 1.GSR.4.1 | Shape attributes | L06; E07–E09; P09 | Identify/classify/build/draw flat and solid forms; orientation varied. |
| 1.GSR.4.2 | Compose shapes | L06; E07,E09; P09 | Include rectangles, squares, triangles, semicircles, quarter circles, cubes, rectangular prisms, cones and cylinders; compose from composite shapes. |
| 1.GSR.4.3 | Equal shares | L09; E16; P14 | Two/four equal parts of circles and rectangles; alternative orientations. |
| 1.NR.5.1 | Arithmetic within 100 | L03; E01–E04; P01–P03,P05,P08 | Appropriate one/two-digit tasks, models, regrouping and explanation. |
| 1.NR.5.2 | Mental ten more/less | L02; E05; P07,P16 | Independent unrevealed mental task plus reasoning demonstration. |
| 1.NR.5.3 | Arithmetic with tens | L03; E01,E05; P01–P03 | Add/subtract tens within 100, zero and boundary cases. |
| 1.MDR.6.1 | Length | L07; E11; P11 | Estimate, measure, record, order up to three, describe result. |
| 1.MDR.6.2 | Time | L08; E12,E13; P12 | Hours/half-hours, analog and digital, write time and count whole-hour intervals on provided line; avoid unsupported day-period crossings in core tasks. |
| 1.MDR.6.3 | Coin values | L08; E14; P13 | Identify quarter, compare individual and grouped values; optional exact payment beyond core. |
| 1.MDR.6.4 | Data questions | L09; E17–E19; P15 | Learner-generated questions, gathered information, representations, comparison and conclusions; up to three categories and small single-unit graphs as initial design bounds. |
| 1.MP | Mathematical practices | All modes; adult/peer discussion where appropriate | Reason, explain, model, persevere, use tools, seek feedback, notice structure and regularities. Solo software cannot certify collaboration or all explanation skills. |

Educational gaps from consolidation are addressed by explicit game modes, not just titles: P16 count backwards and ten more/less; P17 numeral reading/writing; P18 three-addend and grouping; P19 related strings and inverses; P08 unknown starts; P01–P03 regrouping; P14 orientation; P13 coin collections; P15 learner questions. Review strategy demonstrations rather than inferring reasoning from final correctness. Grade 1 enrichment (e.g. multiples of 3/4/6/7/8/9, formal-looking patterns, exact coin payment) must not displace core objectives or be required for grade mastery. Defer formal multiplication/division algorithms, symbolic fraction notation requirements, unit conversion, advanced clock intervals and advanced budgeting.

## 8. Brain Gymnasium construction games

Both games are age-independent, use their own creative environments and offer Free Build and Challenges. They remain distinct from Grade 1 Shape Builder and from Crux World itself. Their creative play and structured cognitive practice use the Crux Coins/Crux Gold loop (§9) when the economy is authorized. Do not infer cognitive aptitude from unstructured play, construction size, speed or reward totals.

### 8.1 BG-01 Block World — bounded creative voxels

**Goal:** an original miniature block-building experience emphasizing construction, not a full world simulation. Start in a small blank plot, grassland, island or snowy environment using predefined terrain. Select material and directly place/remove/recolor blocks on exposed faces; allow horizontal placement, overhangs and building at multiple heights, not only column stacking. Rotate/pan/zoom camera, offer clear placement preview, undo/redo, reset confirmation, private named creations and save/resume. Include accessible coordinate/layer-based editing alternative if direct 3D picking is difficult. Avoid accidental edits during camera gestures.

Palette candidates: grass, dirt, stone, sand, snow, decorative water, wood, brick, marble, tinted glass, roof and paving materials, six colored blocks. Doors, windows, trees and plants can be bounded prefabs. Original colors/artwork and optional cosmetic variants. No real-time fluid, survival, combat, infinite terrain, network multiplayer, expensive light/shadow system or simulated ecology. First-person navigation and flight are optional future feasibility questions, not core requirements.

| Challenge | What the learner does | Validation / prospective criteria |
|---|---|---|
| Blueprint Builder | Recreate reference structure | Occupancy/material match under task-specific rotations and translations. |
| Mirror Builder | Complete a reflected half | Correct reflection across explicit plane, independent of view. |
| Memory Builder | Inspect reference then reconstruct after it is hidden | Actual display/hide/reveal conditions, reconstruction match; distinguish reference replay. |
| Different Views | Build from top/front/side views | Projection agreement; accept alternative 3D solutions when projections underdetermine structure. |
| Limited Blocks | Satisfy structure constraints with bounded pieces | Explicit constraints and inventory conservation; do not infer planning strategy from final answer alone. |
| Finish the Build | Complete partially built target | Correct missing locations and material where required; preserve initial/learner changes. |

**Proposed feasibility implementation:** bounded `Uint8Array` occupancy with 0 = empty and other values = validated material IDs. Candidate standard plot 32 × 32 × 24 (24,576 bytes = 24 KiB raw); starter puzzles up to 8 × 8 × 8. Serialize bounded versioned data; 24 KiB raw does not guarantee encoded JSON, history and metadata fit 64 KiB. Measure actual encoded size. Prefer compact operation undo, not one full world per edit. Multiple creations may require separate bounded storage and approved learner ownership/backup policy. No unconditional increase in platform snapshot limits. No import of arbitrary files or external worlds in initial scope.

**Rendering spike:** compare Three.js (preferred candidate, not approved dependency), Canvas 2D/isometric or native WebGL where justified. Start with simple camera and ray/voxel-grid selection, shared low-poly materials/geometry; measure batching/instancing or exposed-face meshing and localized updates. For opaque solid 10³ voxels there are 6,000 candidate faces but only 600 exterior faces; that is a geometry illustration, not a benchmark. Use event-driven rendering, cap resolution, dispose GPU resources on exit, handle unavailable/lost WebGL context and offer usable fallback or clear supported-device policy. No promise of 60 FPS on untested hardware.

**Candidate checkpoints:** A render/selection and tablet feasibility; B world domain and editing; C Free Build/save/history; D six challenge families; E standalone tests and physical device review. A must establish valid placement/removal at sides and overhangs, selection under rotation, context recovery and measured cost before committing to full renderer. Proposed target 60 FPS active; evaluate a 30 FPS floor, input latency, memory, idle CPU and actual serialized size on representative hardware. Retain only if feasible within approved budgets.

### 8.2 BG-02 Shape Forge — magnetic-style geometric panels

**Goal:** construct 3D objects from thin, colored geometric panels with edge snapping and folding, inspired by physical magnetic tile construction. Unlike Block World, shapes are surfaces and connections, not solid grid cells. Unlike academic Shape Builder, this is general bounded construction and creative spatial practice, not a Grade 1 bounded shape-composition exercise.

Start feasibility with squares and equilateral triangles sharing a defined edge length. Proposed expanded palette: rectangles, right triangles, regular pentagons and regular hexagons. Define exact local vertices and compatible edge lengths; do not stretch panels to make incompatible edges fit. Allow colored frames with translucent or opaque/tinted interiors. Construct cubes (six squares), square pyramids (square base plus four appropriate triangles), triangular prisms (two triangular ends and three rectangular sides), hexagonal prisms (two hexagons and six rectangular sides), optional dodecahedron (12 regular pentagons) and open/combined creative assemblies. Dodecahedron and large assemblies remain feasibility-dependent.

**Core interaction:** choose a panel; choose a compatible free edge by tap or drag; preview attachment; align edge endpoints with opposite orientation; confirm snap. Connected panels can rotate about the hinge, detach, change color and move as an assembly. Provide direct 3D construction and flat-layout folding. Include simple angle presets and constrained adjustment, not a 90-degree-only system. For connected cycles, initially permit rotation only when the chosen hinge separates components or when all constraints can be validated; otherwise require detaching a seam. Explicitly preview collision/invalid alignment. Support keyboard/tap selection with named faces/edges and understandable alternatives to precise dragging.

| Challenge | What the learner does | Validation / prospective criteria |
|---|---|---|
| Copy the Shape | Recreate a reference assembly | Geometric agreement, allowed orientation and materials, not assembly order alone. |
| Fold It Up | Arrange a net and fold to target | Correct adjacency, seam closure, no overlaps; accept valid alternate nets. |
| Missing Panel | Complete unfinished solid | Match panel type, position, orientation and required seams. |
| Another Way | Find distinct valid layout for same solid | Compare meaningful topology/layout rather than mere camera rotation. |
| Mirror Construction | Complete a symmetric panel structure | Defined reflection plane and geometric match. |
| Limited Pieces | Construct to criteria with limited panels | Inventory, geometry and explicit goal constraints. |
| Memory Forge | Recreate hidden reference | Preserve exposure/reveal conditions and valid reconstruction. |

**Mathematical model:** small connection graph of stable panel IDs and shape definitions, rigid transforms (position and orientation), and explicit pairs of edge IDs. Enforce compatible lengths, single use of connection slots in initial design, coincident endpoints, valid transforms and finite coordinates. Use bounded, scale-appropriate numerical tolerances; test near-boundary perturbations, cycles, seam closure, overlaps, duplicate faces, invalid configurations and equivalent rotations. A cube validator must validate geometry and closure, not just count six panels. Free Build may allow open structures, but overlapping or intersecting panels must follow an explicit, reviewed policy. Do not implement arbitrary flexible mechanisms, a general constraint solver, physical magnetic fields, gravity, friction or structural simulation.

**Shared infrastructure:** reuse Block World's accepted rendering lifecycle, camera, gestures, object selection primitives, materials, save/load patterns, quality settings and cleanup where appropriate. Keep voxel and geometric domains independent; do not generalize a large engine before both have demonstrated needs. Transparent materials require sorting/performance review; offer simpler opaque quality setting. Use low-poly shared meshes and on-demand frames. Proposed test limits: beginner 2–12 panels, ordinary challenges up to 40, Free Build initially 100; raise only with measured evidence. Bounded operation history and versioned validated creations, with same ownership/backup policy as BG-01.

**Candidate checkpoints:** A two-panel snap/hinge feasibility plus closed cube, pyramid and hexagonal prism demonstrators, direct/flat folding and actual device measurement; B geometric domain with disconnect/closure/intersection tests; C Free Build, palette, assemblies, private saves; D seven challenge families; E standalone verification. Early A may use square/triangle prototypes followed by compatible hexagon/rectangle verification before full commitment. If arbitrary folding is too fragile, narrow the supported hinge operations with owner approval; do not quietly replace Free Build with only predefined solids. No arbitrary 3D CAD or physics dependency required.

## 9. Economy specification — owner clarification

**Established flow:**

```text
Academic Learn / Explore / Play
             | earn
          Crux Coins
             | spend to play
        Brain Gymnasium
             | play earns
          Crux Gold
             | purchase items
          Crux World
```

Brain Gym structured challenges may award more Crux Gold than ordinary play; this is an open design choice. Block World and Shape Forge follow the same flow as other Brain Gym games. No direct exchange rate between currencies is established. Do not introduce Learning Coins as a third name or use Crux Gold for in-game Brain Gym materials by default. Mini Market cents are fictional mathematical quantities and not platform currency.

### 9.1 Requirements and boundaries

- All academic modes provide meaningful opportunities to earn Crux Coins; do not require demonstrated mastery, speed, or unsupported performance to access ordinary academic activities. Assistance must not unfairly exclude children from the economy.
- Crux Coins are spent for Brain Gym play. Exact fee, scope of a play/session, charging point, replay, re-entry, interruption/refund and free-build session behavior remain open. Do not debit on every navigation or recovered session.
- Brain Gym play earns Crux Gold; define meaningful participation/completion or milestone criteria for Free Build and structured play. No rewards for idle time, per-block/per-panel placement or repetitive manipulation farming. Bonus gold remains proposed.
- Crux Gold purchases Crux World items. Item catalog, prices, inventory scope, ownership and Crux World design are separate planning work. Basic building materials in Brain Gym are not automatically Crux World purchases.
- No real-money currency purchases, randomized paid reward mechanics, public balances/leaderboards, peer comparison, or educational grading based on currency.
- Integrate only against approved WU08/WU09 and subsequent economy specifications. Standalone games run without a live ledger; normal validated completion and session outcomes can be tested with synthetic data, not a new shadow currency implementation.
- Future ledger acceptance must prove nonnegative integer balances per currency, authorized atomic debits/credits/purchases, idempotent event identity, duplicate/replay/recovery handling, owned items only, learner isolation, rollback and privacy. Spending/earning and educational inference remain independent.

### 9.2 Open economy decisions for owner review

| Decision | Required before integration |
|---|---|
| Academic reward eligibility and amount | Policy for lesson completion, meaningful discoveries, games, retries and assisted learning. |
| Brain Gym entry cost | Costs, free access accommodations if any, insufficient balance UX, recover/resume rules. |
| Gold for ordinary play | Meaningful play/session completion, Free Build milestone and anti-farming rules. |
| Challenge bonus | Whether bonus exists, size, caps and fair conditions. |
| Crux World economy | Item categories, prices, purchase policy and migration from POC shop/avatar; no implied direct conversion. |
| Durability and identity | Ledger authority, offline replay, backup/restore, session linkage and transaction recovery. |

## 10. Intelligence compatibility specification

This is a mandatory **design and standalone acceptance** gate. It is not authority to integrate WU07, define new reasoning wire formats, write live educational evidence, implement mastery or cognitive scoring, or modify the protected Intelligence repository.

### 10.1 Actual baseline constraints

ADR-006 separates task/content identity, encounter/presentation, response event, feedback, evaluation/rubric version, and observation attribution. Support/access conditions attach to the applicable response/evaluation; feedback cannot retroactively change a response. Learning-event order is distinct from evaluation and ingestion order. Legacy observations cannot be retrofitted into asserted attempt lineage. Contradictions without valid correction provenance remain uncertain. The B3 v2 contract is restricted to fictional programmatic engineering inputs. Actual producer/evaluator authority, persistence, replay, revocation, legacy policy and qualification remain B4/later responsibilities. Public `packages/intelligence-contracts/src/reasoning.ts` and `packages/learner-data/src/intelligence/assessment-projection.ts` are design-review inputs, not invitations to bind new activities to provisional reasoning.

### 10.2 Per-activity compatibility deliverable

Each lesson family, tool and game must specify: objective and candidate criterion IDs/descriptions (not allocate unapproved production IDs); task identity/version and generator parameters; presentation/encounter versus repeated task; meaningful submitted response or explicitly observed nonresponse boundary; representation and task demands; assistance offered/received and feedback order; deterministic validation, alternative strategies and unknowns; recovery and duplicate action boundaries; accessibility and motor/reading demands. Identify which data are actually retained in ordinary bounded state and which facts are unavailable or require future integration. Do not promise full historical reconstruction from a final snapshot. Missing historical support/exposure remains unknown, not synthesized. No parallel event ledger, speculative adapter or arbitrary telemetry. Preserve approved existing seven-game evidence integration and data minimization.

### 10.3 Mode interpretation and worked examples

| Experience | What it can support, subject to qualification | What it does not establish |
|---|---|---|
| Learn demonstration | Exposure to concept | Independent performance |
| Guided Learn response | Supported practice with actual conditions | Unaided mastery |
| Explore free manipulation | Exploration, possible conceptual engagement | A correct assessment response by default |
| Explore submitted discovery | Specific validated outcome under observed conditions | General mastery or novelty |
| Play independent submission | Specific outcome and task/response context | Mastery, transfer or strategy not observed |
| Brain Gym Free Build | Creative activity and normal completion | Cognitive score or aptitude |
| Brain Gym challenge | Defined spatial/logic outcome | Cognitive diagnosis or proficiency based on camera/motor speed |

Example: in Data Detective a single submission may include graph correctness and classification accuracy. Two criteria are not two trials. A correct final graph automatically generated by the tool is not proof of manual graph construction. In Power Circuit, correct sum does not prove the learner used make-ten unless they actually demonstrated grouping. In Number Patterns, tapping 3 is exploratory exposure; an unassisted prediction before reveal is a different response. In Shape Forge, auto-fold versus learner-controlled construction must be distinguished. Save/resume must not fabricate new attempts. Retain ordinary task progress and validation without assuming later evaluators can trust or infer unseen history.

### 10.4 Mandatory synthetic standalone acceptance cases

| ID | Case | Expected design outcome |
|---|---|---|
| IC-01 | Demonstration without submission | No inferred independent response. |
| IC-02 | Independent versus guided attempt | Distinguishable actual conditions; unknown if not recorded. |
| IC-03 | Two criteria, one response | Do not multiply distinct trial counts. |
| IC-04 | Correction after hint | Original and subsequent response distinguished where ordinary state supports it; never overwrite original condition as unaided. |
| IC-05 | Repeated task | Do not assert novelty; encounter distinct from task content. |
| IC-06 | Resume/recovery | No invented encounter, response or completion. |
| IC-07 | Duplicate action | Idempotent handling of same committed action. |
| IC-08 | Alternative valid solution | Accepted under documented mathematical equivalence. |
| IC-09 | Missing/uncertain exposure, access or feedback | Explicit unknowns; no fabricated educational claims. |
| IC-10 | Multiple learner profiles / guest | Correct ordinary ownership and isolation; no new guest persistence claim. |
| IC-11 | Intelligence unavailable | Full standalone gameplay and validation work with zero new engine calls. |
| IC-12 | Existing integrations | Accepted seven-game regressions and authority boundaries remain intact. |

After completed/accepted WU07 and separate integration authorization: re-open exact accepted contracts and security/educational requirements, compare compatibility specs, enumerate gaps, review data minimization and migration, implement only approved producers/adapters, qualify actual evaluator/producer authority and conduct integrated independent verification. Passing IC-01–12 is not final Intelligence certification.

## 11. Engineering, resource and accessibility requirements

### 11.1 Reuse inventory and implementation strategy

| Capability | Source / proposed treatment |
|---|---|
| Validated runtime | `packages/learning-foundations/src/runtime/index.ts`: registry, lifecycle, validated transitions, semantic recovery. Explore may need separately reviewed nonterminal discovery behavior. |
| Numerical domain | `packages/learning-foundations/src/domain/`: composition, number groups, ten-frame, make-ten board, equality, number line and relationships. Preserve purity, bounds and invariants; targeted extension. |
| Pointer interaction | `apps/elementary/src/activity-shared/pointer.ts`: existing typed DragItem kinds are group/original/counter/separator/cell. Reuse interaction principles; no assumption it already supports arbitrary panels/clock hands. |
| Activity identity and persistence | `packages/learner-data/src/`: explicit activity registrations, skills, snapshots, recovery and backup. Register/version each approved activity with isolation and recovery tests, not an unchecked generic string. |
| Small new arithmetic tools | Number rack (bounded counts), grid/chart, numeral entry, story context, constraint slots and domino match; CSS Grid/SVG/DOM. |
| Geometry/patterns | Canonical vertices, bounded discrete rotations/attachments, 5×5 geoboard candidate, pattern arrays; no broad solver. |
| Measurement/time | Integer lengths, unit positions with equal units and coverage validation; clock time as integer minutes, derived hand angles (minute = 6 × minute remainder; hour = 0.5 × minute-of-12h-cycle); independent time labels. |
| Money/sharing | Separate integer-cent denomination type (1/5/10/25), bounded transfers/conservation, partition rules for simple equal areas; no forced changes to numerical denomination type. |
| Data | Bounded unique observations, categories and derived counts; manual graph response separate from data; render simple graphs/tallies directly. |
| 2.5D scenes | Original local WebP, SVG/DOM/CSS, reusable input/placement primitives; no need for D3, physics or general game engine. |
| 3D construction | Lazy-loaded renderer behind activity boundary, shared only after feasibility; distinct pure voxel/panel domains; no startup import of WebGL code. |

Prefer existing code, then small original logic and native browser capabilities, then narrowly scoped rights-cleared libraries. Keep dependencies pinned, reviewed and included in licenses/notices. Do not invent packages simply because modules share concepts. Pure domain validators should be deterministic and testable without React or renderer. Avoid runtime enumeration of combinatorial possibilities: generate from known valid solutions, bound retries, validate config and preserve replay seeds/version. Challenge generation must not silently drop valid alternative solutions.

### 11.2 Candidate resource limits — not approved performance evidence

| Parameter | Proposed starting point |
|---|---|
| Numerical ranges | Grade-specific validated bounds: counting 120, comparison 100, arithmetic 20/100 as applicable; actual existing ranges remain until scoped extension. |
| Geometry | 2–20 puzzle pieces; 5×5 geoboard as initial feasibility candidate. |
| Measurement | Up to 20 units and three compared objects, integer physical units; ensure supported tasks fit exactly or explicitly teach remainder/estimate outside core. |
| Currency/share | Up to 100 cents in initial exploration, 20 objects, two/four recipients. |
| Data | Up to three categories and 20 observations in initial challenges; unit graph scale. |
| Rendering | No routine network, no continuous idle animation; event-driven local rendering. |
| Input/performance | Evaluate ≤100 ms input-to-paint for representative interactions, 60 FPS target during animation, 30 FPS candidate active 3D floor. Measure percentile distribution and device/browser details; no blanket claim. |
| Snapshot/backup | Existing `packages/learner-data/src/contracts.ts`: 65,536-byte snapshot max, 10 MiB backup max, 50,000 backup records max. These are actual exported constraints; new games must comply or separately approve bounded creation storage. |
| Reasoning | Exported fictional contract max 256 rows and 65,536 bytes; do not use these as authorization or new activity state budget. |

Apply accepted root build/bundle/assets/architecture/security budgets from the next complete implementation context. Measure cold/warm navigation, incremental bundle bytes, peak and idle CPU, input-to-paint, 3D FPS, memory and release/disposal after repeated enter/exit, encoded snapshot/backup bytes, offline restart and update behavior. Compare baseline on identical hardware/configuration. Test representative low-end Windows laptop and physical tablet; browser emulation alone is insufficient. Record failures, test coverage and device limitations. No performance gate waived without explicit approved scope disposition; no claims that untested devices are supported.

### 11.3 Accessibility, privacy and security

- Accessible names, focus order, visible focus, direct pointer/touch and keyboard alternatives, appropriately sized targets, zoom/reflow, contrast and non-color-only distinctions, reduced motion and audio alternatives. Provide operable controls outside canvas for meaningful 3D actions; evaluate accessible challenge equivalence, not just keyboard shortcuts.
- Test actual screen reader (e.g. Narrator on supported Windows), physical touch/pen tablet, 200% zoom and contrast. Record what was actually tested. Avoid mandatory narration, speed, reading, fine-motor or continuous-drag requirements where not part of objective.
- Private profile-owned creations, no public sharing or cloud learner data by default, no sensitive text/photo collection, no unrestricted user HTML or code. Use approved learner identity, guest and device policies; honor guest not-saved expectations and clear ownership on account switching.
- Validate content configs, IDs, dimensions, material IDs, finite coordinates, bounds, serialized size, duplicate identifiers and malformed records. Fail safely; recover prior valid state where approved. Reject traversal/symlinks/oversized or untrusted delivery files; preserve accepted secure ZIP preview/applicator, manifests and rollback. No arbitrary external asset fetch, executable content or unsafe SVG/HTML import.
- Keep original/rights-cleared artwork and audio with provenance, licenses, versioned asset inventory and hashes. Review distribution obligations, notices and transitive dependencies. Do not use children's personal data for tests. No production processing or release authorization follows from standalone engineering acceptance.

## 12. Proposed development sequence and work-package boundaries

The following identifiers are provisional planning labels, not canonical WU IDs. Complete applicable M1/M2 prerequisites or obtain explicit owner-approved roadmap changes first. Each package follows established planning, focused export, preflight, authorization, implementation, secure preview/apply, independent and owner-local verification, acceptance and commit. Use the exact accepted baseline at time of implementation, not this historical B3 snapshot. No automatic progression through an unresolved gate.

| Package | Scope and primary outputs | Entry dependency / complexity |
|---|---|---|
| G1-01 Learn & Explore foundations | Mode navigation, trusted lesson sequences and nonterminal discovery workspace; six starter lesson topics, representative numerical tools and validated recovery. | Accepted authoring/runtime and reuse decisions; medium. |
| G1-02 Number sense and arithmetic | Complete 26 numerical topics (includes six starter topics), six Number Lab tools including Number Patterns; selectively extend P01–P07; add Treasure Map and Number Post. | G1-01; medium–high; split into numerical domain, tools and two new games if review requires. |
| G1-03 Practical arithmetic and relationships | Rescue Rangers, Power Circuit and Domino Quest; bounded story/constraint/relationship tasks and independent strategy demonstrations. | G1-02 numerical components; medium–high; separate game checkpoints. |
| G1-04 Geometry and patterns | Ten topics, four Geometry Lab tools, Shape Builder and Pattern Party. | G1-01; reuse G1-02 where appropriate; medium. |
| G1-05 Measurement and time | Six core time/length concepts plus two remaining time/length topics (eight total), three tools, Measurement Workshop and Clock Adventure. | G1-01, numerical foundations; medium. |
| G1-06 Money and sharing | Five topics, three tools, Mini Market and Sharing Kitchen. | G1-01, numerical/geometry domains; medium. |
| G1-07 Data and classification | Five topics, three tools, Data Detective. | G1-01, numerical/geometry components; low–medium. |
| G1-08 Grade 1 standalone acceptance | Verify complete 54/19/19 inventory, curriculum traceability, all domain and integrated regression, accessibility, device/offline/recovery, prospective Intelligence and economy compatibility. | All G1 packages; medium. |
| BG-01 Block World | Rendering spike, world domain, Free Build, six challenge families, bounded creation storage and standalone tests. | G1-08 and rendering feasibility authorization; medium–high. |
| BG-02 Shape Forge | Panel/hinge feasibility, geometry, Free Build, seven challenge families, reuse of accepted rendering capabilities, standalone tests. | BG-01, geometry feasibility authorization; high. |

G1-05 exact eight topics are the four L07 topics and first four L08 topics; G1-06 covers last two L08 and first three L09; G1-07 covers last five L09. No double-counting. G1-03 may add content variants within the 26 numerical topics but not silently increase the topic count. These packages deliberately place the four added games within existing numerical work rather than expand the work-package count. Split a package if scope, archive size, performance risk or verification complexity exceeds a safe delivery boundary. Keep Block World and Shape Forge as final two games. A rendering feasibility blocker is a hold, not permission to lower acceptance silently.

### 12.1 Work request minimum content

Each focused work request must include approved scope, non-goals, current commit and source manifest; current module/roadmap and contract dependencies; educational objectives and challenge families; original visual and interaction design; reference behavior findings; exact component changes and bounded generators; persistence and privacy boundaries; prospective Intelligence compatibility mapping; economy compatibility; acceptance matrix and test fixture strategy; measured budgets; secure delivery and rollback; residual risk and explicit deferred items. Require owner approval of the request and separate implementation authorization. Reopen actual source before selecting files; use current root toolchain and official verification commands from accepted context. Do not prescribe a guessed command sequence from a partial archive.

## 13. Behavioral research and acquisition register

This register consolidates leads from the research conversation. Links are candidate references for legitimate use; most were reviewed through published descriptions in earlier research, not full direct play. They are not approved dependencies, rights grants, completed clean-room audits or claims that every URL is currently reachable. Recheck exact access and behavior before each implementation. Where a source is unavailable, record the blocker and design an original alternative rather than bypass access. The Three.js renderer and Georgia standards sources were independently revisited in this consolidation; other references are retained as leads.

| Area | Reference links | Investigate |
|---|---|---|
| Learn / arithmetic | [Zearn](https://www.zearn.org/), [ST Math](https://www.stmath.com/), [Thinking Blocks](https://www.mathplayground.com/thinkingblocks.html) | Example-first sequencing, concrete models, supported vs independent tasks. |
| Number Lab | [Math Learning Center apps](https://www.mathlearningcenter.org/apps) (Number Pieces, Frames, Rack, Line, Chart) | Manipulatives, beads, grid selection and grouping. |
| Treasure Map | [ICTgames 100 Hunt](https://ictgames.com/mobilePage/hundredHunt/index.html), [Topmarks Helicopter Rescue](https://www.topmarks.co.uk/learning-to-count/helicopter-rescue), [ABCya Number Chart](https://www.abcya.com/games/one_hundred_number_chart_game) | Grid navigation, restoration, arbitrary starting numbers. |
| Number Post | [ABCya Number BINGO](https://www.abcya.com/games/number-bingo), [EDC Hungry Numbers](https://youngmathematicians.edc.org/math_games/hungry-numbers/) | Spoken/visual numeral and quantity mapping. |
| Power Circuit | [Magic Triangle](https://www.mathplayground.com/magic_triangle.html), [Sum Stacks](https://www.mathplayground.com/sum_stacks.html), [NRICH Number Round Up](https://nrich.maths.org/problems/number-round) | Limited pieces, multiple constraints, grouped sums. |
| Domino Quest | [Tri-FACTa](https://www.learningresources.com/item-tri-facta-tm-maths-game-addition-subtraction), [Helping with Math](https://helpingwithmath.com/addition-and-subtraction/) | Inverse facts, related problems, matching rule design; physical and digital puzzle leads. |
| Rescue Rangers | Thinking Blocks, ST Math (above) | Join/separate/compare, missing start/change, scene-based representations. |
| Geometry Lab / Shape Builder | [MLC Pattern Shapes](https://www.mathlearningcenter.org/apps/pattern-shapes), [Geoboard](https://www.mathlearningcenter.org/apps/geoboard), [Toy Theater Pattern Block Puzzle](https://toytheater.com/pattern-block-puzzle/), [ABCya Tangrams](https://www.abcya.com/games/tangrams) | Rotate, fit, compose, inspect properties and multiple solutions. |
| Pattern Party | [Topmarks Shape Patterns](https://www.topmarks.co.uk/ordering-and-sequencing/shape-patterns), [NRICH Pattern Making](https://nrich.maths.org/eyfs-activities/pattern-making) | Pattern cores, prediction, extension and creation. |
| Measurement Workshop | [ICTgames measurement](https://ictgames.com/mobilePage/measure.html), [PBS Odd Squad](https://www.pbs.org/about/about-pbs/blogs/news/pbs-kids-offers-sneak-peek-of-new-series-odd-squad-ahead-of-november-launch/) (Down the Tubes lead) | Measure/select components, align units, practical repair. |
| Clock Adventure | [MLC Math Clock](https://www.mathlearningcenter.org/apps/math-clock), [Topmarks Teaching Clock](https://www.topmarks.co.uk/time/teaching-clock) | Linked hands, analog/digital, timeline. |
| Mini Market | [MLC Money Pieces](https://www.mathlearningcenter.org/apps/money-pieces), [Toy Theater Money Strips](https://toytheater.com/money-strips/), [ICTgames Pay For It](https://ictgames.com/mobilePage/payForIt/index.html) | Values vs coin size, exchange, payments; adapt to US currency, not UK denominations. |
| Sharing Kitchen | [Toy Theater Fraction Circles](https://toytheater.com/fraction-circles/), [Fraction Strips](https://toytheater.com/fraction-strips/), [Illustrative Mathematics equal shares](https://tasks.illustrativemathematics.org/content-standards/G/1/A/3/tasks/2067) | Equal areas, alternate orientations, whole reconstruction. |
| Data Detective | [Fruit Fall](https://toytheater.com/fruit-fall/), [Fuzz Bugs Graphing](https://www.abcya.com/games/fuzz_bugs_graphing), [Tally](https://toytheater.com/tally/), [NRICH Handling Data](https://nrich.maths.org/curriculum/handling-data-age-5-7) | Observation collection, classification, graphs and questions; remove speed pressure in core tasks. |
| Block World | [Minecraft Creative](https://www.minecraft.net/en-us/article/creative-vs-survival-mode), [Three.js Voxel Painter](https://threejs.org/examples/webgl_interactive_voxelpainter.html), [VoxelForge](https://github.com/godfengliang/voxelforge), [Never Everland](https://never-ever-land.com/), [Voxel Editor](https://github.com/uxlemon/voxel-editor) | Face selection, add/remove/paint, camera, hidden faces, save. No source/assets assumed cleared. |
| Shape Forge | [Snapsembly](https://www.snapsembly.app/), [NetFolderBuilder Pro](https://github.com/herma48852/NetFolderBuilderPro), [PolyLab](https://github.com/GalZajc/PolyLab), [PolyFold](https://podo24.github.io/PolyFold/en/), [Mathigon](https://mathigon.org/) | Edge snap, folding, closure, assemblies and alternate nets. |
| 3D technical references | [Three.js documentation](https://threejs.org/docs/), [manual](https://threejs.org/manual/), [repository](https://github.com/mrdoob/three.js) | WebGL2 renderer, rendering-on-demand, voxel geometry, resource disposal and MIT license candidate. |

### 13.1 Reference investigation protocol

For each selected reference, record URL/version/access date, permitted access, intended educational concept, observed controls, meaningful state changes, validation, alternative solutions, feedback and assistance, reset/undo/recovery, progression, accessibility and limitations. Separate observed behavior from published descriptions and assumptions. Use original mathematical examples and original artwork/UI/characters/branding in Cruxable. Do not copy restricted source, distinctive expression, protected content, question banks or media. Respect terms and access controls. For direct source adoption, record exact version/license, transitive dependencies, notices, commercial distribution compatibility, asset rights, security and measured footprint; require owner approval. No GPL/AGPL or other restrictive dependency is automatically authorized. A permissive license on a repository does not establish rights to every included asset. Prefer independent implementation of small math logic; Three.js is the principal candidate where acquiring a library may materially reduce engineering risk.

## 14. Acceptance and release matrix

These gates are proposed supplements to existing repository gates, not replacements. Each work unit needs an executable acceptance matrix identifying requirement, fixture/test, actual evidence, status and blocker. Use synthetic cases and independently selected holdouts for educational validation as appropriate. Do not mark passed based on design prose. Applicable gates must pass or receive an explicit, lawful, owner-approved scope disposition; safety, known correctness/security defects and qualification boundaries cannot be disguised as passes.

| Gate | Evidence required |
|---|---|
| A01 Scope and traceability | All approved catalog entries mapped to objective, mode, specific mechanics, config and tests; no unauthorized changes. |
| A02 Educational design | Concrete-first, age/reading appropriate instruction; valid examples, alternate strategies and misconceptions; educator review before instructional release. |
| A03 Correctness | Domain invariants; boundaries, malformed inputs, deterministic solvability, all valid alternatives, independent expected outcomes. |
| A04 Learn | Guided sequence and fresh try; no automatic answer credited as independent; recover exact step. |
| A05 Explore | Free manipulation remains after discovery, automatic versus manual output distinguished, reset and optional validated objectives. |
| A06 Play | Unique mechanics, challenge validation, feedback, progress/replay, no speed-only requirement. |
| A07 Number domain | Conservation, regrouping, arbitrary-start count, compare/order, equation truth, unknowns, mental variants, pattern limits; existing seven regressions. |
| A08 Geometry | Attributes vary, fit/rotate, multiple compositions, equal area, accurate solid representations. |
| A09 Measurement/time | Equal units, gaps, overlap, estimation and recorded length; linked hands, 12/half-hour and interval counting. |
| A10 Money/sharing | Integer cents and value vs size, exchange conservation, fair object distribution and equal partitions, fictional currency isolation. |
| A11 Data | Unique observations, ties/zeros, tally at five boundaries, graph correctness/manual response, conclusions based on collected information. |
| A12 Brain Gym | BG-01 bounded occupancy and projection correctness; BG-02 accurate geometry, hinge and closure; Free Build, alternate solutions, save and controls. |
| A13 Accessibility | Keyboard/pointer/touch parity, focus, contrast, non-color alternatives, actual assistive technology/device results, 3D accessible control policy. |
| A14 State/recovery | Versioned config and snapshots, ownership, guest/account changes, invalid records, duplicate commands, rollback/backup, offline restart where applicable. |
| A15 Intelligence compatibility | IC-01–12, objective/criterion mapping and documented uncertainty; no new live integration or shadow evidence. |
| A16 Economy compatibility | Correct Crux currency flow, standalone behavior without ledger, no accidental currency transactions, approved future idempotency/purchase rules. |
| A17 Resource performance | Baseline-relative startup/bundle, input latency, FPS, idle CPU, memory and encoded bytes on representative devices; no hidden unbounded work. |
| A18 Security/rights | Dependency and asset inventories, validation, no arbitrary execution, private learner scope, secure delivery and rollback. |
| A19 Integration/regression | Actual accepted root verification (types, unit/tooling, architecture, build/budgets, licensing/audit, browser suites); focused and full regression, independent review. |
| A20 Owner and release gates | Manual gameplay acceptance, separate educator/accessibility/physical device/privacy and release qualification; all limitations and unresolved blockers recorded. |

For G1-08, reconcile all 54 topics, 19 tools and 19 games, verify 22 content expectations plus mathematical practices, and list any portions requiring adult-led activities. For BG-01/BG-02, confirm the design is age-independent and no unsupported cognitive proficiency claim is made. For all packages, standalone engineering acceptance is distinct from curriculum qualification, real learner processing, school readiness and release. Do not convert a passing synthetic or browser test into evidence of educational efficacy.

## 15. Source register, limitations and next action

### 15.1 Internal source register (actual archive reopened)

- `Cruxable_Grade1_Research_Context.zip` — validated ZIP integrity, commit comment `1871bb1e9d3b61a003c0496021ebdeac31cd024d`; static source review only.
- `docs/milestones/POC/MILESTONE_PLAN.md` — canonical WU sequence, exit gates, proposed WU12 status.
- `docs/master/MASTER_ROADMAP.md` — M1–M8, M2 reuse validation, WU07 boundaries.
- `docs/master/product_v3.1/05_Academic_Games_and_First_Grade_Math.md` — founder's quantity approach, original six-game backlog, arithmetic-focused POC boundaries.
- `docs/modules/PROG-01/WORK_UNIT_ROADMAP.md` and `docs/modules/BRAIN-01/WORK_UNIT_ROADMAP.md` — existing progression, shop, puzzle and reuse planning slots.
- `docs/architecture/decisions/ADR-006-intelligence-evidence-provenance.md` and `docs/work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md` — accepted provenance design and remaining authority/qualification gates.
- Exported learning-foundations domain/runtime, learner-data contracts, public reasoning contract and activity input helper — static implementation/budget context; not a verified new build.
- Research discussion through 2026-12-15 — proposed inventory and game designs; owner's Number Patterns, Intelligence deferral, two-currency economy and final-two-games direction. The conversation is the basis for new design, not evidence of source implementation.

### 15.2 External sources for consolidation

[S1] Georgia Department of Education, *Georgia's K–12 Mathematics Standards*, August 2021, Grade 1 section, printed pp. 16–25, [district-hosted standards PDF](https://media.cobbk12.org/media/WWWCobb/medialib/math-1st-grade-standards.ae382e114242.pdf). Revisited text and selected page images on 2026-12-15. Use the [state standards portal](https://case.georgiastandards.org/) and qualified educator review for final applicability; the portal's JavaScript-only page did not expose text in this review.

[S2] [Georgia Homeroom, Grade 1 Mathematics Standards](https://georgiahomeroom.org/standards/math/grade-1), secondary rendering of state standards, revisited 2026-12-15; used to cross-check expectation numbering. The crosswalk uses short original planning labels, not full reproduction of standard text.

[S3] [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer) and [Three.js repository](https://github.com/mrdoob/three.js), revisited 2026-12-15: WebGL2 requirement and MIT license candidate. A specific version and all distribution obligations still require approval; no dependency has been installed or acquired.

### 15.3 Open decisions and blockers

1. Owner approval of this master specification, names and scope; approve any canonical roadmap amendment before implementation.
2. Exact latest local/public/protected baselines, WU07 completion/authority, WU10 authoring design, WU08–11 prerequisites, M2 disposition and any WU12 insertion remain to be reconciled from current evidence.
3. Economy details (§9.2) and Crux World scope remain open; do not equate current POC shop with the final world.
4. Selected external games need direct lawful behavioral investigation; reference links are research leads, not completed audits. No third-party code/art has been imported.
5. Low-end 3D rendering, actual device input, panel geometry/closure, storage serialization, formal accessibility, educator review and measured budgets remain unverified.
6. No code was built, applied, benchmarked or changed in either repository during consolidation. No new work unit or release is authorized by this document.

### 15.4 Proposed next action

Review this R01 planning candidate. Once accepted, incorporate it through the established documentation-only governance process and reconcile the decision register, master roadmap and affected module plans without changing historical acceptance records. Before the first implementation package, export the current accepted focused context, perform multidisciplinary feasibility/planning review, and define an approved consolidated work request and testable acceptance matrix. Preserve the separate implementation authorization step and do not begin new Intelligence or economy integration before their respective approved foundations are ready.

## Dated scheduling clarification — 2026-12-15 (SD-12)

The owner approved the [G1-01 R02 parallel development amendment](../work_units/CRX-G1-01/PROPOSED_ROADMAP_AMENDMENT.md); see [SD-12](STRATEGIC_DECISION_REGISTER.md#sd-12--parallel-g1-01-educational-development-2026-12-15) and the [master roadmap](MASTER_ROADMAP.md#parallel-g1-01-educational-development-2026-12-15). The original scope, counts, content and scheduling rationale above are retained. For G1-01 only, standalone engineering may precede WU07 completion, WU10, WU08/09, WU11 and M2 after documentation acceptance, fresh context, dependency/scope preflight and separate implementation authorization. The accepted existing configuration foundations are reused; its future preview/authoring integration is deferred, not duplicated. M1 sequence, M2 experiments and integration/release gates remain intact. G1-01 is the next educational expansion work unit; later packages require their own review. Dedicated Learn/Explore/Play catalogs, persistent mode navigation and existing art remain the proposed design direction; visual details and optional scope are not frozen. No live Intelligence, authoring, reward or release authority is granted.

## Dated Batch 1 scheduling clarification — 2026-12-15 (SD-13)

The owner extended SD-12 standalone engineering authority specifically to G1-02 as part of the [Batch 1 work request](../work_units/CRX-G1-02/WORK_REQUEST.md), see [SD-13](STRATEGIC_DECISION_REGISTER.md#sd-13--batch-1-parallel-development-2026-12-15). The full G1-01/G1-02 scope is retained, with a single cumulative implementation delivery, separate internal verification and existing integrated qualification gates. No other planning counts, educational content, future package authority or release requirements change.
