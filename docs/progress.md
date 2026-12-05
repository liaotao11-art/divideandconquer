# Progress

## Done
- Starting kit: the reference game, the design outline, the handoff, the unit pack and the syntax checker (`tools/check.mjs`).
- **Phase 0, session 1:**
  - `divide-and-conquer.html` created as an unmodified copy of the reference (23,723 lines; passes `tools/check.mjs`).
  - Baseline regression suite written and passing against that unmodified copy: `tests/t01` to `t07`, `tests/lib.mjs`, `tests/run-all.mjs` (see `docs/plans/phase-0.md` §1 for what each covers).
  - `tests/t07-golden.mjs` and `tests/golden.json`: fingerprints of three seeded hands-off battles, recorded from the unmodified game, so refactoring steps can prove they leave two-sided play unchanged.
  - Unit pack and island drawings: the corrected plain-JS files are merged in; all parse and load in order; `FORCES.oobStrength` matches the outline (1,447 / 1,443 / 1,447).
  - `docs/plans/phase-0.md` written (draft).

- **Phase 0, step 1 (done):** `tools/side-audit.mjs` writes `docs/plans/phase-0-side-audit.md`: 879 side sites, 771 in scope, sorted by function and kind. The game file is untouched (still identical to the reference).
- Designer's answers: go ahead with step 1; switch strict fog on at the end of Phase 0 (step 8).

## Next
- Show the designer the audit, then Phase 0 step 2 (helpers `hostile`, `foesOf`, `doc`, `S.sides`, `S.truces`; unused at first, with a `t08-hostile` test). Golden traces (`t07`) must stay exact through steps 2 to 5.
- Step 8 re-records the golden traces on purpose when strict fog goes on; log it here.

## Open questions
- Does the Phase 0 test Grey force borrow Red's doctrine (the plan's proposal)? Not yet answered; needed at step 7.
- The outline's "Assumptions to confirm" have not been confirmed yet. Build with them as written unless the designer changes them.

## Gotchas
- `npx playwright install chromium` fails here (proxy blocks `cdn.playwright.dev`). `tests/lib.mjs` launches the Chromium already at `/opt/pw-browsers` instead. Playwright is 1.65 but the pre-installed browser is build 1243; it works.
- The game is deterministic under seeded `Math.random` with `requestAnimationFrame` stubbed; tests rely on it. Anything that reads real time or unseeded randomness in `step` would break `t07`.
- Page-level `let`/`const` globals (`S`, `cfg`, `FIXED`, `CAMP`, `LAB_LESSONS`, `TUT2_CH`) are reachable from `page.evaluate` by bare name.
- Start the battle through the UI and an objectives card holds the clock (`S.gate`) until `#os-go` is clicked; tests that call `newGame` directly skip the gate. The quick tour's coach panel is hidden behind that card until it is closed.
- Real side-test count is 878 (404 `'blue'`, 363 `'red'`, 111 `redPlay()`), about a third of it in training and tutorial code.
- Full test run is about 10 minutes (the soaks and t06 dominate); use `node tests/run-all.mjs --fast` while working, the full run at a gate.
- Tool calls over 2 minutes get moved to the background; piping to `tail` hides output until they finish.
- The audit's `hostility` kind (183 sites) is a first sort only: a filter on one named side can mean the scanner's enemy, the scanner's own side, or that side's own kind of thing. Each must be read in context at step 3; do not bulk-replace.
- Count corrections: `stepFighter` is 616 lines, not 3,000; side sites are 879, not 878; 108 are out of scope (lab, tutorial, campaign, briefing).
