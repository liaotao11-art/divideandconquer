# Balance log

## Phase 7 step 1 baseline (L12 AI-only)

Date: 2026-12-23.
Runs: 6. Viewer side rotates blue/red/grey (so the viewer's level is played each time).
Per-run max clock: 240 min (the AI's eliminate objective ends the level when one side's cmdAssets are gone).

| Seed | Viewer | Over | Ended (min) | Fielded B / R / G | Killed B / R / G | cmd left / start B / R / G | Lead (by ratio) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | blue | yes | 289 | 283 / 203 / 430 | 269 / 161 / 333 | 0/6 / 3/5 / 7/7 | grey |
| 2 | red | no | 500 | 312 / 204 / 725 | 294 / 175 / 617 | 3/6 / 3/6 / 7/7 | grey |
| 3 | grey | no | 500 | 290 / 161 / 794 | 273 / 139 / 659 | 2/6 / 3/5 / 7/7 | grey |
| 11 | blue | no | 500 | 607 / 189 / 786 | 534 / 149 / 673 | 2/6 / 3/5 / 7/7 | grey |
| 22 | red | no | 500 | 347 / 190 / 776 | 338 / 165 / 663 | 1/6 / 3/6 / 7/7 | grey |
| 33 | grey | no | 500 | 287 / 169 / 769 | 268 / 147 / 634 | 2/6 / 3/5 / 7/7 | grey |

Wins (full elimination): Blue 0, Red 0, Grey 0, Draw 6.
Lead (most cmdAssets at run end): Blue 0, Red 0, Grey 6, Tie 0.

Phase 7 target at Normal: each side 25–40 % of 20 runs. This 6-run baseline at 500 min a game proves the harness. The next step is 20 runs a side, tuning the strength ratings between rounds and logging each change here.

### First findings

- Lead is read on the survival ratio (cmdAssets left / start) so sides with different starting counts are judged fairly. Blue and Red each start with 6 cmdAssets, Grey with 4.
- Red fields fewer aircraft than Blue or Grey across L12, but when fielded most are killed on all sides. Raising Red's H-6K strike wave to count 8 at 60-min intervals (up from 5 at 90) is what makes seed 1 end at all — Blue falls to 0 cmdAssets at 481 min. More tuning rounds will trade Red strike pressure for Grey staying-power to pull the ratios together.
- Grey's Habakkuk / Ulyanovsks / CL-1201 are all mobile and all at sea, and so are the hardest cmdAssets to reach. Red's 2 airfields and its Rocket Force HQ sit on the Chukchi shore where both other sides can work them. That gap is what the lead tally shows.
- Grey brought up to outline strength (7 cmdAssets: Habakkuk + 3 Ulyanovsks + 3 CL-1201 groups). Each carrier's start air wing was trimmed to keep Grey's start aircraft at ~60 (Habakkuk X-32 12→8, MiG-29K 8→4; each Ulyanovsk F-16XL 6→4 and MiG 1.44 6→3; each CL-1201 YF-23 6→4 and Su-47 6→4), so adding three carriers doesn't double Grey's offence as a side effect. Seed 1 B12 now ends at 289 min (down from 432 before this round), seed 22 Blue drops to 1/6 cmdAssets. Grey still never loses a cmdAsset across the six seeds: the next round's job is more Blue and Red strike aimed at Grey's position (not reshaping Grey).

Run the full battery with `BALANCE_SEEDS=1,2,...,20 BALANCE_MAX_MIN=600 node tests/t39-balance-l12.mjs`.
