# Personal Adventures and virtual economy

## 1. Governing requirements

Cruxable Personal Adventures is an optional, persistent, private progression experience. Its purpose is to make learning enjoyable and provide personal choice and visible growth, not maximize screen time or competitive standing. The user explicitly requires that children cannot view other students' characters or villages and that coins are never purchasable with real money. Earlier suggestions for shared progression worlds, visibly hierarchical status items and public comparisons are superseded.

The same progression engine serves all three products; presentation and catalogs may differ. It must be cheap to implement, maintain, download and run. Use lightweight layered 2D assets, static scenes, data-driven catalogs, event-triggered state updates and local persistence. No dedicated game servers, 3D requirement, continuous simulation or runtime AI.

## 2. Separate measures of progress

| Measure | Purpose | Rules |
|---|---|---|
| XP | Recognize meaningful learning participation and milestones | Accumulates; not an academic grade; no deductions for errors or absence |
| Coins | Personal choice, saving and spending | Earned through activities only; no real-money purchase, conversion, transfer or cash-out |
| Achievements | Recognize specific actions/accomplishments | Private, permanent where earned; not moral or psychometric ratings |
| Mastery | Educational evidence of understanding | Separate system; may update when new evidence appears; never determined by coins or XP |
| Inventory | Cosmetic items, decorations and collections | Private; ownership persists; no paid exclusives or gameplay advantage from family income |

Reward opportunities should be meaningful for learners at every ability level. Independent skill mastery can earn a reward, but guided practice and overcoming difficulties also count. Do not make low-performing learners unable to enjoy customization. Prevent repetitive trivial grinding from being the optimal route to rewards; use meaningful completion criteria and sensible limits. Do not penalize accessibility accommodations or hint use. No academic content is locked behind the reward shop.

## 3. Illustrative economy

Amounts are examples to balance through playtesting, not finalized. Prior proposals used different values; this is the most recent example.

| Activity | XP | Coins |
|---|---:|---:|
| Guided lesson | 15 | 10 |
| Practice set | 20 | 15 |
| Targeted remedial practice | 25 | 20 |
| Newly demonstrated mastery | 50 | 30 |
| Retained skill review | 30 | 20 |
| Brain Gymnasium challenge | 15 | 10 |
| Creative project | 100 | 75 |
| Learning adventure | 150 | 100 |
| Teacher-assigned unit | 100 | 75 |

Avoid accidental double rewards when a single action completes a lesson, assignment and mission; define which bonuses are cumulative and issue each qualifying award once. Earlier demos used one level per 100 XP; thresholds, curves, caps and frequency are open. Levels may unlock cosmetic possibilities but should not produce a conspicuous visual hierarchy of children. Keep numerical XP optional in younger UI. Example: students mastering different age-appropriate skills can all receive 50 XP for genuine progress.

## 4. Character customization

Possible archetypes: Guardian, Explorer, Inventor, Scholar, Ranger, Voyager. All have equal academic access. Allow switching and personalization. Use diverse base appearances, skin tones, hairstyles, clothing, headgear, capes, tools and accessories. Prefer parallel visual styles rather than bronze/silver/gold ranks. Characters should be visually unique, not visibly superior. Keep progression indicators out of shared classroom surfaces.

One common sprite coordinate system and layer ordering: background, cape/back accessories, base body/face, hair, clothes, shoes, headgear, foreground held item. SVG or transparent WebP; color variants via tokens when practical; accessibility labels and preview. Enforce compatible slots and asset alignment. A theoretical 4 bases × 8 hairstyles × 10 outfits × 6 capes × 8 headgear × 12 accessories = 184,320 combinations using 48 assets, assuming all choices are compatible. Actual combinations will depend on compatibility and assets; not a measured catalog.

No need for skeletal animation, avatars walking around worlds or per-user generated images. Optional short CSS animations only while visible; reduced-motion support. Make outfit changes local and instantaneous. No expensive animation requirement for POC.

## 5. Personal world: static diorama

A world is an illustrated scene, not a city-building simulation. Use a background, predefined slots and reusable layered sprites. Children place owned buildings/decorations and choose themes, rearrange and remove items without losing ownership. Optional buildings can link to relevant learning areas but are not required to access them.

Themes: woodland sanctuary, innovation city, coastal kingdom, cosmic settlement; optional forest, desert, space variants. Buildings: cottage, library (literacy), observatory (math/astronomy), laboratory, engineering workshop, technology center, marketplace (financial literacy), museum (history), garden (biology), community center (interpersonal skills), art studio, puzzle tower and optional chapel. Decorations: plants, fountains, boats and paths. Start small (e.g. personal room or six-slot scene). No simulated population, production ticks, building timers, pathfinding, terrain generation or collision system. No village visits, screenshots shared through the product, shared classroom villages or public inventories. Cooperative educational assignments remain separate from progression.

Companions such as dragon, owl, robot and turtle are optional static collectibles with a name and perhaps brief animation. No feeding schedules, guilt, decay or negative consequences for inactivity. No live companion AI.

## 6. Shop and inventory

Fixed, transparent coin prices; permanent catalogs that may expand. Buy known items with earned coins, preview before purchase, show owned status, confirm purchases as appropriate for age, allow saving toward goals and manage equipped items. No real-money purchases, premium currency, cash-out, trading, gifting, random loot boxes, paid exclusive items, artificial scarcity, limited-time pressure, ads or public wealth ranks. Prices and availability are configurable and versioned; no retrospective removal of legitimate purchases solely due to policy changes.

