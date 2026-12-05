# Progress

## Done
- Starting kit: the reference game, the design outline, the handoff, the unit pack and the syntax checker (`tools/check.mjs`).
- **Phase 0, session 1:**
  - `divide-and-conquer.html` created as an unmodified copy of the reference (23,723 lines; passes `tools/check.mjs`).
  - Baseline regression suite written and passing against that unmodified copy: `tests/t01` to `t07`, `tests/lib.mjs`, `tests/run-all.mjs` (see `docs/plans/phase-0.md` §1 for what each covers).
  - `tests/t07-golden.mjs` and `tests/golden.json`: fingerprints of three seeded hands-off battles, recorded from the unmodified game, so refactoring steps can prove they leave two-sided play unchanged.
  - Unit pack and island drawings: the corrected plain-JS files are merged in; all parse and load in order; `FORCES.oobStrength` matches the outline (1,447 / 1,443 / 1,447).
  - `docs/plans/phase-0.md` written and approved.
- **Step 1, the audit:** `tools/side-audit.mjs` writes `docs/plans/phase-0-side-audit.md`, which lists 879 side sites, 771 of them in scope. Its line numbers are now stale; rerun it to refresh them.
- **Step 2, the helpers:**
  - New helpers: `SIDES`, `TEAM_COLOR`, `sideOf`, `sidesOn()`, `hostile(a,b)` (with truce windows in `S.truces`), `foesOf`, `doctrineOf`, `foeList`.
  - `S.sides` grows as units are added.
  - Test: `t08-hostile`.
- **Step 3, hostility in the core:**
  - Ship air defence, SAMs, ship strikes and torpedoes test `hostile()`. Torpedoes now carry their side.
  - `resolveMerges` fights each hostile pair of sides.
