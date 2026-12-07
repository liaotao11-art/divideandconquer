# Progress

## Done
- Starting kit: the reference game, the design outline, the handoff, the unit pack and the syntax checker (`tools/check.mjs`).
- 6 Dec 2026, pack: `src/pack/forces-alaska.js` (the `b-alaska` group) and `src/pack/forces-wz7.js` (the WZ-7 and its
  drawing). Both are also in the claude.ai Project. Inline them with the other six, in that order, and the Alaska
  placeholder in the game file can come out.
- 6 Dec 2026, pack: the WZ-7's drawing retraced from a plan view, and `src/pack/forces-icebreaker.js` (the Arktika class,
  Red's two icebreakers for the final battle, off-budget). Nine pack files now; inline the new one last.

## Next
- Phase 0, first session:
  1. Copy `reference/Operation_Falcon_Sweep.html` to `divide-and-conquer.html`.
  2. Write the baseline regression tests against that unmodified copy and make them pass.
  3. Plan the three-sided core in `docs/plans/phase-0.md`.

## Open questions
- The outline's "Assumptions to confirm" have not been confirmed yet. Build with them as written unless the designer changes them.

## Gotchas
- `forces-oiler.js` adds a John Lewis-class oiler to each `b-csg*` group with `pts: 0`. Its drawing is a constructed placeholder (marked in `traced`).
- `forces-alaska.js` wraps `FORCES.oobStrength`. Groups marked `offBudget` stay out of fighters/support/ships/total and
  come back separately as `.offBudget`. The budgets are still Blue 1447, Red 1443, Grey 1447. `oobTotals` and
  `oobRoster` are rosters, not budgets, so they do count Alaska: ask them what a side owns, ask `oobStrength` what it spends.
- The WZ-7's outline runs round the opening between its two wings along the forward wing's trailing edge (a keyhole),
  so the opening stays unfilled. Don't "tidy" the repeated point at the wing joint out of `half`.
- The icebreakers' group is off-budget like Alaska; its roster heading is a new `cats` entry, Icebreakers.
