# WU06 Revision 4 gameplay stability investigation

December 10, 2026 · Cruxable first-grade mathematics · Independent browser and source investigation

## A. Executive summary

Two defects reproduce independently. Both can move the viewport, but they begin with different state changes.

- **Factory flash during registered play.** A normal settled move publishes the new board and enters the save phase. The shared Practice view combines educational phase and save availability into one rendering flag. Factory Build, Factory Break and Make Ten use that flag to remove controls until acknowledgement. Factory Build's desktop scene changed height by about 101 CSS px during an ordinary add. The assembly board and scene stayed mounted. The background also changed its crop because it covers the changing scene rectangle.
- **Number Builder's Guest jump.** The dock and success panel occupy different amounts of document space. The transition effect also moves focus with native scrolling enabled. At 320×640, a Guest correct check reduced document height by 207 CSS px in the focused run. Entering alternative practice produced a separate 618 CSS px viewport jump toward the target heading. A controlled focus experiment preserved focus while removing its scroll, leaving height-driven movement as a separate problem.
- **Responsiveness across registered routes.** All seven activities share a single in-flight save gate. A rapid second add at a 250 ms injected delay produced two pieces in Guest and one in both registered modes. Number Builder retained its plus control in that experiment. Accepted actions normally updated visible board feedback before acknowledgement.

Treat ordinary-action control disappearance, focus loss, and misleading repeat-input behavior as WU06 acceptance issues. First separate gameplay phase from persistence availability and preserve transaction ordering and authorization. Stabilize Number Builder's control and feedback area and make focus scrolling deliberate. Measure the remaining interaction restriction before expanding to queued saves.

## B. Browser and evidence setup

Windows, Node v24.19.0, npm 11.21.3, Vite 7.3.8, pinned Playwright Chromium 156.0.8078.4, headless with Chromium sandbox enabled. HEAD was the WU06 planning commit 827e7f070b128b4541191323c731ffc1338d3315. The application and corrected test files were in the working tree. A fresh production build went into an ignored evidence directory. The HTML and its entry JavaScript and CSS matched the running preview at 127.0.0.1:5175. The probe used that origin in fresh browser contexts. Identity setup followed the real synthetic UI. Protected learners unlocked a PIN before play. External origins were blocked. The owner's browser profile and storage were outside these runs.

The probe records input, native focus calls before and after execution, focus changes, scroll, document height, scene/board/control/guide geometry and DOM identities, relevant mutations, React root commit callbacks, layout shifts including recent-input entries, long tasks, and actual SHA-256 digest and IndexedDB read/write transaction completion. Frame samples estimate first visible content change. Pre-action locator scrolling and keyboard focus setup occur before the measurement window. The probe injects a browser-level delay before invoking the original Web Crypto digest. This stretches the wait before the real transaction without changing the transaction or stored proof. The same injection is inert for Guest moves.

### Reproduction matrix

The main sweep completed **84 new sessions** (seven activities × three learner modes × four viewports) and **56 registered resume checks**. It measured 588 fresh-session action windows and a resumed hint in each registered combination. Guest session recovery is ephemeral by design. Desktop used mouse, the other viewports used emulated touch, and all cells included keyboard controls and/or solution entry. Desktop was motion enabled. Landscape included both preferences across modes, and portrait/narrow used reduced motion. This is a representative cross-product of mode and viewport, with input and motion distributed as stated. It does not imply every possible permutation of input, latency, viewport, motion, game state and gesture. All table values are CSS px.

| Game | Guest ordinary document excursion | Registered unprotected | Registered PIN-protected | Observed control pattern |
|---|---:|---:|---:|---|
| Number Builder | 52 / 52 / 3 / 40 | 52 / 52 / 3 / 39 | 52 / 52 / 3 / 40 | No save-time dock removal. Phase-driven focus and height changes occur in all modes. |
| Factory Build | 0 / 0 / 0 / 32 | 101 / 142 / 163 / 251 | 101 / 142 / 163 / 251 | Supply and actions removed/reinserted on ordinary registered saves at every size. |
| Factory Break | 0 / 0 / 0 / 48 | 46 / 78 / 100 / 228 | 46 / 78 / 100 / 228 | Actions removed/reinserted during registered saves, even with preloaded piece. |
| Make Ten | 0 / 0 / 0 / 6 | 180 / 178 / 166 / 227 | 180 / 178 / 166 / 227 | Supply/actions removed and frame completion styling overlaps save-busy. |
| Number Jump | 0 / 0 / 0 / 82 | 0 / 0 / 0 / 82 | 0 / 0 / 0 / 82 | No save-time dock removal. Narrow guide/feedback and semantic phase shifts. |
| Balance It | 0 / 0 / 0 / 58 | 0 / 0 / 0 / 58 | 0 / 0 / 0 / 58 | No save-only dock deletion. Reset remounts its keyed board in Guest and registered. |
| Number Explorer | 25 / 49 / 0 / 58 | 25 / 49 / 0 / 57 | 25 / 49 / 0 / 57 | No save-only dock deletion. Reset remounts its keyed board in all modes. |