- **Step 4, per-side registries:**
  - `S.airOf`, `S.shipsOf` and `S.strikeOf` hold an entry for every side, and `carriersOf(side)` works for any side (Grey's are `S.cvgs`).
  - The losses, ship-effects, fakes and fakeFound tallies also count any side.
  - Test: `t09-registries`.
- **Step 5, a sensor picture per side:**
  - `S.pic[side]`, `radarOf`, `sensorsOf`, `buildPictures`, `seenBy`, `trackOf`. Pictures for sides other than Blue are built only when three sides are on the map.
  - `plotted` handles Grey units.
  - Test: `t10-pictures`.
- **Step 6, doctrine (fighters):**
  - In `stepFighter`, both branches fight whoever is hostile, using their own side's picture. A Grey jet flies Red's branch (`doctrineOf`).
  - `redOrderMove` and `homeDeck` work for any side.
  - PLACEHOLDER: a Grey jet out of fuel or weapons, with no deck of its own, leaves the map instead of landing on Red's.
- **Step 7, a three-way skirmish:**
  - PLACEHOLDER `skirmish3()`: the whole war plus a Grey force of Red's types flying Red's AI, east of Taiwan's north, with waves every 30 minutes for 2 hours.
  - Grey is drawn in violet. `damageShip` keeps a tally for any side.
  - Test: `t11-threeway`, a 120-minute soak as Blue and as Red.
- **Step 8, strict fog of war on.** `fog:'strict'` is in `cfg` and `FIXED`, so it applies to every new game. A save from before has no `fog` setting and keeps the old picture. Under strict fog:
  - Red's ships are on Blue's picture only when a Blue radar holds them. Blue's ships' radars now count in Blue's picture (`blueSensors`).
  - No radar picture holds a submarine.
  - Blue does not hear Red's command lines (`cmdNote`), nor the launch, raid and intention lines now said through `sayRed`. Red still hears its own.
  - Ballistic-missile launch warnings stay for Blue, because satellites see a launch.
  - Blue is not told how long Red has held the air over Taiwan (`airShareHidden`), as the designer decided:
    - The status strip shows only what is over Taiwan now: Blue's fighters against the Red aircraft Blue's picture holds. Its bar is gone.
    - The objectives card, the opening card and the quarter-hour summary give no share.
    - Red still sees its own share. The debrief after the battle still shows it.
  - Test: `t12-fog`. It checks Blue, Red and the old picture.
- **Golden traces re-recorded under strict fog:** the new fingerprints are byte-identical to the old ones. Strict fog changes what the player's picture and messages show, but not the simulated battle: Blue's AI does not read `S.seen` to choose ship targets (see the open questions).
- Golden traces stayed exact through steps 2–7.

## Gate 0 results
- See the run recorded in the commit tagged `gate-0`. The full suite (`run-all`, full 150-minute soaks) and the 120-minute three-way soak (`t11`, as Blue and as Red) pass.
- Probe at seed 17: under strict fog, Blue's picture holds 34–38 of Red's 55–60 ships, against all of them before.
- Step time in the three-way skirmish is 14.6–16.2 ms late in the battle, against 11.9–14.2 ms two-sided.

## Next
- Phase 1, the level loader: `LEVELS` data, waves on a clock, the on-map cap. `skirmish3` gives way to it. Write `docs/plans/phase-1.md` first.
- Phase 1 or 2: Blue's AI chooses Red ships from Blue's picture (agreed).
- Migrate the rest of the per-unit functions to `hostile`, `doctrineOf` and the per-side registries as the three-sided levels need them. The audit lists them: `stepShip`, `stepHVA`, `stepAew`, `stepSub`, `stepBlueCmd`, `stepJASDF` and others. Today these still assume two sides, though nothing in the three-way soak breaks.

## Open questions for the designer
- (answered) Blue's AI still picks Red ships from the full unit list (ship strikes, Taiwan's coastal batteries, Japan's ships). The designer agreed: move it onto Blue's picture (`seenBy('blue', …)`) in Phase 1 or 2 with the levels, and rebalance in Phase 7.
- (answered) The air-share display is removed from Blue's view: done, above.
- (answered) A Grey viewer is not supported yet; it comes with the Grey campaign. The three-way soak runs as Blue and as Red.
- **Radar horizon:** no side models it. A ship's radar sees ships at its 5 m² air-search range. This is minor for now.
- The outline's "Assumptions to confirm" have not been confirmed yet. Build with them as written unless the designer changes them.

## Gotchas
- `npx playwright install chromium` fails here (proxy blocks `cdn.playwright.dev`). `tests/lib.mjs` launches the Chromium already at `/opt/pw-browsers` instead.
- The game is deterministic under seeded `Math.random` with `requestAnimationFrame` stubbed; tests rely on it. Anything that reads real time or unseeded randomness in `step` would break `t07`.
- Page-level `let`/`const` globals (`S`, `cfg`, `FIXED`, `CAMP`, `LAB_LESSONS`, `TUT2_CH`) are reachable from `page.evaluate` by bare name.
- Start the battle through the UI and an objectives card holds the clock (`S.gate`) until `#os-go` is clicked; tests that call `newGame` directly skip the gate.
- Full test run is about 20 minutes with `t11`; `node tests/run-all.mjs --fast` shortens the two-sided soaks (set `SOAK3_MIN=40` for `t11`).
- The audit's `hostility` kind is a first sort only: a filter on one named side can mean the scanner's enemy, its own side, or that side's own kind of thing. Read each in context; never bulk-replace.
- Keep three ideas apart:
  - `u.side`: whose unit it is.
  - `doctrineOf(u)`: whose AI flies it; Grey borrows Red's for now.
  - The viewer: `S.cfg.side`, `redPlay()`.
- Red jets' radar range is `T.rdrX || 65` (most Red types have no `rdrX`); use `radarOf(u)`, not raw fields.
- A Grey unit can reach code that read "not blue" as "red". Two of these are already fixed: landing at Red's bases (which would relaunch the jet as Red) and the `damageShip` tallies. Watch for more.
- `foeList` returns the old single array when a side has only one foe, which is what keeps two-sided play bit-for-bit.
