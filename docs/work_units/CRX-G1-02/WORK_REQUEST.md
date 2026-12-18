# CRX-G1-02 — Number sense and arithmetic (Batch 1 R02 authority)

**Owner-authorized standalone development; not accepted or released.** Baseline `67e6e610835e8424ae9f7d5305544d73814e1934` on `math/grade1-expansion`. Owner supplied the passing serial baseline verification, documentation checks and export. G1-01 internal review R05 carried forward its remaining 44 qualification gates; no final G1-01 acceptance claimed. Sequential implementation under one cumulative Batch 1 delivery, no intermediate local implementation application. See [SD-13](../../master/STRATEGIC_DECISION_REGISTER.md#sd-13--batch-1-parallel-development-2026-12-15) and [G1-01 work request](../CRX-G1-01/WORK_REQUEST.md). Preserve M1/M2, protected code, existing evidence, approved artwork, configuration, recovery and all original seven-game defaults. No new producer, teacher authoring system or currency ledger. No new dependency or new art in this checkpoint. No commit/push/merge on owner's behalf.

## Approved content scope

The following is the bounded engineering scope from Batch 1 R02, explicitly approved by the owner. Derived from master specification §§3–6, 7 and 12; not an independent new curriculum authority. Preserve learner-facing short, concrete instructions. Each topic has example, supported action, concrete/picture/symbol link, at least two distinct independent examples, retry/help provenance, accepted alternate responses and deterministic validators. No reading/motor-speed proxy for knowledge. All independent tasks conceal the relevant answer before submission. The six G1-01 topics count once in the 26.

| Unit | Additional topic | Representative interaction and validation |
|---|---|---|
| Numbers | How Many? | Count rearranged objects, match/enter cardinality; zero and layouts; no double count |
| Numbers | Read the Number | Match visual numeral to represented quantity through 120; optional local speech only, not compulsory |
| Numbers | Write the Number | Enter numeral for represented quantity, zero digits and 100–120; no handwriting recognition |
| Numbers | Count On and Back | Continue sequences from arbitrary starts in both directions; independent answer before reveal |
| Numbers | Numbers to 120 | Arrange/locate numerals, transition 99/100 and 119/120, no off-grid values |
| Tens and Ones | Make a Number | Construct given total; accept equivalents; canonical decimal decomposition only when requested |
| Tens and Ones | Break Apart a Number | Split/exchange, conserve total, distinguish five grouping from decimal place value |
| Tens and Ones | Ten More and Ten Less | Model +/−10 then fresh mental cases with chart hidden; valid in range |
| Tens and Ones | Compare Numbers | Model and compare two values through 100; greater/less/equal, differing layouts |
| Adding and Taking Away | Take Away | Remove from a set, answer remaining amount; prevent negatives |
| Adding and Taking Away | Count On | Start at a known quantity, add steps, independent answer within 20 |
| Adding and Taking Away | Count Back | Start at known quantity, subtract steps; boundary zero |
| Adding and Taking Away | Make Five and Ten | Fill/group/split; valid complements and bridge-ten models |
| Adding and Taking Away | Adding with Tens and Ones | Within 100, represent join and exchange ten ones; test with/without regrouping |
| Adding and Taking Away | Taking Away with Tens and Ones | Within 100, exchange ten into ones when needed; nonnegative result |
| Adding and Taking Away | Add and Subtract Tens | Multiples of ten, within 100, conservation and endpoints |
| Number Relationships | More or Less | Compare, find difference with paired models; distinguish relation from amount |
| Number Relationships | Find the Missing Number | Unknown start/change/result and both sides of equality; constructive solvability |
| Number Relationships | Turn It Around | Reorder/group addends, verify invariant total; contrast subtraction noncommutativity |
| Number Relationships | Addition and Subtraction Families | Relate part-part-whole and inverse equations, zeros/equal parts without duplicate credit |

Core number-sense range 0–120; ordinary chart labels 1–120; comparison/appropriate arithmetic to 100; strategies within 20 and untimed fluency within 10. No unrestricted global maximum change. Map candidate criteria to 1.NR.1.1–3, 1.NR.2.1–7, 1.NR.5.1–3 and applicable 1.PAR.3.2, 1.MP. Not complete coverage of every story/pattern application, which follows G1-03/04. No claim of mastery or efficacy.

### Tools
- Number Rack: two bounded 10-bead rows, each five/five differentiated beyond color; move coherent groups and count, undo/reset, compositions of eight/ten and alternative arrangements. No physics; accessible selection and incremental controls; bounds 0–20.
- Number Line: bounded range through 120 where appropriate, 1/2/5/10 jumps forward/back, endpoints and interval recording. Use viewport/window rather than squeezing 121 touch controls onto tablet. Test zero/120 boundaries, start/end identity, direction, trail bounds, no implicit wrapping. Keep original Number Jump line semantics or use explicit versioned variants, not reinterpret old recovery.
- Expand existing Number Pieces, Frames, Chart and Balance only to support specified topics, including 5/10/double frames where appropriate, ordinary 120 chart and independently editable balance expressions; retain G1-01 core behavior. Use manageable validated bounds; no mandatory larger board or new asset.

### Play enhancement targets (new configurations/versions, preserve defaults)
Number Builder: grouping/exchange and alternate compositions, hide live totals only in explicit independent variants. Factory Build: tens/ones join and exchange within 100. Factory Break: inverse decompositions and exchange within 100. Make Ten: bridge-ten/complement variants preserving given-cell rules. Number Jump: new forward/back and missing endpoint/start variants, appropriate bounded range and +/−10. Balance It: true/false and missing values with explicit versions, keep Equality Workspace and projection contracts unchanged. Number Explorer: comparisons/order to 100 and numerical sequence/ten-more/less, concealed-answer variants. Selectively extend without changing legacy content IDs or seeds; do not claim new capabilities for unchanged variants. Record what is implemented vs deferred with reason; scope reductions require approval.

### Two distinct new games
Treasure Map: a map/grid search and clue-following mechanic, not a reskin of Number Jump. Find number, before/after, forward/back, +/−10, fill missing grid labels, follow bounded clue sequences. Grid 1–120. For example 28→38 vs 29→30; distinguish numerical +1 from visual right-cell movement at row boundary. Generate targets/clues from valid paths, no unreachable targets; separate explicit independent mental tasks from visible chart support. Native buttons/keyboard/touch, clear focus, no timer, deterministic five-challenge default, saved step/clue progress, meaningful final submission, no reward ledger.
Number Post: route packages to numbered destinations; numeral read, quantity/address match, missing/fix address, numeric entry, tens/ones and mixed digits through 120. For example 42 vs 24 with uniquely labeled mailboxes, 100 vs 10, 120 endpoint. Meaningful answer before automatic routing feedback; optional admitted local narration with visual equivalent, no recognition service. Keyboard/on-screen digit entry, accessible delivery controls, deterministic five-challenge default, recovery preserves exact address, response and help state. No drag-only requirement, no timed scoring, no global teacher config mutation.

See [acceptance matrix](ACCEPTANCE_MATRIX.md). All remaining approved content stays in scope.