Order of values: desktop **1280×800**, landscape **1024×768**, portrait **768×1024**, narrow **320×640**. These are maxima within each cell during measured edit, hint, reset, undo and registered resumed-hint windows. They describe document-height change, including transient changes. They do not describe the viewport's final scroll displacement. For example, registered Factory Build's portrait height excursion was 163 px while sampled ordinary viewport scroll stayed at 0. The largest ordinary save-associated narrow scroll ranges in Factory Build / Break / Make Ten were 179 / 163 / 204 px, versus 6 / 0 / 6 px in Guest. All 24 registered Practice Next cases lacked an H2 focus call and finished on BODY. Guest Practice used its normal phase-based H2 handoff. Adventure keys explain reset activity independently of persistence. [Adventure board key](../apps/elementary/src/adventure-shared/Adventure.tsx#L23).

The sweep exercised adds/selections, appropriate undo/reset, hints, unsuccessful checks and correct answers, advance, then resumed routes. Factory Break's post-reset End choice happened to be valid on its first equal-pair task, so it is grouped with its successful check rather than used as incorrect-feedback evidence. A separate **24 full five-challenge completion/replay runs** covered all games in desktop Guest, desktop registered and portrait PIN, plus Number Builder Guest in the other three viewports. Registered replay removed and recreated the scene subtree on all 14 full runs. Guest replay retained the scene node. In one desktop registered Number Builder replay, the temporary gate coincided with 269 → 0 scroll and a 447 px document-height range. Narrow Guest completion also moved 705 → 166 while document height shrank 273 px. Deliberate finish/replay design should account for this difference.

### Controlled persistence timing

Desktop mouse single-add series, two registered runs per delay (one unprotected and one PIN-protected), with a Guest comparison at each setting. Values are descriptive sample ranges, without claims about distribution or target hardware. Pending duration is time from input to the first subsequent frame observed ready after a pending frame. Transaction duration is real read/write start to complete. Payloads for 0 ms single adds were about 1.25 KiB for Number Builder and 1.37 KiB for Factory Build.

| Injected before digest | Factory Build pending duration | Factory Build sampled frames missing controls | Number Builder pending duration | Number Builder sampled frames missing controls |
|---:|---:|---:|---:|---:|
| 0 ms | 27.8–29.1 ms | 1 | 23.9–24.1 ms | 0 |
| 50 ms | 77.7 ms | 4 | 58.4–74.1 ms | 0 |
| 100 ms | 126.3–128.9 ms | 7 | 109.8–125.5 ms | 0 |
| 250 ms | 262.9–277.1 ms | 15–16 | 274.4–276.5 ms | 0 |
| 500 ms | 512.1–527.5 ms | 30–31 | 508.9–526.3 ms | 0 |
| 1,000 ms | 1,026.9–1,027.8 ms | 61 | 1,024.0–1,025.6 ms | 0 |

First changed content frame after input ranged 5.5–14.4 ms for Factory Build and 3.8–13.8 ms for Number Builder, across the focused series and modes. At 0 ms, the four registered transaction durations spanned 11.4–20.2 ms. In the delayed samples they spanned 3.8–9.0 ms. These observations separate responsive board paint from acknowledgement and availability. Only one permitted transaction was counted for each normal registered add. No long task appeared for these isolated adds. At 250 ms the rapid case counts two input events for one accepted registered action. No control absence and no write appeared in Guest single-add windows. Native drag add and return from Number Builder produced Total 1 → 6 → 1 with one commit per accepted registered gesture and none for Guest in desktop and landscape.

### Controlled narrow Number Builder focus test

Re-ran the four policy combinations from a fresh seeded Guest challenge at 320×640, with the same target 10 and reduced motion. The settings were test-only browser probes. Each row is net viewport movement in CSS px. Negative is up. Within-focus numbers are measured around the native API call.

| Settings | Correct | Enter optional alternate | Skip optional alternate |
|---|---:|---:|---:|
| Native focus and anchoring | −61 (0 inside focus) | −618 (−682 inside focus) | −950 (−853 inside focus) |
| Same focus targets with preventScroll, anchoring on | −61 | +64 | −49 |
| Same focus targets with preventScroll, anchoring off | −61 | 0 | −97 |
| Native focus, anchoring off | −61 | −618 | −950 |

All four correct checks shortened the document 1,577 → 1,370 px. Initial scroll 791 was already clamped to 730 before the focus call. Alternate expanded it 1,370 → 1,689 px with the guide position changing about 32 px in document space, even with both scroll mechanisms neutralized. The isolated +64 px alternate result disappears when anchoring is off. Skip can still clamp a scroll at the older bottom after anchoring and programmatic scrolling are suppressed. Ordinary Next in the repeated narrow sequence moved 730 → 99, including a 745 → 99 native focus step. The matrix also observed large semantic Next movement in other routes, up to 979 CSS px in narrow Balance It. These results support a transition design across activities, independent of saving.

### Reproduction commands and raw evidence

- The first standalone probe built successfully and found port 5175 in use when it tried to bind. The runner was updated to verify the existing preview against the freshly built entry files, then used that preview. No process replacement was needed.
- Node command: **node .exchange/wu06-gameplay-probe.mjs all**. The initial unsynchronized Guest completion sweep in this run carried over an activity after navigating to its same hash URL and could not find the expected Next label. That harness limitation affected four extra completion attempts. The 84-case matrix itself completed without errors.
- Node command: **node .exchange/wu06-gameplay-probe.mjs followups**. Forced fresh documents, used deterministic seed for causal comparisons and completed all 24 full-session runs. No harness or uncaught app errors. The recorded runs made no attempted external-origin requests.
- Node command: **node .exchange/wu06-gameplay-probe.mjs extra**, followed by the same command after updating the harness to scroll both drag endpoints into view. The first pass's Guest Balance It return did not take effect. The corrected rerun completed all 18 game/mode checks with no errors. Factory placement/return, separator movement, Make Ten add/return, Balance It add/return and Explorer stone placement were verified under Guest mouse, unprotected mouse and PIN-protected emulated touch. Number Builder solved a different grouping in each mode while challenge progress stayed at one. Registered Practice drags also removed controls while saving. Each accepted registered drag generated one completed transaction, and Guest drags produced none. [First exploratory drag pass](../.exchange/wu06-gameplay-evidence/extra.json) · [Rerun evidence](../.exchange/wu06-gameplay-evidence/extra-rerun.json).
- [Browser probe](../.exchange/wu06-gameplay-probe.mjs) · [Metric summarizer](../.exchange/wu06-gameplay-summary.mjs) · [Main raw matrix](../.exchange/wu06-gameplay-evidence/matrix.json) · [Desktop latency series](../.exchange/wu06-gameplay-evidence/focused.json) · [Repeatable focus and replay trials](../.exchange/wu06-gameplay-evidence/followups.json).
- [Factory registered pending](../.exchange/wu06-gameplay-evidence/factory-desktop-registered-pending.png) · [same move acknowledged](../.exchange/wu06-gameplay-evidence/factory-desktop-registered-settled.png) · [matched Guest view](../.exchange/wu06-gameplay-evidence/factory-desktop-guest-settled.png) · [Number Builder narrow Playwright trace](../.exchange/wu06-gameplay-evidence/nb-narrow-trace.zip).

No physical tablet, low-end Chromebook, browser zoom, alternate browser engine or screen reader was exercised here. Registered resume checks restored the same synthetic learner in its browser context. The latency injection delayed the original digest while leaving real IndexedDB active, rather than simulating disk contention, injected write failure or network. This report is investigation evidence. It leaves WU06's full acceptance gate and existing data/security checks intact.


## C. Confirmed findings

### GS-01 · Practice controls unmount on registered saves · High confidence · Acceptance blocker

At Desktop 1280×800, start a Factory Build session with an unlocked synthetic learner and activate **Add 1-unit piece**. Compare a matched Guest action and repeat the registered action with 50–1,000 ms injected before the digest. The piece appears while the supply tray and action row disappear. On acknowledgement both return with different DOM identities. A 500 ms capture shows a different background crop and shifted feedback. The scene root and machine chamber retain their DOM identities.

- **Mechanism.** The shared hook publishes busy and value. Practice computes playing and not busy as one flag. Each Practice board gates control rendering on that flag. Make Ten also drives its completion class from it, so saving can invoke the completion-style animation when motion is enabled. Re-created Factory manipulation controls have a CSS appearance animation. The cover background changes crop when the scene changes size. [Session hook](../apps/elementary/src/learner/use-session.tsx#L48) · [Practice](../apps/elementary/src/activity-shared/Practice.tsx#L23) · [Factory Build](../apps/elementary/src/factory-build/FactoryBuild.tsx#L17) · [Factory Break](../apps/elementary/src/factory-break/FactoryBreak.tsx#L17) · [Make Ten](../apps/elementary/src/make-ten/MakeTen.tsx#L10) · [Practice CSS](../apps/elementary/src/activity-shared/practice.css#L2).
- **Impact.** Factory Build at 0 ms injected delay had one sampled frame with controls absent and a 101 CSS px document-height excursion in each registered mode. The equivalent Guest action had 0 px height or scroll change and retained its control node. More delay extends how long controls are absent. Removing content changes geometry under reduced motion too.
- **Focus.** When the focused supply or action element is removed, focus can land on BODY. A re-created button is a different node and does not automatically recover the old tab stop.

### GS-02 · Focus and height changes move Number Builder in Guest · High confidence · Acceptance blocker at narrow widths

At 320×640 in Guest, solve a challenge, scroll to Check Number, check, choose Try another way and skip optional practice. Compare before/after input, document height, and scroll immediately before and after the H2 focus call.

- **Mechanism.** The phase effect focuses the target or success heading after phase, index or alternate changes. Correct feedback replaces the tools with a different-sized success panel. Completion replaces the play surface entirely. A shorter document clamps scroll to the available range. Scroll anchoring can also change scroll as it tries to preserve visible content. [Focus effect](../apps/elementary/src/number-builder/NumberBuilder.tsx#L58) · [Dock and success panel](../apps/elementary/src/number-builder/NumberBuilder.tsx#L116) · [Completion surface](../apps/elementary/src/number-builder/NumberBuilder.tsx#L107).
- **Impact.** One narrow native sample moved 791 → 730 on correct. The page was already at its new maximum of 730 when the H2 focus was called. Entering alternate practice moved 730 → 112 overall. The focus call itself changed 794 → 112. Skip moved 1,049 → 99 overall and 952 → 99 within the focus call. At 768×1,024, a Guest success still changed document height by 22 px even when viewport movement was 0 px.
- **Isolation.** Browser-only focus settings preserved the call and its target while passing preventScroll. This removes the scroll caused inside focus. Scroll anchoring and lower document height can still move the viewport. The targeted trials below quantify both.

### GS-03 · Single-flight gate silently ignores a second valid action · High confidence · Important WU06 correction

Repeat Add swiftly with a 250 ms injected delay. The probe sends both native clicks during the measurement. Factory Build removes the second click's target. Number Builder keeps the same plus control, but its hook rejects the second action while busy. Guest increases from zero to two and makes zero storage transactions. Each registered mode increases to one and commits once. Advancing two independent actions requires supporting both in the coordinator or representing the pending restriction coherently. The controlled repeats produced no duplicate acknowledgement.

[Early return](../apps/elementary/src/learner/use-session.tsx#L48) · [Number Builder phase-based controls](../apps/elementary/src/number-builder/NumberBuilder.tsx#L43) · [Adventure phase-based controls](../apps/elementary/src/adventure-shared/Adventure.tsx#L18).

### GS-04 · Practice Next can miss the keyboard focus handoff · High confidence · Acceptance blocker

When registered **Next challenge** enters the next playing phase during the save, Practice still sees active as false and tries to focus the now-absent result heading. It advances the previous state marker even when the ref is missing. Acknowledgement makes active true. The marker still matches, so the effect skips the heading handoff. The browser check below compares this with Guest. Its separate piece-target repair also uses unqualified focus against an element that can be removed or disabled while a save is pending. [Practice focus effects](../apps/elementary/src/activity-shared/Practice.tsx#L34) · [PieceSlot focus handoff](../apps/elementary/src/activity-shared/PieceSlot.tsx#L8).

### GS-05 · Completion and replay merit an explicit transition design · Medium risk

Completion is purposeful presentation replacement. Guest replay restores play immediately. Registered replay creates the next durable session through the starting gate, which can replace the scene with a preparation panel before restoring it. This mechanism differs from the per-move flash. Give replay a dependable return to the new gameplay heading and avoid an intermediate height collapse. Guide pose swaps and text wrapping have their own geometry. The same guide DOM node can legitimately move when the speech bubble grows. [Registered replay gate](../apps/elementary/src/learner/use-session.tsx#L39) · [Recovery view](../apps/elementary/src/learner/use-session.tsx#L60) · [Practice guide layout](../apps/elementary/src/activity-shared/practice.css#L7).

## D. Persistence lifecycle and rendering

1. A click, key/touch action or settled drag calls the educational adapter. The shared hook checks its synchronous phase ref before evaluating a step. The adapter supplies the next checked state and a typed evidence draft where applicable. Pointer preview changes stay out of persistence. Guest assigns directly.
2. Registered play encodes and bounds the new snapshot. For steps without evidence, the hook also encodes the old state for a JSON equality check. The checkpoint derives evidence, completion and ordinal from the captured session and trusted action. A no-op can publish a notice without taking a durable revision.
3. The hook blocks route/scope changes through an epoch-bound fence, starts saving and enqueues one SessionSave change. It stores the expected revision, operation ID and exact payload for retry. The board update is optimistic.
4. The coordinator and repository validate and clone. The repository fingerprints the operation with SHA-256. The real transaction checks the active grant and its relationship/device epochs and generation, acknowledges an exact recent retry or checks the active slot and revision, then atomically writes the checkpoint, evidence, completion and bounded acknowledgement history.
5. Actual transaction completion allows the acknowledgement. A valid revision advances the committed session. The hook re-enters ready or shows unsaved with retry and explicit discard. Old scope callbacks are fenced by their epoch. Ordinary saves have no route key change or profile change. React renders board and status changes during saving, then status and any phase-dependent controls on acknowledgement.

[Session hook](../apps/elementary/src/learner/use-session.tsx#L48) · [SessionSave](../apps/elementary/src/learner/session-save.ts#L24) · [Repository commit](../packages/learner-data/src/repository.ts#L232) · [Transaction completion](../packages/learner-data/src/repository.ts#L93) · [Route boundary](../apps/elementary/src/App.tsx#L100).

The desktop probes recorded one React root callback per single Guest add, two in registered Number Builder and four in registered Factory Build. These counts are root commits with no per-component cost attribution. Stable scene identity and changes to specific control identities establish the lifecycle distinction. No long task was recorded for isolated adds. Repeated encoding, validation, clone and digest work warrant profiling on larger valid state and target hardware. The small measured payloads and rapid feedback do not show these operations as the primary flash cause. If profiling justifies reducing duplicate serialization, prove identical validation, operation digest and retry behavior.

## E. Layout and focus analysis

The registered save region sits above the scene. A wrapping label could shift the scene on some devices. In the desktop add probe both status strings occupied the same height. The measured Factory height change occurred downstream of the machine and tracked the removed controls. On narrow viewports some ordinary text or guide geometry changes can independently shift the board. Distinguish the game root, playable board, speech balloon, image and footer in instrumented assertions. A brief box change need not imply loading a new guide asset, and reduced-motion CSS does not stop DOM reflow.

Keep focus transfer where it helps keyboard and assistive technology users. A programmatic focus call with preventScroll can keep the scroll stable, but focus must end at a visible useful target. First select an appropriate in-view target or deliberately move the minimum distance after layout settles. Pointer interaction can ordinarily keep the current play area visible with an accessible polite announcement. A genuinely new completion surface can move to its summary heading, with replay readily reachable. Respect larger text, translation, zoom and user resizing. [MDN focus](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) · [Scroll anchoring](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Scroll_anchoring/Overview) · [LayoutShift](https://developer.mozilla.org/en-US/docs/Web/API/LayoutShift).

## F. Correction strategy and alternatives

**First revision: separate “playing” from “can accept action,” keep a stable play surface and retain the single-flight coordinator.** Render supplies, control dock, skill feedback and the scene from educational phase. Use one explicit action-availability contract across all three presentation families and pointer handlers. While a save is pending, keep the same control nodes and accessible names. Retain their tab position where appropriate, visibly and programmatically expose unavailability, and use the synchronous guard for clicks, keyboard, tap, drag and repeat. Refocus only if the previous node genuinely disappeared. Do not disable scrolling or all navigation globally to stabilize one activity. The existing route/identity fence still protects pending saves.

Give correct/retry/optional states a stable control and feedback region. Use shared grid areas, deliberate minimum reserved space based on normal content, natural expansion for large text, and accessible reading order. Keep the backdrop attached to a stable frame or an independent decorative layer so normal control states do not rescale it. Give guide poses consistent image boxes and keep text wrapping from moving the board unnecessarily. Only set Make Ten completion styling on the actual educational condition. Use an intentional start/replay transition with the prior scene or a similarly sized frame while the new session is being committed. Delay “saving” display for ordinary quick acknowledgements if desired, keep its slot stable, and announce prolonged waiting, explicit failure and recovery. Avoid announcing every block addition twice through separate live regions.

| Option | Responsiveness and recoverability | Complexity, resources, cross-tab and future sync | Recommendation |
|---|---|---|---|
| A. Keep single-flight and fix rendering/focus | Removes visible collapse and preserves pending retry and revision semantics. Input is unavailable for the existing interval. | Smallest change. Same durable ordering/authorization and current tests. Independent of future sync. | First correction. |
| B. Isolate persistence presentation | A stable status component avoids unnecessary visual updates. Board necessarily updates on applied moves. | Low complexity if done within the existing hook/compose boundary. No new store or dependencies. Acknowledge failure visibly and preserve permissions. | Combine narrowly with A. Measure independent memoization only after stability. |
| C. Bounded ordered background saves | Accept several immediate moves with one writer. Can reduce blocked perception on slow hardware, but any uncommitted actions may be lost on interruption. | Requires versioned pending queue, backpressure, recovery/retry/discard UI, expected revision chain, conflict and scope handling. More memory/QA. Remote sync remains separate. | Consider only if measured target-device input still suffers after A/B. |
| D. Selective fencing | Keep help text, existing permissible UI, pan/inspection and other non-mutating controls available. Treat Check, Next, Replay and other semantic mutations distinctly. | Preserve route/identity and save-failure gates. Accepting a second durable mutation needs C or a documented serialization rule. No exemption for revocation. | Adopt safe presentation-only exceptions. Reassess mutations with C. |
| E. Safe consolidation | Keep transient previews and cosmetic presentation outside storage. Identical or replaceable checkpoints can reduce writes after defining what recovery may lose. | Never coalesce evidence, correct checks, hints, completions, revisions or any history needed for undo/recovery without proving semantics. Define resume behavior and retry idempotence before changing writes. | Preserve existing no-op detection. Defer additional semantic consolidation pending data. |

If C becomes necessary, use a bounded per-learner, per-session queue with a single durable writer. Give every accepted command either ordered, observable acknowledgement or explicit failure. A command uses the learner, grant generation, session and expected revision for the original context. Retain immutable operation IDs or a defined guard for retries beyond the acknowledgement window. A stale save after revoke/delete/restore stops the queue and cannot reassign scope or restore obsolete state. On failure, surface the retained optimistic work and last committed checkpoint with explicit retry or discard. Navigation and switching must drain or reconcile, and revocation takes priority over UI responsiveness. Verify another tab racing a write, commit-before-ack loss, cross-device sync preconditions, and restore/revision divergence before shipping.

## G. Regression and acceptance criteria

| Test | Proposed invariant or tolerance |
|---|---|
| Ordinary settled action at each of 0, 50, 100, 250, 500 and 1,000 ms injected delay | Scene, board, available supply and ordinary control-region nodes persist through saving. No pending-only completion class or gate fallback. Track identity through request start, mid-flight and acknowledged frames. |
| Stable desktop/narrow play before and after semantic feedback | For a matched add/remove/hint with identical viewport and text constraints, foreground stage/controls designated static drift ≤2 CSS px in document coordinates once text is reserved. Expected token/robot motions are excluded. Track guide/OOB with text expansion, evaluate dynamic content separately. |
| Viewport policy | ≤2 CSS px unexpected change after a settled edit before any deliberate user or test-runner scroll. Success and Next use a stable region. If the destination must be revealed, assert one minimal deliberate adjustment with its focused control visible. Deliberate completion/replay may move the viewport to an identified heading. |
| Input acceptance | Two native rapid valid attempts create two ordered steps if the queue accepts both. When a fence intentionally withholds the second, the same control remains visibly and programmatically unavailable through the interval. Logs show explicit pending status, one commit and zero duplicate evidence. |
| Keyboard and touch | Do not fall to BODY because of a save. At semantic Next or Replay, verify a named visible heading or equivalent next control gains focus. At piece exhaustion, verify the paired control or next valid slot is reachable. Test keyboard, real touch emulation, pointer cancellation and reduced motion. |
| Recovery, failure and concurrency | Assert staged transaction writes roll back on failure; exact retry does not duplicate evidence/completion; route/switch behavior while pending is explicit; reload restores last commit; side-tab revocation denies subsequent commit or rendering; no stale update following restore/delete; prior acknowledgement bounds unchanged. |
| Resource and accessibility checks | Measure first actionable feedback and pending duration separately on an agreed low-end Chromebook/tablet. Report p50/p95 with at least 30 comparable actions per class. Use the current <100 ms feedback planning target for ordinary board feedback on representative hardware. Validate zoom 200%, narrow 320 CSS px, enlarged text, Narrator and one relevant tablet screen reader. Check that save messages do not drown out learning feedback. |

Prefer semantic identities, geometry and focus assertions over image equality. Keep the existing security and educational regression suite. Label separate physical device and instructional gates on the candidate.

## H. Platform-wide gameplay standard and documentation proposals

During an ordinary turn, stabilize meaningful coordinates: currently actionable controls, primary board, guide and interaction focus. Use intentional changes for new activities, major challenge types, completion, user expansion, accessibility or responsive reflow. Provide a clear default for pointer, touch and keyboard. Define stable semantic anchors and variable content areas. Avoid fixed-height clipping. Keep persistence as a durability and access concern, with explicit app-visible status and no dependence of educational phase on acknowledgement color, animation or conditional scene layout.

| Proposed location | Addition |
|---|---|
| FUTURE_VISUAL_AND_BRAND_DIRECTION and ACAD-01 activity requirements | Stable activity stage and guide framing, allowed transition classes, reduced-motion and child pacing expectations. |
| QUALITY_GATES and CORE-09 | Common focus/scroll/DOM-identity checks, representative device, zoom and AT matrix. Recent-input layout metrics supplement actual geometry and scroll. |
| RESOURCE_EFFICIENCY_STRATEGY | Measure input-to-visible, input acceptance duration, IDB transaction and acknowledgement independently. Set budgets from real devices and realistic history. |
| ARCHITECTURE and future activity specifications | Educational phase, action availability and durability status are separate interfaces. Provide scope/revision responsibilities and a standard transition pattern. |
| WU06 acceptance matrix and closeout | Add hold points mapped to GS-01–GS-04 with synthetic Guest/registered/PIN and long-delay evidence. Record evidence and owner acceptance for each. |

## I. Implementation priority

- **Acceptance blockers:** GS-01 controls disappear/reappear during a routine save. GS-02 abrupt Number Builder transitions and GS-04 loss of keyboard focus need targeted verification on affected views. Existing WU06 formal scope and provider status are separate conditions.
- **Important WU06 correction:** GS-03 expose and enforce the pending restriction consistently across the seven games. GS-05 make the registered replay preparation transition predictable and preserve recovery. Measure remaining queue need before changing persistence.
- **Optional polish:** refine animation and backdrop, guide art pose alignment and smoother nonessential presentation once semantics and layout regressions are closed.
- **Later work:** a bounded multi-action coordinator if measurement justifies it, optimized snapshot preparation, target-device profiling at scale, and common activity layout contracts once another independent activity family demonstrates the need. No new persistence or state-management dependency is justified.

## J. Preservation requirements

Keep guest ephemeral and provider-free. Preserve explicit mathematical checks, all WU05 activity rules, hint/assist distinctions, optional practice, deterministic recovery and guide choice behavior. Preserve captured learner/session/revision, atomic educational checkpoint and evidence/completion, one-use or bounded retry semantics, meaningful evidence history, ordered writes, learner separation, revocation, grant generations and deletion/restore fencing. Preserve failed-save retry/discard and safe exit/switch policy. Keep diagrams, recovery and private records local, and leave dependency and architecture boundaries intact. Every input modality retains equivalent educational operation and accessible perceivable feedback.
