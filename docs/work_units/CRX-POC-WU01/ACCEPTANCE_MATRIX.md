# WU01 acceptance matrix — draft
All checks NOT RUN; requirements below are expected outcomes, not evidence. Automated checks required unless explicit owner exception. Record exact command, environment, result/count, artifact and exception per row in delivery report.

| ID | Requirement | Check and expected outcome | Gate |
|---|---|---|---|
| G01 | Preflight | Actual HEAD and clean status, complete baseline, manifest hashes and toolchain recorded; missing/dirty baseline blocks | A |
| G02 | A01–02 | `npm ci` from clean snapshot; committed lock matches manifests; scripts resolve; no global extra dependency | A |
| G03 | A02 | `npm run typecheck`, `npm test`, `npm run build`; zero errors/failures | C |
| G04 | B01 | Browser: home, math preview, Back/Forward, refresh, unknown route recovery; no fake learning functionality | B/C |
| G05 | B02 | Browser keyboard tab/skip/focus, labels/heading hierarchy and route focus; manual contrast/reduced motion/200% zoom review; 320px layout no overflow | B/C + owner |
| G06 | B02 | Touch and desktop navigation smoke; primary controls accessible and text readable; record actual device or emulation | B/C + owner |
| G07 | B03/FIT-09 | `npm run check:budget` initial transitive JS gzip <300 KB; essential resources <1 MB target, report raw/gzip; no optional heavy/tool bundles | C |
| G08 | B03 | Browser production request log no third-party requests, no remote font or telemetry; no installed-offline claim | C |
| G09 | C01/FIT-01/02/03 | `npm run test:architecture` positive and negative fixtures: cycle, private import, shell import, future-domain forbidden dependency fail; actual domain absent noted | C |
| G10 | C01 | `npm run test:e2e` real Chromium smoke; report browser versions, no skipped required cases | C |
| G11 | C02 | `npm run check:licenses`, locked inventory/notices and dependency/advisory review; unknown or incompatible license blocks pending review | C |
| G12 | D01/02 | CLI help, wrappers and spaces; clean fixture repo export; scope, HEAD, paths, hash match, no forbidden input | D |
| G13 | D02/FIT-14 | Fresh scratch extraction, manifest check, restore and full verify of full export where executable; partial scope not called full | D/E |
| G14 | D02 | Dirty/untracked, missing required docs, tracked forbidden file, symlink/gitlink, unsafe or existing output refused; no secret bytes logged | D |
| G15 | D03 | Valid add/modify/delete manifest; preview leaves worktree/index unchanged; apply requires explicit flag/deletion authorization; exact expected file results | D |
| G16 | D03 | Wrong HEAD, dirty tree, old/new hash mismatch, unexpected add/missing old, wrong revision/scope, unapproved deletion fail before any write | D |
| G17 | D03 | Reject malformed/duplicate JSON keys, unknown schema, extra/missing archive members, duplicate/case/prefix collisions, absolute/drive/UNC/ADS, traversal, Windows device/trailing dot names, symlink/junction, oversize/invalid archive; no outside write | D |
| G18 | D03/04 | Simulated partial write failure rolls back original raw bytes and new dirs; recovery journal retained on rollback failure; no Git index mutation | D |
| G19 | D04 | LF/CRLF, spaces, rejected non-ASCII paths, Windows wrapper exit propagation; Linux and owner Windows results labeled separately | D + owner |
| G20 | E01 | `npm run verify` local complete gate, actual results and known issues documented; no placeholder pass | E + owner |
| G21 | E01 | Manifest complete, no unrelated changes/deletions; living specs updated pending acceptance; owner previews, applies, verifies then commits | E + owner |

## Explicitly deferred verification
FIT-04–08, 10–13 and 15 require actual later capabilities; FIT-11 limited to shell network smoke now; actual domain FIT-01 enforcement in WU02. No real learner/educator or device efficacy claims. No PWA installed-offline certification. No school privacy/legal certification. Owner records manual and target platform results, exceptions and actual acceptance commit. WU02 remains blocked until WU01 accepted.
