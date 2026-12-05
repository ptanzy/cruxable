# Master software architecture

## 1. Architectural direction

One modular TypeScript codebase, three independently packaged/licensable student applications, common educator tools. Local-first, offline-capable, static-content-first and privacy-first. All normal gameplay and learning calculations execute on the device; a small cloud control plane handles only functions that genuinely require shared trust or remote coordination. Architecture is a proposed baseline, not an existing implementation.

The local POC uses React, TypeScript and Vite, with deterministic domain logic, SVG/CSS interfaces, versioned activity definitions, IndexedDB persistence, service worker caching and automated tests. Add dependencies incrementally. No full engine platform, microservice fleet, mandatory runtime AI or school backend before justified.

## 2. Logical architecture

```text
                     STATIC DISTRIBUTION / CDN
                 application bundles + content packs
                              |
         +--------------------+--------------------+
         |                    |                    |
    Elementary             Middle                High
    product shell           product shell         product shell
         +--------------------+--------------------+
                              |
                  SHARED CLIENT RUNTIME
   Activity registry / renderer / accessibility / audio / navigation
          Subject models + interaction / puzzle / simulation engines
      Skill graph + learning evidence + adaptive recommendations
          Progression / coin ledger / shop / inventory / scene
            Content validation + configuration / local reports
                              |
               IndexedDB / cached packs / outbox
                              |
             Authenticated batched sync when connected
                              |
                   MINIMAL CLOUD CONTROL PLANE
       Identity / tenant authorization / entitlements / rosters
       Assignments / validation / sync / authorized aggregates
            Relational records + object storage + backups
                              |
     Teacher Builder / Curriculum Studio / Institutional administration
             authoring, review, packages, authorized publication
```

Deployment options: standalone local PWA for prototype/families; connected SaaS for schools, same gameplay runtime with central records; optional local edge distribution server for poorly connected institutions only if demonstrated demand. A local edge server is not a requirement for ordinary offline use. No always-on gameplay servers. Separate domains or subdomains are a later deployment choice.

## 3. Core layers and boundaries

| Layer | Responsibilities |
|---|---|
| Product shell | Age-specific navigation, themes, product content and entitlements |
| Content runtime | Registry of approved activity types; schema validation, compatibility, loading, rendering and lifecycle |
| Domain model | Pure mathematical, scientific, puzzle, narrative or simulation rules; independent of browser and UI |
| Interaction model | Commands, valid moves, state transitions, feedback, undo/reset where appropriate |
| Renderer | React/SVG/CSS or specialized renderer; touch, mouse, keyboard, accessibility and audio |
| Evidence | Attempt/completion events, skill mappings, support and difficulty, content version |
| Learning intelligence | Skill graph, assessment, misconceptions, adaptation and reports |
| Personal progression | Reward evaluation, XP, coins, achievements, catalog, inventory, customization |
| Persistence | Local transactional storage, schema migration, profiles, cache index and sync outbox |
| Cloud control plane | Authenticated/authorized operations, licensing, assignments, sync and trusted records |
| Authoring/build pipeline | Content and asset validation, reviews, package manifests, provenance, release |

Example: Number Builder domain functions calculate quantity represented by groups and legal moves. A state reducer applies an input-independent command; renderer animates or draws resulting state; evidence describes the learning attempt; progression listens for meaningful completion and awards once. The renderer does not determine math correctness. The academic engine never reads coin balance to determine mastery.

## 4. Reusable interaction engines

Candidate categories: quantity manipulation, sorting, matching, sequencing, grid navigation, constraint puzzles, construction, branching narrative, physics, resource simulation, network simulation, programming interpreter, diagram interaction, graphing, strategy, reading/annotation, assessment rendering and creative sandbox. These are anticipated capabilities, not 18 independent packages to implement immediately. Extract components from actual working games and promote only proven reuse. Specialized domain models remain distinct; a single generic engine need not support everything.

A deterministic event-driven architecture processes user actions, not timers/polling, except where a specific scientific/game model needs a bounded simulation. Use Web Workers only for workloads that justify them. Programming exercises must execute in a bounded sandbox (time, memory, capabilities, no arbitrary DOM/network access); browser workers alone are not a security boundary. A teacher configures approved templates rather than shipping arbitrary code.

## 5. Content definitions and packages

Example proposed activity definition:

```json
{
  "schemaVersion": 1,
  "activityId": "math.g1.addition.number-builder.001",
  "subject": "mathematics",
  "grade": 1,
  "environment": "academic-academy",
  "engine": "quantity-manipulation",
  "skills": ["number-decomposition", "addition-within-20"],
  "prerequisites": ["quantity-recognition", "counting-within-20"],
  "configuration": {
    "maximumSum": 20,
    "groupSizes": [10, 5, 1],
    "allowRegrouping": true,
    "showRunningTotal": true
  },
  "assessment": {"trackIndependentAnswers": true, "trackHintUsage": true},
  "accessibility": {"spokenInstructions": true, "keyboardAlternative": true}
}
```

Schema is illustrative; final types and validation rules are POC tasks. A curriculum pack manifest should identify package ID/version, schema/runtime compatibility, products/grades, dependencies, activity and skill IDs, asset paths/checksums, languages, authorship/license and review status. Download only relevant packs; atomically activate complete compatible versions. Retain historical IDs/version references for evidence; support rollback and cache cleanup. Reject invalid, oversized, untrusted or incompatible packages. Avoid embedding personally identifiable information in packs. Static assets can be shared across products using content hashes; no personalized rendered image storage.

