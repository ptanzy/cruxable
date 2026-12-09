# ADR-005 — Bounded quantity, validated content and generic activity foundations
Status: accepted WU02 foundation; owner commit confirmed (`9fda5e0961fbef6807acc07e0033707ebe507221`). Date: 2026-12-05/06. Modules: ACAD-01, CORE-03, CORE-04, LEARN-01.

## Context and alternatives
Approved WU02 rev 1, after WU01 acceptance. Considered separate domain/content/runtime packages, one generic game engine, math-specific reducer coupled to UI, schema libraries and drag libraries. Existing React/native controls and pure TS satisfy the bounded synthetic proof without dependency or renderer overhead; research in WU02 RESEARCH_AND_DECISIONS. No third-party source/assets copied.

## Decision
One private workspace with narrow public subpaths and enforced internal edges; avoid workspace proliferation until independently used boundaries warrant split. Quantity v1: 1/5/10, 120 total across two piles, positive count, six reversible exchange recipes; cap not a curriculum grade limit. Decimal view separates tens digit, hundreds and tens count. History drops oldest successful snapshot at 120. Declarative JSON v1 uses exact fields, bounded copying, registry and skill resolution, closed text keys, no remote assets. LCG uint32 plus ascending DP feasible targets; canonical tuple problem ID. Generic registry/lifecycle: registered trusted descriptors, validated input, immutable state/actions/results, explicit completion, no clock, reward/evidence writes or persistence. Synthetic adapter and standalone native-control test harness on 5176, no shell dependency. Preserve existing WU01 gates and add explicit graph guards including no WU02 shell imports (revisit when WU03 authorizes lazy import).

## Future fit / limitations
Three products share pure logic and separate skins; numeric quantity range/denominations can expand via a new math contract without changing shared runtime. Nonmath synthetic text adapter verifies nonnumeric state/outcome without skill requirement. Brain Gymnasium, Discovery Workshop, Interpersonal Skills, CS and Financial Literacy use specialized adapters, not math-as-universal model. Teacher Builder later supplies validated content; optional future asset/locale/provenance schemas need explicit version support. Generic lifecycle trusts registered code; does not sandbox hostile JavaScript/Proxies. Raw JSON text is the external content boundary. No persistence, event pipeline, assessment, progression, gameplay or final branding. No hundreds token in v1; future scope preserved.

## Dependency, performance and verification
Only internal workspace link and record added; all external lock entries and notices unchanged. Source-only strict typecheck and 26 fallback assertion cases pass; local AST import review passes. Historical sandbox DNS block resolved for owner verification: Windows full verify passed; production size unchanged (63,468 gzip / 200,840 raw). Benchmark recorded in TEST_RESULTS; no low-end certification. Reconsider when second real domain, actual learner activity, larger quantities or teacher content demands new version. Owner directed closeout after local verification; no instructional release approval.

## WU03 B accepted engineering delta
`./composition` adds `createNumberBuilderComposition` and `NumberBuilderAction` without changing the original synthetic adapter API or generic runtime. Two piles; explicit reset-piles action resets history, not coordinator evidence. The Elementary app declares the existing internal workspace dependency. Graph exception applies only to `apps/elementary/src/number-builder/`; outside that subtree eager imports are prohibited (dynamic edge only). Public subpath, domain purity, cycles and other rules unchanged. React/native CSS, HTML and SVG retained; no new external dependencies. Per-session coordinator remains product-local until another real activity justifies shared abstraction. Pinned local gate passed for r02; engineering acceptance recorded separately.

See `docs/work_units/CRX-POC-WU03/ACCEPTANCE_REPORT.md` for current owner acceptance, manual evidence, explicit deferrals and release restrictions.

## WU04 proposed extension (planning only)
Owner-approved design preserves Quantity v1 and introduces separate bounded number groups and ten-frame domains, trusted validated configuration and narrow lazy activity boundaries. No change to accepted implementation until explicit authorization. Exact public APIs and dependency graph delta to be recorded following focused source review. See WU04 TECHNICAL_SPEC.

## WU04 candidate implementation decision
Add bounded group instances and frame as separate domains; keep Quantity v1 exact. New trusted adapters share checked lifecycle and content envelopes; factorySkills is an additive catalogue, retaining the composition-v1 catalogue unchanged. WU04 presentation is deliberately separate from accepted Number Builder. Default progressive first five examples are stable; same config/seed reproduces IDs and content, ordinary replay chooses a fresh seed; later seeded selections may vary. Existing architectural restrictions retained and extended narrowly. See WU04 reports for candidate evidence and owner verification requirements.

## WU04 closeout disposition
Owner accepted the narrow additive domain and activity contracts for engineering POC closeout after the full Windows gate. Manual and educational release checks remain deferred; no broader domain or package rewrite authorized.

## WU05 planning extension
Owner-approved additive domains and three activity adapters; keep prior mathematical contracts and avoid universal Practice coupling. See WU05 TECHNICAL_SPEC. No executable changes until explicit implementation authorization.

## WU05 candidate implementation
Add pure bounded line, equality, comparison/order/sequence operations, three trusted adapters and provisional skill mappings. Preserve Quantity v1, group/frame and all prior public exports. No new dependency or persistence; exact configuration restrictions, bounded generation/history. See WU05 technical specification and implementation report. Official verification pending.
