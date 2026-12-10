# Future Cloud Continuity

## Staged offline and recovery decision

Local-first processing and IndexedDB support local work. Installability, offline refresh and restart require a verified app and content cache. Begin preparation early, and verify interrupted updates and version recovery in WU11. Trial portable backup and authorized device transfer before cloud adoption. Evaluate measured record growth, restore memory and length of household retention. If a threshold is met, design segmented export, compatible recovery and scoped delete-wins semantics. Consider user-owned storage, managed sync, object storage or hybrid delivery only for demonstrated demand, with cost and authority measured for each.

## Earlier guidance

Status: retained research and product direction, not approved provider selection or implementation. 2026-12-09.

Maintain IndexedDB as working store. Portable backup/export/import remains baseline; optional user-managed cloud files can be moved manually without provider API integration. Evaluate Firestore Lite with server-enforced authorization rules, user-owned Google Drive appDataFolder and OneDrive app folder (separate OAuth permission, token lifecycle and provider eligibility); compare Cloudflare R2 with a minimal authorization Worker at scale. Optional WebRTC nearby transfer has signaling/relay and security implications. No provider selected or cloud integration authorized.

- Sync compact semantic records: profile IDs, versioned activity configuration/seed, current challenge and selections, evidence, completion, future private achievements/preferences; never artwork, transient rendering or auth tokens/PIN verifiers.
- Preserve globally stable IDs, versioned validated codecs, revisions, idempotency/deduplication, bounded evidence batches, deletion semantics and conflict detection. Do not silently overwrite divergent unfinished sessions. Destination device independently authorized. Personal/household and institution records stay appropriately scoped.
- Local commits first; batch meaningful changes on activity completion, hub return, reconnect and explicit sync; do not rely on browser-close events. Offline queue and retry; explicit sync status, last successful sync, recovery and conflict resolution. Signing in is not synonymous with cloud backup.
- Compare real snapshot sizes, daily active vs total stored users, writes/reads, indexes, retries, egress, retention and provider limits. No free-tier or cost guarantee. Provider policy/consent, retention, access controls, deletion and backup restore must be validated before real use.

See also FUTURE_LEARNER_IDENTITY_AND_ACCESS.md and RESOURCE_EFFICIENCY_STRATEGY.md. Portable backups are sensitive, unencrypted unless a separately designed format says otherwise; a checksum is not proof of authenticity or ownership. Consent, server-enforced authorization, deletion propagation, conflict resolution and provider eligibility are release gates. No remote data service or paid upgrade in WU06.

## Identity and retry compatibility (r04)
Keep learner IDs independent of relationship IDs and provider identities. Relationship pair key and generation are local foundations, not cloud permissions. Future sync must define authorization, remote revocation, relationship history, conflict handling, bounded retry/idempotency horizon and safe compaction separately from preserved educational records. The local 128-operation tail is not a server sync protocol. Backup schema remains v1 and excludes PIN/provider/device/operation metadata. Long-term segmented export/archival and recovery beyond current limit require future design.
