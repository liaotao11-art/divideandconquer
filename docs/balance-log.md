# Balance log

## Phase 7 step 1 baseline (L12 AI-only)

Date: 2026-12-23.
Runs: 6. Viewer side rotates blue/red/grey (so the viewer's level is played each time).
Per-run max clock: 240 min (the AI's eliminate objective ends the level when one side's cmdAssets are gone).

| Seed | Viewer | Over | Ended (min) | Fielded B / R / G | Killed B / R / G | cmdAssets left B / R / G | Lead |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | blue | no | 500 | 600 / 253 / 492 | 532 / 186 / 455 | 2 / 3 / 4 | grey |
| 2 | red | no | 500 | 206 / 170 / 403 | 187 / 148 / 358 | 3 / 3 / 3 | tie |
| 3 | grey | no | 500 | 204 / 148 / 600 | 187 / 130 / 524 | 4 / 3 / 4 | tie |
| 11 | blue | no | 500 | 618 / 182 / 473 | 540 / 149 / 421 | 3 / 3 / 4 | grey |
| 22 | red | no | 500 | 246 / 181 / 429 | 228 / 154 / 379 | 2 / 3 / 3 | tie |
| 33 | grey | no | 500 | 217 / 153 / 598 | 199 / 133 / 522 | 5 / 3 / 4 | blue |

Wins (full elimination): Blue 0, Red 0, Grey 0, Draw 6.
Lead (most cmdAssets at run end): Blue 1, Red 0, Grey 2, Tie 3.

Phase 7 target at Normal: each side 25–40 % of 20 runs. This 6-run baseline at 500 min a game proves the harness. The next step is 20 runs a side, tuning the strength ratings between rounds and logging each change here.

### First findings

- No run ends by full elimination in 500 min. The AI thins aircraft on every side but leaves at least 2 cmdAssets each standing. Ending the balance round on cmdAsset lead is a useful tiebreak; the next tuning should either shorten the clock or raise the per-side strike pressure on cmdAssets.
- Red fields roughly half as many aircraft as Blue or Grey across L12 (its wave count is smaller), but when fielded most are killed on all sides. The 20-run round should widen Red's wave schedule or raise its start forces so the three fieldings are nearer each other.
- Grey led one of three runs and tied the other two. Its Habakkuk / Ulyanovsk / CL-1201 cmdAssets are the hardest to reach from either shore, which the data already hints at.

Run the full battery with `BALANCE_SEEDS=1,2,...,20 BALANCE_MAX_MIN=600 node tests/t39-balance-l12.mjs`.
