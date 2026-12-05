# ZIP-first, just-in-time development workflow
## Planning cadence
1. Maintain master plan, atlas, dependency map and future capability matrix. Modules can be revisited across milestones; do not finish all grades before a vertical slice. Use one canonical ID per WU; atlas slots are not authorized WUs.
2. Select a module or milestone slice. Upload a small planning pack: global capsule, module plan/roadmap/references/state, relevant contracts, component inventory and downstream needs. No unrelated source needed. Research current implementations and decide build/reuse. If interfaces insufficient, request specific source or use a small spike.
3. Generate only the next coherent work request (or a consolidated group with internal gates). Specify exact in/out scope, baseline, files/interfaces, cases, tests, acceptance, dependencies, risk and rollback. Resolve important choices before implementation. Record new WU ID in milestone and module state; do not double-count cross-module work.
4. Export dependency-closed context. Preflight: validate baseline/file hashes, package completeness, required documents, source/test scope, dependency availability and missing items. Compare actual code to plans. No destructive action outside authorized scope.
5. Implement in manageable workstreams; test domain logic then UI/integration. Inspect diffs and license changes. Update accepted-spec proposals, component registry, ADRs, manifest and test evidence. Return replacement files and explicit deletion list, not unrelated tree.
6. Owner previews/applies locally, runs integrated gates and manual/browser acceptance. Corrections use revision IDs and new verified baseline if required. Do not claim full acceptance based on focused tests. Owner commits/pushes only after acceptance.
7. Record actual accepted baseline, archive active request/report, merge changes into living specs and refresh context capsule. If work rejected, retain previous accepted spec and mark current changes pending.

## Scope control
Choose smallest number of coherent deliveries that can be reliably implemented and reviewed. Split risky cross-module changes; combine adjacent low-risk tasks if dependencies and tests are clear. WU00 is documentation; WU01 establishes scripts and tooling. Never create future work-unit specifications merely to fill a folder. Module plans have broad acceptance objectives; only active WUs have executable acceptance matrices.

## Tool independence
ChatGPT with uploaded ZIPs is primary; owner owns Windows runtime, Git and device acceptance. Codex optional for repo-wide operations or environment-specific work. An agent may lack package-network access, browser binaries or full source: report limits and provide exact local commands, not fictitious pass counts. No background promises.
