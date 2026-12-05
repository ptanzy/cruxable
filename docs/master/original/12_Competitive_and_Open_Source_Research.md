# Competitive and open-source research reference

## 1. Scope and provenance

This document consolidates the earlier competitive review that informed Master Product Blueprint v2.0 and later discussions. It is a research reference, not a fresh source-code audit, legal clearance, benchmark or guarantee of current vendor features/pricing. Links are public starting points from the conversation; some organizations or repositories may have moved. Verify current source, versions, licenses and claims before integration or publication. Do not copy a competitor's visual identity, question content or proprietary implementation.

## 2. Commercial and nonprofit product benchmarks

| Product | Relevant capabilities discussed | Adoption recommendation |
|---|---|---|
| [Khan Academy](https://www.khanacademy.org/) | Mastery learning, lessons, assignments, teacher dashboards, recommendations | Skill progression, remediation and learning queues |
| [Khan Academy Kids](https://learn.khanacademy.org/khan-academy-kids/) | Recurring characters, collections, young learner content, institutional services | Young-child UI and positive feedback; investigate free learning plus paid institutional services model |
| [IXL](https://www.ixl.com/) | Large skills catalog, diagnostics, recommendations, standards alignment, reports | Granular skill IDs, teacher intervention and evidence-driven practice |
| [CK-12](https://www.ck12.org/) | Customizable digital textbooks, practice, interactive simulations | Modular texts, teacher-curated lessons and authoring |
| [ST Math](https://www.stmath.com/) | Visual mathematical puzzles and representations | Closest conceptual benchmark for original math games; concrete-to-abstract progression |
| [DreamBox](https://www.dreambox.com/) | Adaptive math instruction and educator reporting | Adapt instructional strategy and show actionable learning evidence |
| [Prodigy](https://www.prodigygame.com/) | Adventure, characters, quests, pets, equipment, XP, assignments | Persistent personalization and missions; do not import commercial pressure or social comparison |
| [Brilliant](https://brilliant.org/) | Interactive conceptual explanations and visual problem-solving | Mature secondary UI and manipulable models |
| [Math Learning Center](https://www.mathlearningcenter.org/apps) | Number Rack, frames, manipulatives and exploration | Groups of five and ten, accessible open-ended exploration |
| [Code.org](https://code.org/) | Grade-specific programming courses, creative tools, teacher resources | Block-to-text progression and offline activities |
| [Scratch](https://scratch.mit.edu/) | Creative visual programming and projects | Local project creation and approachable programming UI; no required social network |
| [NGPF Arcade](https://www.ngpf.org/arcade/) | Financial decision games and simulations | Practical fictional finance scenarios |
| [Second Step](https://www.secondstep.org/) | Interpersonal lessons, scenarios and classroom activities | Real-world practice, teacher discussions and multiple perspectives |
| [PhET](https://phet.colorado.edu/) | Interactive mathematics/science simulations | Model/view separation, experimentation and instrumented representations |
| [Kolibri](https://learningequality.org/kolibri/) | Offline learning and content channels | Versioned downloadable content, local operation and sync |
| [H5P](https://h5p.org/) | Reusable interactive authoring types | No-code configurable activities, branching stories and interactive books |

The preceding review cited an example Khan Academy Kids institutional partnership at $5/student alongside free individual use. This was a historical example, not current verified pricing or a proposed Cruxable price. IXL catalog sizes and other vendor claims should be verified rather than treated as fixed specifications. The product opportunity is synthesis, not assertion that no competitor offers similar features.

## 3. Public implementations and architectural lessons

| Repository | Technology / pattern from earlier review | Reuse decision |
|---|---|---|
| [learningequality/kolibri](https://github.com/learningequality/kolibri) | Python/Django, Vue, local content and database, offline distribution, plugins | Study package/channel and offline patterns; do not adopt full server stack for browser-first POC |
| [Kolibri stack notes](https://github.com/learningequality/kolibri/blob/develop/docs/stack.rst) | Architecture overview | Verify path/current architecture |
| [learningequality/studio](https://github.com/learningequality/studio) | Separate curation/authoring and distribution | Internal Curriculum Studio precedent |
| [learningequality/morango](https://github.com/learningequality/morango) | Database replication and peer synchronization | Study versioning, deduplication and conflict resolution; application-specific sync for Cruxable |
| [GCompris-qt](https://github.com/gcompris/GCompris-qt) | Qt Quick/QML/C++, modular educational activities | Study activity structure; avoid wholesale desktop stack adoption |
| [PhET development overview](https://github.com/phetsims/phet-info/blob/main/doc/phet-development-overview.md) | Reusable simulation libraries and separated models/renderers | Study model/renderer boundaries and accessibility |
| [phetsims/joist](https://github.com/phetsims/joist) | Shared simulation shell/navigation | Architectural reference |
| [phetsims/scenery](https://github.com/phetsims/scenery) | Scene rendering | Architectural reference |
| [phetsims/axon](https://github.com/phetsims/axon) | Observable model state | Architectural reference |
| [phetsims/tandem](https://github.com/phetsims/tandem) | Simulation instrumentation | Reference for events and evidence |
| [phetsims/scenery-phet](https://github.com/phetsims/scenery-phet) | Reusable simulation components | Reference for component reuse |
| [Khan/perseus](https://github.com/Khan/perseus) | Widget-based exercise editor and renderer; previously identified as MIT | Evaluate limited reuse versus lean original renderer; verify licenses/dependencies |
| [oppia/oppia](https://github.com/oppia/oppia) | Branching lessons and targeted feedback | Study misconception-directed instruction and authoring |
| [h5p](https://github.com/h5p) / [branching scenario](https://github.com/h5p/h5p-branching-scenario) | Configurable interactive content types and scenario definitions | Study template schemas and authoring; evaluate runtime and licensing |
| [scratchfoundation/scratch-vm](https://github.com/scratchfoundation/scratch-vm) | Visual program execution virtual machine | Study/evaluate when CS track is developed |
| [code-dot-org/code-dot-org](https://github.com/code-dot-org/code-dot-org) | Educational coding platform | Study curriculum structure, labs and sandboxing |
| [Blockly](https://github.com/RaspberryPiFoundation/blockly) | Visual block editor; previously identified as Apache-licensed | Evaluate for CS expansion; verify current official repository and license |
| [Lichess source](https://lichess.org/source) | Strategy, chess engines, puzzles and analysis | Study strategy/puzzle patterns; review licenses and avoid adopting full online service |

PhET licensing warrants special attention: the previous review distinguished code/library licensing from distribution and commercial use of simulation files. Do not assume any particular simulation or media is available for incorporation into a paid product. Verify current license at https://phet.colorado.edu/ and obtain permission where necessary. Similarly review copyleft implications of GCompris, H5P components, chess engines and all other dependencies rather than infer rights from public source visibility. A license check is a release gate, not a one-time list.

## 4. Standards and educational references

| Reference | Application |
|---|---|
| [1EdTech specifications](https://www.1edtech.org/specifications) | OneRoster roster exchange, LTI LMS integration, QTI question interchange, CASE standards/competencies, Common Cartridge content |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Accessibility target and test criteria |
| [CAST UDL guidelines](https://udlguidelines.cast.org/) | Multiple ways to engage, represent and express learning |
| [IES What Works Clearinghouse](https://ies.ed.gov/ncee/wwc/) / [math practice guide reference](https://ies.ed.gov/ncee/wwc/PracticeGuide/26) | Concrete representations, developmental progression, intervention and number lines; verify appropriate guide |
| [Georgia Department of Education](https://www.gadoe.org/) | Grade-level academic standards; verify current edition |
| [CSTA](https://csteachers.org/) | K–12 computer science standards and grade bands |
| [Council for Economic Education](https://www.councilforeconed.org/) / [Jump$tart](https://www.jumpstart.org/) | Personal finance grade-band standards |
| [College Board](https://www.collegeboard.org/) | Current PSAT/SAT/AP specifications and rights |
| [ACT](https://www.act.org/) | ACT specifications and rights |
| [NCEA](https://ncea.org/) | Catholic school market context; current data needs verification |
| [IRS charities and nonprofits](https://www.irs.gov/charities-and-nonprofits) | Tax-exemption and charitable organization considerations; professional advice required |
| [Georgia Secretary of State](https://sos.ga.gov/) | Entity and charitable registration requirements |
| [FTC COPPA resources](https://www.ftc.gov/business-guidance/privacy-security/childrens-privacy) | Child privacy requirements; verify current rule and applicability |
| [US Department of Education student privacy](https://studentprivacy.ed.gov/) | FERPA and educational records; verify applicability |

Technology evaluation references: [Dexie](https://dexie.org/), [Workbox](https://developer.chrome.com/docs/workbox/), [Cloudflare developer docs](https://developers.cloudflare.com/), [Vitest](https://vitest.dev/), [Playwright](https://playwright.dev/). These links are pointers for future work, not newly validated implementation decisions.

Naming history references from earlier discussion: [LearnFun](https://learnfun.in/), [WordLight](https://wordlight.org/), [Cruxible software](https://www.cruxible.ai/), [Cruxible educational app](https://apps.apple.com/us/app/cruxible/id6757106633), [Crucible Institute](https://thecrucibleinstitute.com/), [USPTO trademark search](https://www.uspto.gov/trademarks/search). Earlier search noted CRUCIBLE serial 97864640; verify current status and scope rather than treat a filing as an enforceable registration. Cruxable and Character First Education have not been cleared.

## 5. Build versus reuse

| Build as Cruxable-specific | Evaluate/reuse suitable libraries |
|---|---|
| Original math games and pedagogical models | Graphics primitives, SVG/CSS, specialized rendering only where needed |
| Skill graph, educational evidence, adaptive policies | IndexedDB abstraction, schema validation, PWA tooling |
| Progression, closed coin economy and catalogs | Standard authentication protocols and audited libraries |
| Content schemas, builder integration and validation | Blockly/text editors, suitable puzzle or chess engines |
| Original reviewed curriculum or properly licensed content | Physics and graphing libraries when justified |
| App-specific offline synchronization and authorization | Study established sync patterns, use managed infrastructure where appropriate |

## 6. Comparison: original plan to current baseline

| Original direction | Research-driven expansion |
|---|---|
| Six first-grade math games | Interactive lessons, manipulatives, evidence models and validated generation |
| Basic grade-based progression | Skill prerequisite graph, misconception hypotheses, retention and transfer |
| Separate academic subjects | Modular subject packs, interdisciplinary projects, standards mapping |
| Brain Gymnasium | Broader cognitive taxonomy, puzzle library, local strategy/constraint engines |
| Discovery Workshop | Open-ended labs, programming studios, practical simulations |
| Test prep | Distinct practice, diagnostics, assessments and original test content |
| Basic teacher/parent dashboards | Educator Center, Teacher Builder, Curriculum Studio, sharing, institutional tools |
| Local-first app | Versioned packages, transactional storage, offline recovery/sync, explicit trust boundaries |
| Low-cost Catholic schools | Mission-driven business, alternative nonprofit models, access entitlements |
| Character/XP idea | Private XP, earned coins, data-driven shop and 2D diorama, no social comparison |

Research limitations: prior public product descriptions and repository documentation informed these recommendations. No complete line-by-line audit, hands-on benchmark of every competitor, experimental efficacy validation, current legal review or dependency compatibility check was conducted for this pack. Prior research citations are represented as human-readable public links rather than ephemeral chat citation IDs.
