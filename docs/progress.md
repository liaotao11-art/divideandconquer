# Progress

## Done
- Starting kit: the reference game, the design outline, the handoff, the unit pack and the syntax checker (`tools/check.mjs`).
- 6 Dec 2026, pack: `src/pack/forces-alaska.js` (the `b-alaska` group) and `src/pack/forces-wz7.js` (the WZ-7 and its
  drawing). Both are also in the claude.ai Project. Inline them with the other six, in that order, and the Alaska
  placeholder in the game file can come out.

## Next
- Phase 0, first session:
  1. Copy `reference/Operation_Falcon_Sweep.html` to `divide-and-conquer.html`.
  2. Write the baseline regression tests against that unmodified copy and make them pass.
  3. Plan the three-sided core in `docs/plans/phase-0.md`.

## Open questions
- The outline's "Assumptions to confirm" have not been confirmed yet. Build with them as written unless the designer changes them.

## Gotchas
- `forces-alaska.js` wraps `FORCES.oobStrength`. Groups marked `offBudget` stay out of fighters/support/ships/total and
  come back separately as `.offBudget`. The budgets are still Blue 1447, Red 1443, Grey 1447. `oobTotals` and
  `oobRoster` are rosters, not budgets, so they do count Alaska: ask them what a side owns, ask `oobStrength` what it spends.
- The WZ-7's drawing is constructed from published dimensions, not traced like the rest of the pack. It is marked so in
  its `traced` field. Swapping in a traced outline later changes nothing else.
