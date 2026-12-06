# Content, skill and deterministic fixture specification — authorized v1
Owner explicitly approved synthetic-only fixtures and cap 120; hundreds deferred, not removed. Educator review before learner-facing release. See FUNCTIONAL_SPEC.md for actual contract.
## Educational intent
First-grade whole-number composition foundation only. ACAD-01 specifies tens/fives/ones, five as grouping; six games teach distinct strategies. Use concrete quantity representations before symbols, label tens and ones accurately, accept varied strategies; never infer mastery from equality or speed. First-grade full range and scope await educator/owner review. Proposed technical domain cap 120; initial synthetic default target 0–20, alternate 21–99 and boundary 100–120 only as math/QA fixtures, not assigned student progression. No hundred token unless omitted product v3.1 documentation requires it; see owner gate. 0 is a valid empty quantity. No time, reward, or forced minimum moves. No final student instructions or graphics; fixture copy original.

## Envelope contract (example, not executable content)
```json
{
  "schemaVersion": 1,
  "contentId": "crx.math.composition.fixture",
  "contentVersion": 1,
  "activityId": "crx.math.composition",
  "kind": "math.quantity-composition",
  "generatorVersion": 1,
  "locale": "en-US",
  "skillIds": ["math.number.compose"],
  "provenance": {"origin": "original-cruxable", "reviewStatus": "synthetic-only"},
  "instructionKey": "math.compose.target",
  "feedbackKey": "math.compose.feedback",
  "config": {"minTarget": 0, "maxTarget": 20, "denominations": [1,5,10], "maxTotal": 120}
}
```
All shown fields required for this kind v1. IDs nonempty lower-case ASCII segments `[a-z][a-z0-9-]*(\.[a-z0-9-]+)*` max 80, version integers 1..2^31-1; schema/generator/kind support exactly 1/current known kind; contentVersion positive and included in problem identity, not silently migrated. Locale only en-US in fixture; other locales future extension, reject unsupported for v1 (no global language restriction). Skill references 1..8 unique known IDs. Provenance exactly original-cruxable/synthetic-only, no copied items. Instruction/feedback keys from closed fixture dictionary; no arbitrary HTML/text rendering. Assets absent; future optional versioned manifest references, no v1 remote or embedded asset field. Config exact keys as above, min/max/maxTotal safe integers 0..120, min<=max<=maxTotal; denominations nonempty unique subset of 1,5,10, order semantically irrelevant canonical ascending; no implicit ones. Reject if no reachable target in inclusive range (below). Strict unknown keys, supported versions and resource limits from TECHNICAL_DESIGN. Validate all fields before generation. Errors e.g. INVALID_TYPE, OUT_OF_RANGE, DUPLICATE_ID, UNKNOWN_SKILL, UNSUPPORTED_VERSION, UNKNOWN_KIND, UNKNOWN_FIELD, UNSATISFIABLE, LIMIT_EXCEEDED; path identifies field. No partial pack accepted.

## Seed and problem generation
Use versioned simple deterministic uint32 PRNG, no external package. Seed exact integer 0..4294967295; zero valid. Proposed generator v1: one 32-bit LCG step `next = (Math.imul(1664525, seed) + 1013904223) >>> 0` then index `next % feasible.length` (minor modulo bias acceptable for synthetic fixtures, no statistical fairness claim). Enumerate targets min..max ascending (<=121); feasible if reachable using enabled denominations without exceeding maxTotal; reachability dynamic programming or exhaustive loops using independent test oracle. No need to output one fixed strategy for learner; provide constructive witness for QA from deterministic predecessor (choose ascending denomination at ties), not as only accepted answer. Config with only 5 and 10 and range 1..4 rejects; range 1..6 generates 5 only; zero reachable for any nonempty set. Valid default no missing targets. Same normalized config+seed+versions yields same problem ID/target/witness; stable tuple of contentId, contentVersion, generatorVersion, normalized config (including caps and sorted denominations), seed, no random UUID, timestamp or platform hash. Use explicit canonical serialization/tuple, no accidental collision from separators; no cryptographic claim. Seed is caller-supplied; future variation/session sequence deferred. Validate witness sums and constraints, target in range. Do not use rejection loops, unbounded recursion or global RNG. Problem data immutable, no mutating source config. Replay tests across separate process/browser if possible; known answers: seed 0 next 1013904223 => default index 10 (1013904223 % 21 = 10); verify with independent arithmetic; seed 1 next 1015568748, index 12 (verify before freezing golden). For nontrivial range 1..6 with [5,10], any seed target 5. Golden values recalculated from spec if transcription error; changing algorithm requires explicit generatorVersion change.

