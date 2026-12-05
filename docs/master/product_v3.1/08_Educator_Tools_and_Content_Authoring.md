# Educator tools, Teacher Builder and content authoring

## 1. Teacher Builder as a core product capability

The user specifically favored letting teachers create their own sections. Teacher Builder must be more than assigning existing content. Teachers can assemble custom sections/units containing original lessons, configured educational games, questions, simulations, projects, discussions, assessments and optional narrative missions using reusable, validated no-code templates. A teacher should not need programming skills. Build it on the same content definitions used by official curriculum and the runtime; avoid a second custom-content engine.

| Tool | Audience | Distinction |
|---|---|---|
| Teacher Builder | Authorized educators | Simple no-code creation, classroom publishing, preview and assignment |
| Curriculum Studio | Internal authors and reviewers | Advanced configuration, official standards alignment, educational review, release and localization |
| Educator Library | Educators | Discover, clone, adapt and share appropriately licensed resources |
| Reward/Asset Builder (later) | Internal maintainers | Manage approved catalogs, icons, achievements, cosmetic assets |

## 2. Teacher workflow

1. Create section with title, description, grade, subject and optional skill/standard tags.
2. Add activity blocks; reorder, duplicate, remove and edit them. Allow sections with nested lessons only when necessary.
3. Configure content, instructions, assets, answers, feedback, difficulty, hints and accessibility metadata.
4. Preview as student; test correct and incorrect responses and keyboard/touch navigation.
5. Run schema, asset, answer and safety checks. Flag missing rights, labels or impossible configurations.
6. Save private draft and version; publish to selected class/school if authorized; assign to whole class, group or individual.
7. Observe learning evidence and revise by creating a new version; preserve the content version associated with historical evidence.
8. Export/import a portable learning package if appropriate; reuse and adapt shared resources with attribution.

Example: first-grade science section “Animals and Their Habitats” includes intro (text, illustrations, narration), sorting animals by habitat, matching homes, interactive map, knowledge check and drawing activity. Teachers can select templates and configure data instead of coding a new game. Preview shows student-facing sequence.

## 3. Activity template catalog

| Template | Configurable content |
|---|---|
| Interactive reading/book | Text, images, audio, embedded questions, annotation |
| Matching and flashcards | Pairs, words, images, quantities, explanations |
| Sorting | Categories, items, acceptable placements |
| Sequencing / timeline | Ordered events, algorithms, life cycles, multiple valid orders |
| Number manipulation | Operations, number ranges, groups, running total and regrouping |
| Diagram labeling / map | Image, regions, labels, alt text |
| Quiz / knowledge check | Question types, responses, explanations, evidence policy |
| Branching narrative | Characters, choices, consequences, reflection |
| Simulation | Reviewed model parameters, prompts, experimental goals |
| Creative project | Instructions, tools, deliverables and rubric |
| Logic puzzle | Rules, constraints, known valid solutions |
| Programming puzzle | Sandbox constraints, starter blocks/code, test cases |
| Financial scenario | Fictional resources, budgets and choices |
| Classroom presentation | Interactive display and teacher-led steps |

Number Builder configuration example: addition/subtraction/mixed; within 5/10/20/100 as appropriate; ones always available, optional fives/tens; regrouping; show running total; optional hints; number of problems (e.g. 10). Validate combinations and ensure generated problems are possible. Teachers can tune difficulty without changing math logic. No arbitrary JavaScript or HTML execution. Asset formats, file size, text input and schema versions are constrained.

Teacher-created custom missions can sequence existing activities, attach a themed narrative and define approved achievements/rewards. Enforce reward limits and prevent accidental duplicate or inflated awards. No coin transfers or comparative student profiles.

## 4. Sharing and rights

| Level | Access |
|---|---|
| Private draft/library | Author and authorized collaborators |
| Classroom | Assigned students and authorized staff |
| School library | Authorized school educators |
| Diocesan library | Participating authorized institutions and approved content |
| Public educator library | Later, moderated and reviewed teacher resources |
| Official curriculum | Separate qualified educational review and release process |

Private by default. Sharing requires explicit authorization and suitable rights; teacher/employer ownership may differ. Do not assume teachers can publish third-party books, images or copyrighted official questions. Record creator, provenance, license, source version, attribution, derivative permissions and review status. Support clone/fork, version history, unpublish and reporting/takedown workflows. Public/community sharing adds moderation burden and should not launch until staffed. Never distribute identifiable student work or records in shared content. Prevent unsafe links/uploads, malicious package payloads and unreviewed arbitrary code. Local previews may be available without cloud; hosted publication must revalidate on server.

## 5. Educator Center

Essential: roster and classroom dashboard, searchable curriculum by grade/subject/skill/standard, assignment builder, individual learning evidence, class skill heatmap. High priority: differentiated assignments, intervention groups, recommendations backed by evidence, lesson planning, gradebook, classroom display mode, printable activities. Later: custom assessments, rubrics, portfolios and supported export/integration.

A teacher should be able to select a skill, inspect the evidence and common errors, assign remedial content or override a recommendation. Heatmaps are instructional tools, not public rankings. Earlier fictional first-grade dashboard example: 24 students, 8 assignments, 5 needing review; counts/heatmap are illustrative, not real student data. Do not show XP, coins, avatar levels, village or virtue scores in class comparisons. Report uncertainty, support used and content version. Provide accessible alternatives to charts and printable summaries. Avoid claiming a misconception on the basis of one attempt.

## 6. Parent Center

Answer: what is my child learning, what may need practice, and how can I help? Local POC progress summary, later authorized family accounts/multiple children, suggested practice, printable/off-screen tasks, learning history, content visibility, optional religious packages, session/playtime controls and recreational feature controls. Access must be authorized, not inferred from household name. Do not expose other children or private classroom records. No mandatory screen time or engagement pressure.

## 7. Curriculum Studio publishing process

Author → configure → map objectives and prerequisites → validate (schema, answers, generation, media, accessibility, licenses) → review by appropriate subject/grade specialists → approve → package and publish → monitor feedback → revise/retire. Support lesson/question/puzzle/narrative/simulation/skill graph editors, standards mapping, asset library, localization, review workflow and package publisher. Development-time AI may draft original material, but humans review before release; no required runtime AI. Track versioned manifests, stable IDs, provenance and content dependencies. Approved revisions must not corrupt past learning records. Start with files/CLI and validation tools, not a full visual studio.

## 8. Institutional Center and interoperability

School administrators manage accounts, classrooms, teachers, roster imports, license entitlements, curriculum access, policies, onboarding and authorized reports. Diocese admins manage participating schools, bulk licensing, school-level aggregates, curriculum packages and training, with role-based boundaries; no unrestricted access to every child record. Provide self-service documentation to reduce support labor. Begin CSV import/export and school SSO where appropriate; consider OneRoster, LTI, QTI, CASE and Common Cartridge when demand supports them. Stable internal IDs support later mapping, not proof of standard compliance.

## 9. Implementation stages

POC: versioned configuration schemas and developer-facing JSON/config editor or validator; optional minimal form for Number Builder, local preview. Next: shared template renderer, simple section assembly, local drafts and export/import. School pilot: secure teacher assignments, publication, authorized class access and reports. Later: school/diocesan shared libraries, moderation, broader visual authoring and official studio. Keep UI and content authoring largely client-side; backend only handles authorized sharing, storage, validation, assignment and sync. Avoid building a generic visual programming system before actual template needs emerge.
