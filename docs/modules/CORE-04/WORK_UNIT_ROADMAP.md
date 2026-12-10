# CORE-04 — provisional roadmap
4 planning slots; estimated 3–6 delivery packages. Rxx labels are local planning slots, not authorized WUs. A POC WU may satisfy multiple slots or a subset; record mapping on acceptance. Reorder, split or consolidate after preflight. Every slot requires global capsule, module plan/state, applicable contracts and tests. Specific selectors below are logical until real code exists.

| Slot | Broad deliverable | Required development context | Entry dependency |
|---|---|---|---|
| R01 | Validated declarative schema | activity registry, config types, fixtures; related current specs, fixtures and tests | Accepted foundation / applicable upstream capability |
| R02 | Deterministic content generation and pack versioning | seeded generators, schema tests, content metadata; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |
| R03 | WU10 developer preview and validation | two versioned template families, goals, solvability and preview parity | WU07 objective mappings and existing WU04/WU05 activity contracts |
| R04 | Publishing and migration | pack manifests, asset hashing, authoring consumers, compatibility; related current specs, fixtures and tests | Applicable earlier slot(s) and actual interfaces |

Before drafting the selected work request, inspect references relevant to its deliverable, actual registry and affected consumers. Require a future compatibility check and scope-appropriate build/reuse evaluation. Module acceptance: Alternate configurations run without engine changes, invalid packs rejected, reproducible generated tasks, explicit compatibility.