## Internal skill catalog (provisional educational mapping)
Stable IDs, catalogVersion=1, subject=mathematics, grade=1, original label/description, provenance URL/standard version, mapping status=provisional, reviewer=null. IDs are not standard codes and never depend on locale. Minimal three entries: `math.number.compose` (represent same number using groups; tentative Georgia NR.1.2/NR.1.3), `math.number.group-five` (group five as counting strategy, supporting rather than standalone standard), `math.number.place-value` (distinguish tens and ones; tentative NR.1.3, confirm exact item). Georgia official CASE SY2023–24 grade-1 record is reference, not claim of current/complete alignment; exact codes/descriptions and current edition must be checked with educator before instructional release. See RESEARCH_AND_DECISIONS. Verify unique IDs and resolve all fixture references; no prerequisite graph, mastery threshold, score or grade lock. Curriculum mapping can later change version without reusing skill ID for changed competency.

## Required fixture cases (independent expected values)
| Case | Input | Expected |
|---|---|---|
| F01 | empty, 17 ones, 3 fives+2 ones, 1 ten+1 five+2 ones | 0,17,17,17; three valid representations |
| F02 | 9/10/19/20/99/100/120 | exact total and place-value view; 100 ten tens; no five column |
| F03 | five ones -> five -> five ones; two fives -> ten -> two fives; ten ones -> ten -> ten ones | conserve total, exact reverse |
| F04 | transfer 2 fives from {fives:3} to {ones:2} | source 5, destination 12, combined 17; input unchanged |
| F05 | add/remove one five on total 10 | 15/10; invalid remove from empty rejected |
| F06 | missing supply, same-pile transfer, forbidden denomination, invalid count, cap+1 | typed rejection, no history/state change |
| F07 | reset/undo after success + rejected action | exact prior snapshot; no undo for rejection; reset empty history |
| F08 | fixed target 0, fixed target 120, default seeds 0/1/max uint32 | valid problem/witness, deterministic; zero can complete without actions |
| F09 | alternate range [1,6] [5,10]; [1,4] [5,10] | target 5; latter rejected |
| F10 | reversed denominations, reordered JSON keys | same problem identity/target; changed seed or normalized config changes identity |
| F11 | invalid versions, IDs, duplicate skill/denom, unknown skill/kind/field, reversed range, cap, malformed JSON | path/code, no generator called |
| F12 | NaN/Infinity/-1/1.5/unsafe int/string, __proto__/constructor/prototype, accessor, 16KiB+, deep/oversized arrays, function/HTML/URL | reject safely; no code execution/side effects |
| F13 | same target solved by different sequences including overshoot then correction | same numerical correctness; no forced greedy path |
| F14 | lifecycle ready→active→suspended→active→completed→reset | no persistence; illegal transitions and duplicate completion rejected |
| F15 | nonnumeric synthetic adapter (text token) | same lifecycle, no numeric answer constraint or skill requirement in generic runtime |

Property coverage: enumerate every total 0..120 and all valid count triples under cap (independent nested loops); test recipe legality and inverse for every valid triple; enumerate all seven nonempty denomination subsets and fixed targets 0..120 with independent reachability oracle; 256 fixed seeds across default/alternate configs and edge seeds; deterministically sample 1,000 action sequences with fixed seed and report failing sequence. Verify unchanged inputs (deep frozen fixture), cap, equality, invariant, deterministic identity, reset. No external property framework needed; use Vitest tables/loops, not implementation as oracle. Test cases must log reproducible seed/config on failure. No large generated banks committed.
