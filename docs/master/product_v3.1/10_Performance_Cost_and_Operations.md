# Performance, costs and low-maintenance operations

## 1. Cost principles

Client-first, offline-first, static-first, serverless-first where useful, privacy-first, procedural-first, data-efficient and modular. Every recurring server compute operation needs a reason not to run locally. Every feature must justify its lifetime development, QA, content and support burden—not just monthly hosting. Ordinary practice, local scoring, character/scene rendering, virtual currency, puzzle generation and simulations should require zero server requests after required packs are downloaded.

Configuration before code; 2D before 3D; static before simulated; event-driven before polling; reuse before duplication; lazy loading before preloading; privacy before social features; simplicity before sophistication. Use a limited set of approved activity and reward rule types. Add original media and content through versioned data, not bespoke game code. Do not optimize by cutting essential accessibility, educational review or data protection.

## 2. Lightweight progression

48 compatible character layers can theoretically yield 184,320 combinations (see document 07). Use small layered images, static scene backgrounds with predefined slots, fixed catalogs, simple collectibles and occasional CSS animation. No continuously running game loop, pathfinding, AI, city simulation, skeletal animation or 3D renderer for personal progression. Re-render only changed components, stop animation when hidden, honor reduced motion. Asset identifiers rather than personalized copies; static shared caching and lazy catalog thumbnails.

| Progression component | Proposed compressed/download budget |
|---|---:|
| Engine + UI | 50–150 KB |
| Starter character assets | 250–750 KB |
| World backgrounds | 250 KB–1 MB |
| Buildings | 250–750 KB |
| Companions | 100–300 KB |
| Achievement icons | 50–150 KB |
| Shop catalog | 10–50 KB |
| Sum of listed ranges | ~960 KB–3.15 MB (approximately 1–3.2 MB) |

These budgets were conceptual; do not ship all packs at first load. Initial POC needs only avatar and small shop assets. Sum uses decimal units and excludes base app and academics. Measure actual files, compression and cache behavior. Prefer reduced payload even if more visual richness is possible. Avoid heavy dependencies for simple progression.

## 3. Proposed performance budgets

| Metric | Working target |
|---|---|
| Required network requests during installed offline gameplay | 0 |
| Core gameplay after successful installation | Fully playable offline; explain missing content |
| Initial compressed app shell | Under 1 MB where feasible |
| First-grade math content | Under 5 MB excluding optional audio |
| Typical learning session sync | Under 10 KB where feasible (measure actual records) |
| Progression sync example | 5 KB per batched request |
| Ordinary input | Visually immediate; benchmark on low-end school hardware |
| Mandatory runtime AI expenditure | $0 |
| Dedicated gameplay servers | 0 |

Define concrete input-to-paint, startup, memory and battery targets after device benchmarking. Keep large audio packs optional and lazy-load assets. Use vector/reused optimized media, immutable hashed paths, service worker caching, delta/update packs if justified, and careful cache eviction. Do not assume all Chromebooks or tablets have the same resources. Avoid excessive browser storage, duplicate packs and worker startup overhead. Test cold load, warm load, low bandwidth, offline, update, tab switching, shared device and cache loss.

## 4. Scaling illustrations

All quantities below are hypothetical, not measurements or vendor bills. Decimal units (1 GB = 1,000,000 KB). Progression workload only:

| Active students | Days/month | Syncs/day | Payload | Monthly requests | Upload | Profile storage at 50 KB/student |
|---:|---:|---:|---:|---:|---:|---:|
| 10,000 | 20 | 1 | 5 KB | 200,000 | 1 GB | 0.5 GB |
| 100,000 | 20 | 1 | 5 KB | 2,000,000 | 10 GB | 5 GB |
| 1,000,000 | 20 | 1 | 5 KB | 20,000,000 | 100 GB | 50 GB |

Formula: requests = active students × active days × syncs/day; upload GB = requests × payload KB / 1,000,000; storage GB = profiles × size KB / 1,000,000. These figures exclude downloads, headers, retries, authentication, assignments, database indexes/IO, retained events, backups, logging, support and asset distribution. Sync frequency and records depend on real product needs. Classroom schedule peaks matter more than average requests per second. A previous discussion used 200,000 students × 20 sessions = 4 million sessions/month and 30 exercises/session = 120 million exercises; those exercise computations remain local, not 120 million API calls. If syncing 10 KB once/session, illustrative upload is 40 GB/month, excluding overhead. Do not conflate exercise count with database writes.

## 5. Deployment and operations

Cloudflare Pages/static assets, Workers, D1 and R2 were explored as candidate low-cost services. Earlier discussion referenced free allowances and a $5 Workers paid base; current plans, quotas, CPU, requests, storage, read/write units, egress, support and terms must be verified at deployment. Do not budget national scale at a fixed $5/month. Alternatives include a static CDN plus serverless API, managed PostgreSQL or an optional school edge server if needed. Measure before selecting/partitioning data stores. Keep portability interfaces and export/restore tested.

| Cost driver | Cost control |
|---|---|
| App and content delivery | Static CDN, cache, only install relevant grade/subject packs, compress media |
| Backend compute | Batch updates; no per-move calls, runtime AI or realtime progression servers |
| Data and database IO | Minimal evidence, deduplicate, retention, indexed queries and authorized aggregate reports |
| Authentication/onboarding | School-managed identity when suitable, CSV, self-service setup |
| Reporting | Client-side calculations and exports where authorized; avoid expensive report generation services |
| Content production | Templates, procedural activities, original reviewed content and Teacher Builder reuse |
| Support | Accessible documentation, simple predictable UI, diagnostics without excessive tracking |
| Monitoring | Minimal operational metrics, scrub personal data, actionable alerts, quota and cost budgets |
| Security/recovery | Automated checks, tested backups, retention and access policies |

Use signed/versioned entitlements or equivalent appropriate offline policy; pricing changes should not require changing games. Cloud outages should not stop downloaded learning, but secure management and trusted records may wait for reconnection. Show sync status and recovery paths rather than silently lose records. No background simulation or polling in progression. A future school edge deployment increases maintenance and should be demand-led.

## 6. Cost gate for any new feature

Document intended learning value, reuse opportunity, incremental bundle/asset size, runtime memory/CPU, offline behavior, backend calls/IO, content creation/review cost, moderation/support burden, privacy/accessibility implications and failure modes. Reject or simplify features that do not justify their cost. Assess actual pilot total cost to serve: staff, legal, curriculum review, QA, support, hosting, insurance and sales, not infrastructure alone. Maintain performance regression checks and cost dashboards at each scaling milestone. No infrastructure estimates in this pack are measured or guaranteed.
