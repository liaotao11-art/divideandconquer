# Balance log

## Phase 7 step 1 baseline (L12 AI-only)

Date: 2026-12-23.
Runs: 6. Viewer side rotates blue/red/grey (so the viewer's level is played each time).
Per-run max clock: 240 min (the AI's eliminate objective ends the level when one side's cmdAssets are gone).

| Seed | Viewer | Over | Ended (min) | Fielded B / R / G | Killed B / R / G | cmd left / start B / R / G | Lead (by ratio) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | blue | yes | 432 | 437 / 243 / 478 | 416 / 179 / 411 | 0/6 / 3/5 / 4/4 | grey |
| 2 | red | no | 500 | 217 / 174 / 403 | 197 / 151 / 360 | 4/6 / 3/6 / 3/3 | grey |
| 3 | grey | no | 500 | 223 / 163 / 588 | 208 / 142 / 516 | 3/6 / 3/5 / 4/4 | grey |
| 11 | blue | no | 500 | 628 / 198 / 502 | 549 / 162 / 446 | 4/6 / 3/5 / 4/4 | grey |
| 22 | red | no | 500 | 251 / 185 / 446 | 233 / 161 / 391 | 3/6 / 3/6 / 3/3 | grey |
| 33 | grey | no | 500 | 232 / 168 / 593 | 217 / 144 / 518 | 3/6 / 3/5 / 4/4 | grey |

Wins (full elimination): Blue 0, Red 0, Grey 0, Draw 6.
Lead (most cmdAssets at run end): Blue 0, Red 0, Grey 6, Tie 0.

Phase 7 target at Normal: each side 25–40 % of 20 runs. This 6-run baseline at 500 min a game proves the harness. The next step is 20 runs a side, tuning the strength ratings between rounds and logging each change here.

### First findings

- Lead is read on the survival ratio (cmdAssets left / start) so sides with different starting counts are judged fairly. Blue and Red each start with 6 cmdAssets, Grey with 4.
- Red fields fewer aircraft than Blue or Grey across L12, but when fielded most are killed on all sides. Raising Red's H-6K strike wave to count 8 at 60-min intervals (up from 5 at 90) is what makes seed 1 end at all — Blue falls to 0 cmdAssets at 481 min. Adding a Blue B-1B / LRASM wave every 90 min (count 5) brings seed 1's end in to 432 min and keeps Blue on 4 cmdAssets in seed 11 (up from 2), but neither tuning touches Grey.
- Grey never loses a cmdAsset across the 6 seeds. Habakkuk's air wing is 12 X-32 and 8 MiG-29K, each Ulyanovsk 6 F-16XL and 6 MiG 1.44, the CL-1201 hooks 6 YF-23 and 6 Su-47. Forty-plus fighters covering four mobile ships is a near-closed defence; the final-battle elimination objective is near-impossible against it on the clock the test uses. Pulling Grey's survival ratio down needs a structural change — fewer Grey cmdAssets (one Ulyanovsk, so Grey plays with three), or an extra Blue B-1B wave with JASSMs aimed at Habakkuk, or a thinner Grey CAP at start — not just more Red strike.
- Grey's Habakkuk / Ulyanovsks / CL-1201 are all mobile and all at sea, and so are the hardest cmdAssets to reach. Red's 2 airfields and its Rocket Force HQ sit on the Chukchi shore where both other sides can work them. That gap is what the lead tally shows.

Run the full battery with `BALANCE_SEEDS=1,2,...,20 BALANCE_MAX_MIN=600 node tests/t39-balance-l12.mjs`.
