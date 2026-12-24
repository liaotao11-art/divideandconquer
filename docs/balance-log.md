# Balance log

## Phase 7 step 1 baseline (L12 AI-only)

Date: 2026-12-24.
Runs: 6. Viewer side rotates blue/red/grey (so the viewer's level is played each time).
Per-run max clock: 240 min (the AI's eliminate objective ends the level when one side's cmdAssets are gone).

| Seed | Viewer | Over | Ended (min) | Fielded B / R / G | Killed B / R / G | cmd left / start B / R / G | Lead (by ratio) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | blue | yes | 339 | 357 / 240 / 547 | 332 / 166 / 472 | 0/6 / 3/5 / 7/7 | grey |
| 2 | red | no | 500 | 315 / 208 / 705 | 295 / 172 / 640 | 4/6 / 3/6 / 7/7 | grey |
| 3 | grey | no | 500 | 294 / 165 / 823 | 275 / 139 / 695 | 2/6 / 3/5 / 7/7 | grey |
| 11 | blue | no | 500 | 552 / 194 / 799 | 541 / 154 / 709 | 1/6 / 3/5 / 7/7 | grey |
| 22 | red | no | 500 | 354 / 194 / 744 | 339 / 164 / 671 | 2/6 / 3/6 / 7/7 | grey |
| 33 | grey | no | 500 | 308 / 173 / 833 | 285 / 148 / 701 | 3/6 / 3/5 / 7/7 | grey |

Wins (full elimination): Blue 0, Red 0, Grey 0, Draw 6.
Lead (most cmdAssets at run end): Blue 0, Red 0, Grey 6, Tie 0.

Phase 7 target at Normal: each side 25–40 % of 20 runs. This 6-run baseline at 500 min a game proves the harness. The next step is 20 runs a side, tuning the strength ratings between rounds and logging each change here.

### First findings

- Lead is read on the survival ratio (cmdAssets left / start) so sides with different starting counts are judged fairly. Blue and Red start with 6 cmdAssets, Grey with 7 after this round's structural change (Habakkuk + 3 Ulyanovsks + 3 CL-1201 groups, to match the outline).
- Rounds applied so far: (1) Red H-6J strike wave count 5 every 90 → 8 every 60, with YJ-12 anti-ship load; (2) Blue B-1B / LRASM wave every 90 (count 5) from off the map east; (3) fireSalvo rewritten to walk `foesOf(wv.side)` so three-way ballistic salvos see every hostile side; (4) R12's Grey start brought to parity with B12 and G12 (Ulyanovsk 2); (5) L12 Grey built to outline strength (7 cmdAssets), start air wings trimmed to keep Grey's start aircraft near 60; (6) Grey harass and raid waves thinned (count 7→4 and 5→3, intervals stretched), Blue got a northern B-1B anti-Habakkuk raid every 120 min (count 3), Red a parallel H-6J northern raid at 2:30. Each round moves the ending clock and Blue's cmdAssets kept in the right direction.
- Grey's carriers are untouched across every round and every seed: carrier CAP intercepts bomber raids before they reach firing position. The lead is the structural gap. To land a cmdAsset kill on Grey the next round needs stand-off weapons that outrange Grey's CAP (air-launched hypersonics + a SEAD sweep from F-22 / J-20), or a longer per-run clock so attrition can land on the carriers at all.

Run the full battery with `BALANCE_SEEDS=1,2,...,20 BALANCE_MAX_MIN=600 node tests/t39-balance-l12.mjs`.