## 6. Local storage and eventual synchronization

Use IndexedDB via a lightweight abstraction (Dexie candidate). Separate profiles, settings, installed content, academic evidence, derived mastery, assignments, progression transactions, owned items, scene state and outbox. Names/personal data minimal; local prototype can use aliases. Use schema migrations and atomic writes. Service worker caches application and immutable pack assets; do not assume first load or missing packs work offline. Detect storage eviction and show recovery status, offer appropriate backup/export; test update and offline reload. Browser persistence is not guaranteed and does not equal encryption.

Connected design: batch compact records at reasonable times (resume, completion boundaries, reconnection, scheduled within active session), use stable event IDs and idempotent server processing, checkpoint acknowledgments, retry with backoff, deduplicate and handle schema versions. Never block normal gameplay on a request. No frequent polling or persistent connection for rewards. Separate academic evidence from cosmetic events; prioritize required school records. Define authoritative and mergeable fields, conflict policy for concurrent assignments and profile edits, deletion propagation and retention. Do not blindly upload latest entire profile. Multi-device offline spending needs explicit conflict handling; start with single-device local wallet or limited offline reservations if needed. Treat client claims as untrusted for trusted assessment and entitlements.

## 7. Cloud services and trust boundaries

| Function | Execution / trust |
|---|---|
| Gameplay, calculations, rendering, local practice scoring | Client |
| Procedural generation, adaptive recommendations, simulations | Client by default |
| Reward transactions and local customization | Client, optional sync; no monetary value |
| Personal progress analytics, printable/exportable reports | Client where data authorized |
| Authentication, enrollment, tenant roles | Backend; standard identity protocols |
| Licensing | Backend-issued entitlements with appropriate cached offline validity |
| Assignment publication and content sharing | Authorized backend, validate on publish |
| Trusted records and higher-stakes assessment | Server verification or supervised process as appropriate |
| School/diocese analytics | Minimal authorized aggregate queries; hybrid reports |
| Backup/recovery, audit and deletion | Backend when connected |

Licensing should be product entitlements rather than invasive DRM. Offline grace, expiry and access to prior records need explicit policies. Identity and permission checks are enforced on the server, never only in UI. Tenant ID and role scopes on every relevant operation. Separate academic records, progression and billing/entitlements. No public user discovery, student messaging, trade or multiplayer infrastructure. See document 11.

## 8. Candidate stack (evaluate before adoption)

| Area | Candidate | Timing |
|---|---|---|
| Language/UI/build | TypeScript, React, Vite | POC |
| Monorepo | pnpm workspaces | POC if warranted |
| Models and state | Pure TypeScript functions/reducers | POC |
| Graphics | SVG/CSS; transparent WebP assets | POC |
| Persistence | IndexedDB, Dexie | POC |
| Validation | Zod or JSON Schema | POC |
| Offline | Service worker, Workbox candidate | POC |
| Tests | Vitest, Playwright | POC |
| CI | GitHub Actions | POC |
| Component work | Storybook | Later if useful |
| Advanced rendering | Canvas, Phaser or PixiJS | Specific game need only; not progression |
| Physics | Matter.js or appropriate engine | Future simulation only |
| Blocks | Blockly | CS expansion |
| Text editor | CodeMirror or Monaco | Later grades; lazy-load |
| Computation/visualization | TypeScript, WASM, D3/specialized graphing | When justified |
| API | TypeScript serverless, Cloudflare Workers candidate | School pilot |
| DB | D1 or PostgreSQL | School pilot; evaluate scale and access |
| Object/CDN | R2 or compatible, static CDN/Pages | Pilot |
| Identity | Established OIDC/SAML providers as applicable | Pilot |

Pin supported versions; check licenses, security, compatibility, bundle impact and long-term support. Cloudflare was discussed as an inexpensive candidate, not a vendor commitment. Use narrow adapters for storage, sync, auth, hosting and entitlements to reduce lock-in without overengineering.

## 9. Repository organization (mature target)

```text
cruxable-platform/
  apps/
    elementary/  middle-school/  high-school/
    educator-center/  curriculum-studio/  institutional-center/
  packages/
    core/            # curriculum, skill graph, activity, evidence, adaptation
    subjects/        # math, literacy, science, social studies, CS, finance, etc.
    engines/         # interaction, puzzle, narrative, simulation, programming
    progression/     # XP, economy, achievements, inventory, scenes
    platform/        # persistence, sync, packs, identity, licensing
    ui/              # shared components, accessibility, design system
  activities/        # academic, brain gymnasium, discovery, exams
  content/           # product/grade packs and shared assets
  services/          # API and publishing when required
  tools/             # validation, package builder, puzzle generator, license audit
  tests/  infrastructure/  docs/
```

Start only with necessary app, shared math/runtime/progression and content/test files. Do not create empty packages for every future track. Enforce dependency direction: domain models do not import UI, cloud or unrelated products; UI consumes interfaces; content is data, not executable code. Add tests and contracts before extraction. Teacher Builder reuses runtime and schemas.

## 10. Nonfunctional acceptance and architectural debt

Offline after content install; deterministic math, bounded generation, fast input response on low-end devices; accessible interactions, recoverable local state and versioned assets; no network required during normal exercise, customization or shopping. Build-time static pack validation and regression tests. Measure first-load and compressed size, cold and warm startup, frame/input responsiveness, memory, asset/cache storage and battery impact on actual devices. Document architectural decisions, dependencies, known risks and migration needs. Do not assume an earlier prototype's performance extrapolates to national scale.
