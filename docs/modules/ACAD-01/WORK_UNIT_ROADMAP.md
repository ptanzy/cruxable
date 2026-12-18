# ACAD-01 — provisional roadmap
7 planning slots; estimated 6–9 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | Quantity and generator foundation | number models, config validation, deterministic tests; related current specs, fixtures and tests | Accepted foundation / applicable upstream capability |
| R02 | Number Builder | quantity groups, accessible controls, running total, evidence; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | The Factory: Build It Up, The Factory: Break It Down, Make Ten | bounded group assembly/separation, ten-frames, common feedback; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R04 | Number Jump, Balance It, Number Explorer | number lines, equality, magnitude, sequences; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R05 | Grade-1 review and remediation | skill graph, independent transfer, teacher review; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R06 | Time, money, shapes, measurement and data | math models, reusable visuals, skill packs; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R07 | Later fractions, algebra, geometry and statistics | new domains, graphing/rendering, course mapping; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: Quantity conservation, valid generators, multiple legitimate strategies, keyboard/touch, educator-reviewed scope and transfer.

R04 WU05 consolidated planning: `docs/work_units/CRX-POC-WU05/WORK_REQUEST.md`. Preserve accepted R01–R03.

## Future expansion mapping — 2026-12-15

See the [Educational Expansion Master Specification](../../master/EDUCATIONAL_EXPANSION_MASTER_SPECIFICATION.md), §12. G1-01 foundations spans R01/R05 and accepted WU10; G1-02 and G1-03 extend the accepted numerical foundations within future R05 scope (R02–R04 remain historical accepted slices, not reopened); G1-04–07 map to R06; G1-08 is integrated Grade 1 review across R05/R06. R07 remains later-grade planning. These mappings are provisional, not extra slots or revised delivery estimates. Preserve M1/M2 gates and require separate work requests; no parallel lesson engine or live Intelligence integration.

## G1-01 R02 scheduling clarification (2026-12-15)

[SD-12](../../master/STRATEGIC_DECISION_REGISTER.md#sd-12--parallel-g1-01-educational-development-2026-12-15) authorizes parallel standalone development timing for G1-01 only, subject to documentation acceptance, fresh context, preflight and separate implementation authorization. The R01/R05 mapping above is unchanged; “accepted WU10” is an integration/preview parity boundary, not a standalone prerequisite. Use the [G1-01 R02 work request](../../work_units/CRX-G1-01/WORK_REQUEST.md) and its [44-gate acceptance matrix](../../work_units/CRX-G1-01/ACCEPTANCE_MATRIX.md). Preserve M1 canonical ordering, M2 integrated qualification, existing slots and later package review. Do not create a competing authoring framework.

## Batch 1 scheduling clarification (2026-12-15)

[SD-13](../../master/STRATEGIC_DECISION_REGISTER.md#sd-13--batch-1-parallel-development-2026-12-15) extends the G1-01-only timing exception above to G1-02, following internal G1-01 review with all outstanding gates carried forward. The [G1-02 work request](../../work_units/CRX-G1-02/WORK_REQUEST.md) records approved scope, and [B01–B16](../../work_units/CRX-G1-02/ACCEPTANCE_MATRIX.md) supplements A01–A44. Single cumulative delivery; no acceptance claimed; R01–R07 slots and canonical M1/M2 remain intact.
