# Balance log

## Phase 7 step 1 baseline (L12 AI-only)

Date: 2026-12-23.
Runs: 6. Viewer side rotates blue/red/grey (so the viewer's level is played each time).
Per-run max clock: 240 min (the AI's eliminate objective ends the level when one side's cmdAssets are gone).

| Seed | Viewer | Over | Ended (min) | Fielded B / R / G | Killed B / R / G | cmd left / start B / R / G | Lead (by ratio) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | blue | yes | 481 | 494 / 255 / 510 | 482 / 218 / 463 | 0/6 / 3/5 / 4/4 | grey |
| 2 | red | no | 500 | 206 / 174 / 410 | 187 / 150 / 358 | 3/6 / 3/6 / 3/3 | grey |
| 3 | grey | no | 500 | 212 / 163 / 595 | 197 / 141 / 520 | 3/6 / 3/5 / 4/4 | grey |
| 11 | blue | no | 500 | 618 / 185 / 487 | 541 / 156 / 437 | 2/6 / 3/5 / 4/4 | grey |
| 22 | red | no | 500 | 246 / 185 / 430 | 228 / 157 / 369 | 3/6 / 3/6 / 3/3 | grey |
| 33 | grey | no | 500 | 221 / 167 / 595 | 206 / 143 / 521 | 3/6 / 3/5 / 4/4 | grey |

Wins (full elimination): Blue 0, Red 0, Grey 0, Draw 6.
Lead (most cmdAssets at run end): Blue 0, Red 0, Grey 6, Tie 0.

Phase 7 target at Normal: each side 25–40 % of 20 runs. This 6-run baseline at 500 min a game proves the harness. The next step is 20 runs a side, tuning the strength ratings between rounds and logging each change here.

### First findings

- Lead is read on the survival ratio (cmdAssets left / start) so sides with different starting counts are judged fairly. Blue and Red each start with 6 cmdAssets, Grey with 4.
- Red fields fewer aircraft than Blue or Grey across L12, but when fielded most are killed on all sides. Raising Red's H-6K strike wave to count 8 at 60-min intervals (up from 5 at 90) is what makes seed 1 end at all — Blue falls to 0 cmdAssets at 481 min. More tuning rounds will trade Red strike pressure for Grey staying-power to pull the ratios together.
- A three-sided bug was found and fixed while tuning: ballistic-salvo waves (DF-26, DF-21) always picked `blue` or `red` as the target side, so Red's salvos never aimed at Grey, and Grey's at nobody. `fireSalvo` now walks `foesOf(wv.side)` and the salvo picks the best target across every hostile side. The 6-run numbers barely change (ballistic missiles need a track, and Grey's carriers are far north and moving), but the fix is in whichever level opens a three-way salvo.
- Grey's Habakkuk / Ulyanovsks / CL-1201 are all mobile and all at sea, and so are the hardest cmdAssets to reach. Red's 2 airfields and its Rocket Force HQ sit on the Chukchi shore where both other sides can work them. That gap is what the lead tally shows.

Run the full battery with `BALANCE_SEEDS=1,2,...,20 BALANCE_MAX_MIN=600 node tests/t39-balance-l12.mjs`.
