# Cruxable | Character First Education
**Engineering and Development Framework v1.0 — CRX-POC-WU00 documentation baseline — 2026-12-05**

This is a repository-ready planning and governance pack, not an application implementation. Extract the directory into a new repository root (or merge carefully into an existing one; do not overwrite local files blindly). The 15 master product documents are preserved verbatim under `docs/master/product_v3.1/`. The framework operationalizes the later development discussion; it does not approve every historical suggestion.

## Read in this order
1. `AGENTS.md`, `PROJECT_STATE.md` and `docs/governance/PRODUCT_CONSTITUTION.md`.
2. `docs/master/MASTER_MODULE_REGISTER.md`, `docs/master/MASTER_ROADMAP.md`, `docs/milestones/POC/MILESTONE_PLAN.md`.
3. `ARCHITECTURE.md`, `docs/architecture/FUTURE_CAPABILITY_REQUIREMENTS.md` and the relevant contracts.
4. For a selected module, read its plan, roadmap, references and context manifest. Read only applicable governance and source context.
5. Use the workflow and templates to write the active work request only when ready. No future WU is authorized simply because it appears on a roadmap.

## Next action
Review/accept WU00 as a planning baseline. Then open `docs/milestones/POC/NEXT_WORK_UNIT.md` and create the detailed foundation request from the template. The first implementation should establish a working repository, local quality gates and a minimal safe ZIP exporter/applicator. No app source or exporter is claimed to exist today. Initially use small full clean source snapshots; transition to selective dependency-closed packages as code grows. Do not require Codex or a connected repository for routine development.

## Status conventions
**Required** = user-directed or explicit governing constraint; **proposed** = design to evaluate/approve; **deferred** = not in current scope; **accepted** = user-confirmed after verification; **not run** = no evidence. Roadmap slots are planning estimates, not durations or release promises. See `docs/master/FRAMEWORK_DECISIONS.md` for reconciliation and `docs/release/WU00_HANDOFF.md` for verification limits.

## WU01 status update (2026-12-05)
The text above records the WU00 framework history. WU01 is now an owner-verified implementation candidate, with scratch restore and zero-skip infrastructure verification complete; explicit acceptance pending. Read current `README.md`, `PROJECT_STATE.md` and the WU01 implementation/handoff reports. `PACKAGE_MANIFEST.json` is the historical WU00 package inventory, not a checksum list of the live repository after WU01 changes; the new exchange formats use per-package manifests. Preserve historical master product documents unchanged.