| Example item | Coin price |
|---|---:|
| Inventor goggles | 50 |
| Explorer cape | 75 |
| Guardian shield | 100 |
| Woodland cottage | 150 |
| Flower garden | 40 |
| Stone fountain | 80 |
| Observatory | 250 |
| Adventure boat | 175 |
| Little dragon | 200 |
| Owl | 125 |
| Helper robot | 150 |
| Garden turtle | 60 |

Items may also be earned via XP milestone, specific achievement, adventure completion, project, exploration or teacher-created mission. Use non-hierarchical cosmetic alternatives rather than rare prestige symbols. A savings goal can show current coins, price and remaining amount (e.g. 100 of 250 for an observatory, 150 remaining). Teach budgeting and opportunity cost naturally, not as required purchases or time pressure. Estimates of activities remaining should be optional and not push excessive play. No interest-bearing coin investments needed initially.

## 7. Achievements and adventures

Achievement ideas: Number Ninja (arithmetic skill), Book Explorer (reading), Puzzle Master, Inventor (original project), Second Chance (overcame a mistake), Curious Mind (explored subjects), Memory Keeper (retention), Many Paths (two valid strategies), Mission Complete. Recognize demonstrated actions and avoid labeling children as virtuous or unvirtuous. No public badges or leaderboards. Reward evidence is distinct from mastery.

An optional story mission can combine existing activities without creating a separate RPG runtime. Example: The Broken Bridge—gather materials (Number Builder), measure a crossing (Measurement Workshop), design a bridge (Bridge Masters), cooperate with villagers (interpersonal scenario); reward an engineering decoration or blueprint. Earlier ideas for themed powers (quantification, cartography, communication, automation, diplomacy, etc.) can be represented by cosmetic tools and story events, not a complex power system or gates to curriculum.

Teachers may create optional missions, achievements and rewards from approved templates. Enforce central reward limits and unique identifiers. No classroom progression comparisons. Curriculum assignments remain available outside missions.

## 8. Age-appropriate presentation

Elementary: optional Hero's Journey, visual discoveries, illustrated characters/companions, simple goals. Pre-K–2 can hide XP numbers by default. Middle: Expedition, exploration themes, more mature skill maps, headquarters and collections. High: Legacy, personal goals, sophisticated themes, portfolios and projects; avoid forcing childish avatars. These are provisional presentation labels; children should have agency and an option to turn progression off. A simplified skill tree can show personal skill evidence and next steps, not rank. Students may explore appropriate content outside the tree.

## 9. Privacy and healthy engagement

Only the student (and narrowly authorized support/guardian access if needed) can access their progression state. Teacher dashboards focus on appropriate academic evidence; do not expose student progression as class comparison. Do not expose other learners' worlds or character profiles through APIs, roster endpoints or search. Do not display publicly comparable level badges on classroom screens. Offline shared devices need account/profile separation. Product cannot prevent children from voluntarily comparing screens in real life, so parallel customization paths reduce visible hierarchy.

Use natural stopping points, optional celebrations, parent/teacher controls and reduced motion. No streak penalties, countdowns, constant notifications or coercive retention design. Evaluate whether children voluntarily return, understand concepts and stop comfortably, not whether sessions grow indefinitely.

## 10. Minimal technical implementation

Event flow: validated activity completion → distinct evidence update and progression evaluation → transaction journal + derived balance/inventory/achievement state → UI update → optional later sync. Pure TypeScript rules, indexed local storage, JSON catalog, React/SVG/CSS components. No continuous processing. Unique event/reward IDs and atomic purchase/check-balance/update operations prevent duplicate rewards and negative balances locally. Cloud sync must reconcile concurrent offline purchases and replay idempotently; choose a simple single-device offline wallet policy or explicit conflict resolution before connected release. Treat local state as untrusted for authoritative assessment. Since coins are nontransferable and nonmonetary, proportional integrity is sufficient; no elaborate gaming anti-cheat service.

Example shop record:

```json
{"id":"cape-woodland-001","name":"Woodland Cape","category":"character","slot":"cape","price":75,"asset":"capes/woodland.svg"}
```

Example reward rule:

```json
{"id":"addition-explorer","trigger":"skill_mastered","skillId":"addition-within-20","reward":{"xp":50,"coins":30},"icon":"achievements/addition.svg"}
```

Version schemas, catalogs and rules. Record only identifiers/configuration in user profiles, not per-user copies of graphics. Validate allowed rule types; do not run arbitrary teacher scripts. A future internal Reward and Asset Builder may manage catalogs and preview compatibility. Use small starter assets and lazy-load additional packs.

## 11. POC and later scope

POC proposal: XP, coins, local ledger, small fixed shop, inventory, a few layered character customization options, simple achievements, optional savings goal; simple room optional only if cheap. Later: diorama, companions, optional missions, more themes, teacher rewards and cross-product migration. No multiplayer or complex 3D planned. No monetized currency ever. Test atomic purchases, insufficient funds, idempotent rewards, owned-item persistence, profile isolation, reduced-motion and offline reload; use real child feedback to balance reward values. All figures and graphics remain design concepts, not implemented assets.
