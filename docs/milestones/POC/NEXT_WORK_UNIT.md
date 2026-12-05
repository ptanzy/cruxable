# Next planning item — CRX-POC-WU01
**Not an authorized detailed work request.** WU00 documentation owner review first. No repository has been created or inspected beyond planning materials. Draft the first precise WU when proceeding.

## Intended outcome
Working Elementary skeleton and small context packaging utilities from the beginning. Foundation should allow a first math game, later other activity types, focused testing and reproducible ZIP handoffs. Candidate sub-workstreams: workspace/toolchain; minimal shell/design tokens; test/architecture guardrails; export/apply scripts and fixture verification. Consolidate if practical; no app-wide scaffolding or cloud services.

## Required inputs to draft
Root guidance/state; product v3.1 architecture, performance and POC docs; CORE-01 plan/roadmap/references/manifest; CORE-03/04/05 contract previews; CORE-09 quality policies; architecture future matrix; reuse and ZIP protocols; templates. Check actual environment Node/package-manager versions, expected Windows workflow and dependency restore capabilities. If owner has an existing repo, export clean baseline or supply actual commit/status. If none, work against a new empty baseline explicitly. Verify current toolchain/license candidates before selecting. Choose minimal set with evidence; no heavy renderer, paid dependency or future empty modules.

## Questions to resolve during detailed WU design
npm vs pnpm, compatible Node version, test scripts and targeted packages; manifest schema and hash/apply behavior; PowerShell wrapper vs portable CLI; initial shell route and design tokens; minimal architecture import checks; safe archive fixtures and local commands. Record actual decisions in ADRs if significant. No requirement to implement selective transitive graph pruning in WU01; start small Git-based export and explicit manifest selection, later enhance. Do not make Codex a required dependency.

## Broad acceptance
Runnable shell, exact Windows install/run/test/build instructions, verified foundational test suite; clean source ZIP round trip, explicit manifest and safe dry-run, modified baseline refusal, exclusions and path traversal protection; owner local test and commit gate. No placeholder test results. Prepare `WORK_REQUEST.md` and `ACCEPTANCE_MATRIX.md` only when ready to implement.
