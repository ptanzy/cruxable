# CRX-POC-WU03 revision 1 — Checkpoint A acceptance record
2026-12-07. Accepted and committed by the owner at `791573c8a82499b3d6e662501391ecb35943d938`. Reconstructed in Checkpoint B from owner-supplied Git log and actual Windows verification, not a new A acceptance or test run.
- Owner confirmed clean HEAD and refreshed focused archive (124 files, no missing inputs).
- Full `npm run verify`: typecheck; 26 unit; 124 tooling tests (0 failures/cancellations/skips); graph + 14 fixtures; production build; budget; 143 external packages; 12 Chromium desktop/tablet executions; audit zero vulnerabilities reported.
- App shell unchanged: 200840 raw bytes, 63468 gzip; JS 196526 raw, 61818 gzip. No external dependencies or application/domain changes.
- Owner read-only validation of 13 selected WebPs: 1975188 bytes; all hashes, dimensions, alpha and full sandboxed decoding passed.
- `git diff --check` and application/dependency diff checks produced no output; owner committed 35 intended delivery files. The separate acceptance document was omitted from the commit; this record reconciles it now.
Checkpoint A alone accepted; WU03 as a whole remains pending. B explicitly authorized by owner against the new baseline. Educational release remains deferred.
