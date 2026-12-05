# Future compatibility checklist
Do not implement capabilities solely because they appear here. Preserve a credible extension path; review at design of every consequential contract. Mark direct support, extension, migration or conflict and justify. Extensions are acceptable; unnecessary rewrites or violations require alternatives/ADR.

| Future requirement | Preserve now | Later proof |
|---|---|---|
| Three grade-band apps | product-agnostic domain/config, no Elementary imports | second shell reuses engine |
| All grade levels/remediation | stable skill IDs, configurable ranges and age skin | cross-grade content in age-respectful UI |
| Literacy/accessible media | evidence supports typed payload variants, not numeric only | text/audio activities |
| Brain Gymnasium | recreational completion separate from mastery | puzzle earns rewards without academic score |
| Interpersonal | branching state, contextual feedback, multiple valid responses | story slice |
| Science/engineering | bounded stateful simulations and model/view boundary | model tests, optional graphics |
| Computer science | specialized sandbox execution boundary | constrained Robot Rescue; no arbitrary code |
| Discovery | open-ended artifacts and qualitative evidence | project/rubric flow |
| Exams | policy-controlled hints/timing/accommodations; no fabricated scores | independent assessment mode |
| Teacher Builder/Studio | validated declarative configs, stable versions, preview runtime | new config without code change |
| Private progression | event consumers and profile-scoped data, no peer endpoints | privacy/ledger replay tests |
| Offline/sync | stable IDs, versioning, idempotency, explicit conflict handling | offline restart and future multi-device test |
| Institutions | data ownership, role and entitlement boundaries separate from activity | tenant isolation and assignment checks |
| Localization | strings/content separate, text/audio optional, layout flexibility | alternate locale and accessible input |
| Business/access flexibility | licensing/entitlements independent from game rules | school bundles/subsidy policy |

Use a small reusability milestone after math POC: recreational puzzle, branching story and simple robot/programming activity. Validate assumptions with actual implementations before scaling. Avoid generic plug-in system or cloud infrastructure unless these slices justify it.
