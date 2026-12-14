# ZIP-first, just-in-time development workflow
## Documentation authority

| Category | Authority and scope |
|---|---|
| Mission and permanent principles | [Product Constitution](PRODUCT_CONSTITUTION.md) |
| Approved strategic changes | [Owner Decision Register](../master/STRATEGIC_DECISION_REGISTER.md) |
| Strategic milestones | [Master Roadmap](../master/MASTER_ROADMAP.md) |
| Module definitions and boundaries | [Master Module Register](../master/MASTER_MODULE_REGISTER.md) and its machine-readable [module index](../master/MODULE_INDEX.json) |
| Execution order and WU prerequisites | [Milestone plan](../milestones/POC/MILESTONE_PLAN.md) |
| Module capabilities and applicable slices | Linked module plans and provisional roadmaps |
| Accepted technical boundaries | [Architecture](../../ARCHITECTURE.md) and applicable accepted decisions |
| Accepted baseline and candidate status | [Project State](../../PROJECT_STATE.md) |
| Implementation authorization | Current [WU07B work request](../work_units/CRX-POC-WU07B/WORK_REQUEST.md) and explicit owner-approved revisions; historical WU06 [work request](../work_units/CRX-POC-WU06/WORK_REQUEST.md) |
| Mandatory verification | Current [WU07B acceptance matrix](../work_units/CRX-POC-WU07B/ACCEPTANCE_MATRIX.md) and [Quality Gates](QUALITY_GATES.md); historical WU06 [acceptance matrix](../work_units/CRX-POC-WU06/ACCEPTANCE_MATRIX.md) |
| Executed evidence | Current WU07B evidence disposition in [acceptance matrix](../work_units/CRX-POC-WU07B/ACCEPTANCE_MATRIX.md), exact private independent receipts held outside public source; historical WU06 dated [verification reports](../work_units/CRX-POC-WU06/R06_STRATEGIC_RECONCILIATION.md) tied to commands, environment and candidate |
| Current exchange route | [WU07B focused context](../work_units/CRX-POC-WU07B/FOCUSED_CONTEXT.md#current-b3-delivery-route) and [machine-readable candidate](../work_units/CRX-POC-WU07B/CURRENT_B3_DELIVERY.json); exact package scope and manifest verification still required |
| Independent review | Preserved historical reports, including findings and recommendations |

Follow permanent constraints and explicit owner decisions. An approved delta supersedes earlier planning within its stated scope. Accepted architecture and active work requests govern their respective boundaries. Resolve genuine conflicts with the owner and continue independent scope. Use links for mutable status, order and contracts. Mark outdated planning as historical and preserve source evidence unchanged. Keep expected results, executed results, manual evidence and formal acceptance distinct.

Direct repository work and [secure ZIP exchange](SECURE_INCREMENTAL_EXCHANGE.md) share the same scope, integrity and acceptance requirements. For direct work, capture HEAD, index, working tree and checkpoint before and after. Keep secret detection, path validation, hash verification and rollback for an exchange. A target already present in the checkout must be verified in place. Bind final verification and manual evidence to the actual combined checkpoint before acceptance.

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

## Mandatory documentation reconciliation before acceptance
Record owner decisions, observed defects, suggested enhancements and deferred research in living master/module specifications, not only chat or historical WU records. Distinguish proposed, retained, authorized, implemented, verified, accepted, blocked and deferred. Update applicable context manifests and exporter coverage, reference evidence and explicitly state gaps when the transcript or latest source is unavailable. Preserve historical baselines; never silently upgrade a proposal to implementation scope. Owner reviews documentation reconciliation before final acceptance/commit.

## Verified intermediate revisions (owner-approved during WU06 r04)
Retain the working tree at a verified engineering checkpoint rather than stashing each revision. Use the optional checkpoint-based incremental exchange documented in `docs/governance/SECURE_INCREMENTAL_EXCHANGE.md`. Keep cumulative recovery packages; do not change HEAD/index or formally accept a work unit until all required gates pass. Export focused/planning context from an exact reviewed checkpoint when necessary. An unexpected edit must block exchange and be reconciled explicitly.

## Documentation acceptance gate — owner-approved during WU07B R06

For material architecture, contract, educational, security or capability changes, map affected living documents to the actual implementation and revised gates. Record decisions, alternatives, trade-offs, deferred work and explicit owner authorization; retain historical receipts. Run documentation/link checks in a complete checkout and report missing context or other limitations. Verify consistency before technical acceptance; do not postpone material reconciliation until a later release. Keep private reasoning and oracle materials outside public repository documentation.

## Operational and semantic documentation checks — WU07B R07

For every material candidate revision, distinguish (1) structural existence/link validation, (2) operational consistency, including current applicability, baselines, revisions, scope and authorization, and (3) semantic reconciliation against actual behavior and deferred obligations. Maintain an authoritative current exchange record and cross-check the readable route, manifest and exact scope receipts; label superseded operator instructions historical. The [current B3 route](../work_units/CRX-POC-WU07B/FOCUSED_CONTEXT.md#current-b3-delivery-route), [work request](../work_units/CRX-POC-WU07B/WORK_REQUEST.md) and [acceptance matrix](../work_units/CRX-POC-WU07B/ACCEPTANCE_MATRIX.md) govern this work unit. [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md) records the accepted state. Retain WU06 links as historical authorities. Automated checks of route consistency supplement, never substitute for, independent semantic review and explicit owner approval. No private reasoning or oracle in public documentation.

## B3 R08 guard and verification profile

The WU07B work request and acceptance matrix establish engineering scope. The manifest-bound exchange route records the delivery before approval. [B3 R08 engineering acceptance](../work_units/CRX-POC-WU07B/B3_ENGINEERING_ACCEPTANCE.md) records the final owner disposition. R08 distinguishes native engine results, guard mutation controls, documented provisional policy checks and educational qualification. The current resource-controlled full public profile is specified in [Quality gates](QUALITY_GATES.md#resource-controlled-b3-verification-profile-r08); preserve the earlier failing integrated receipts and the distinction between full and focused execution. Documentation changes are independently reviewed for structure, operational identity and semantics before acceptance.
