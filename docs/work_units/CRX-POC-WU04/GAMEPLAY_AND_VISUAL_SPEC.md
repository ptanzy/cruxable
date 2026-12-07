# WU04 gameplay, visuals and interaction — proposed revision 1
Approved VD01–11 and artwork r01. Details below consolidate wireframes into testable behavior. Actual layout and animation must be reviewed on device.

## Build It Up (F01)
Order banner e.g. “Make a piece of 8!” shows target numeral and countable exemplar. Supply of finite distinct smaller groups, labeled with counts; order target not available as input. Drag pieces into assembly area, drag back to return same instance. Running total and equation reflect actual groups; gaps/outline show chamber capacity. Tap/select and destination alternative or extra controls equivalent. Explicit visible machine activation checks selected sum and at least two groups. Under/over target feedback states current and desired quantity; no penalty, retain editable input. Correct sum commits one group atomically, animate groups joining with every unit countable, change to target color, deliver conveyor, display equation and centered next. Example first challenges: five ones→five; two fives→ten; ten ones→ten; two+three→five; five+three or four+four→eight if inventory permits. Intro one/two types, developing selected 1–5, standard selected 1–9; normally 2–4 types, never all ten. All allowed valid combinations accepted. No multiple products.

## Break It Down (F02)
Order “Make a 3 and a 7!” with original ten group visible. Load group into separator; tap/load alternative. Large gold handle on rail, snaps to internal unit boundaries; no selected boundary on start, no activation before deliberate selection; explicit “Break it down!” action. Activate performs one split into two nonempty groups, show countable parts in canonical colors and equation. Accept either orientation. Wrong valid split (4+6 for target 3+7) displays “4 and 6 still make 10! Can you make a 3 and a 7 instead?” retry rejoins/restores original, no lost units or completion. Intro 2→1+1, 5→2+3; developing 6→2+4, 10→5+5; standard 10→3+7 etc. One split per operation; splitting five into five ones in a single action or sequential chains deferred. Friendly separator rather than saw. No arbitrary partition tools.

## Make Ten (F03)
Teal/blue number lab surface built using CSS/SVG, no new background image. Two rows of five cells, given prefix row-major, 1–9 fixed green counters with inner ring. Added counters same canonical one color with distinguishable non-color marking (e.g. check/outline); each cell accepts at most one. Unlimited logical source capped by empty cells, not exact visible supply giving answer. Drag onto empty cell, drag learner counter back, tap empty/added cell alternative; given immovable. Show initial + added = running total; explicit check, not auto-success; if incomplete explain missing spaces without penalty, remain editable; success emphasize rows of five, display “You added 3! Seven and three make ten.” example. Do not merge counters into blue ten piece. No zero/full initial frames, prediction-first or decreased-support mode in WU04; future extension. Difficulty chooses complements: intro 1–3, developing 4–5, standard 1–9. No timers.

## V01–V09 — Visual requirements
Shared bright factory background ART-01; no foreground functional machine baked in; programmatic assembly press, separator, conveyors and status lights; machine-only thumbnails ART-02/03 approved deviation from numerical scenes; ART-04 exact two-row five-column partial frame. Direct cards on Mathematics hub, no extra factory navigation. Each activity has independent lazy entry. Preserve Number Builder visual/interaction unchanged. Use existing Elementary brand navy, gold achievement, green actions, dimensional surfaces. Guide one stable boy/girl per session, reuse existing presenting/thinking/thumbs-up/celebrating; duo optional only where existing asset is appropriate, no new poses. Opening LET’S GET INTO IT!, progress KEEP ON COOKING!, success LET’S GO! / SKILL MAXXING! paired with explicit mathematical feedback. Center success and completion, next/replay. No slang-only instruction; no penalty/buzzer. Use child-friendly wording; no domain terms.

Canonical gradients highlight→shadow and proposed outline (preserve actual WU03 1/5/10 gradient, no recoloring accepted game):

| Value | Highlight | Shadow | Outline |
|---:|---|---|---|
|1|#65DCB0|#19764B|#A3F5C8|
|2|#FF9191|#B52E3A|#FFC3C3|
|3|#C99AFF|#7136B7|#DFC3FF|
|4|#FFB36B|#BD5617|#FFD2A4|
|5|#FFDC85|#B96D09|#FFDF99|
|6|#74E7E9|#087F88|#B8F7F7|
|7|#FF9FCF|#AF397B|#FFCAE7|
|8|#A3A8FF|#4346AF|#C9CBFF|
|9|#D4AF86|#805331|#F4D2AB|
|10|#58ABFF|#1151A3|#A8DDFF|

All Factory groups linear, equal unit dimensions within area; visible seams, count and label, no information conveyed by color alone; no visually lost units in transformation. Ten-frame counters individually countable. Verify actual palette contrast on all surfaces including disabled/focus/hover and color-vision distinguishability. Use same renderer for drag preview and source. Existing Number Builder compact arrangement unchanged.

## I01–I09 — Interaction, layout and animation
Challenge instruction/progress, guide, main machine/frame, nearby supply, centered feedback and actions. Desktop/landscape guide beside playing area; portrait/narrow guide above; approx breakpoints 1100/700 CSS px, tune for actual content. At 1280×800, 1024×768, 768×1024, 320 CSS px and actual 200% zoom no horizontal overflow or clipped essential controls. Vertical scroll acceptable when necessary; no mandatory drag across scroll. Undo/reset/hint and activation/check visible; extra controls collapsed outside gameplay, opening must not resize primary surface. Entire game completable via click/tap or keyboard; visible focus, accessible names, live meaningful outcomes, not each pointer movement. Prefer target 48×48 CSS px; normal text 4.5:1, large text 3:1, essential nontext 3:1; document exceptions and test. Drag via pointer capture with threshold and consistent preview, valid target highlight not color-only, cancel/outside drops no change, no click duplication, touch tap after invalid drag, no global scroll/zoom disable. Separator large snap handle, native keyboard arrows and accessible boundary selection, no pixel precision. Native control focus and navigation cleanup. Reduced motion yields same output without decorative movement, no flashing.

Event-driven animations: pickup ~100ms; placement ~150; status ~150; assembly 500–700; separation 400–600; color transition 200–300; conveyor 400–600; frame 300–500; celebration 600–1000. These are design targets, not mathematical state gates. State commits independently, rapid input cannot duplicate, navigation/interruption/reduced motion safe. No continuous idle conveyor/particle loops. Programmatic machinery should approximate approved visual style without new raster asset; if insufficient, seek owner approval before increasing art. Final general polishing deferred, not known functional/accessibility defects.
