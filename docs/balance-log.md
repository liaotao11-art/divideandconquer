# Balance log

## Phase 7 step 1 baseline (L12 AI-only)

Date: 2026-12-24.
Runs: 6. Viewer side rotates blue/red/grey (so the viewer's level is played each time).
Per-run max clock: 240 min (the AI's eliminate objective ends the level when one side's cmdAssets are gone).

| Seed | Viewer | Over | Ended (min) | Fielded B / R / G | Killed B / R / G | cmd left / start B / R / G | Lead (by ratio) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | blue | no | 500 | 682 / 300 / 560 | 601 / 241 / 510 | 3/6 / 3/5 / 5/7 | grey |
| 2 | red | no | 500 | 547 / 355 / 501 | 481 / 299 / 464 | 4/6 / 3/6 / 5/7 | grey |
| 3 | grey | no | 500 | 517 / 301 / 660 | 473 / 243 / 598 | 4/6 / 4/5 / 6/7 | grey |
| 11 | blue | no | 500 | 665 / 214 / 533 | 588 / 182 / 495 | 3/6 / 3/5 / 5/7 | grey |
| 22 | red | no | 500 | 515 / 383 / 453 | 484 / 326 / 408 | 4/6 / 4/6 / 6/7 | grey |
| 33 | grey | no | 500 | 496 / 305 / 717 | 455 / 258 / 650 | 4/6 / 4/5 / 6/7 | grey |

Wins (full elimination): Blue 0, Red 0, Grey 0, Draw 6.
Lead (most cmdAssets at run end): Blue 0, Red 0, Grey 6, Tie 0.

Phase 7 target at Normal: each side 25–40 % of 20 runs. This 6-run baseline at 500 min a game proves the harness. The next step is 20 runs a side, tuning the strength ratings between rounds and logging each change here.

### First findings

- Lead is read on the survival ratio (cmdAssets left / start) so sides with different starting counts are judged fairly. Blue and Red start with 6 cmdAssets, Grey with 7 after this round's structural change (Habakkuk + 3 Ulyanovsks + 3 CL-1201 groups, to match the outline).
- Rounds applied so far: (1) Red H-6J strike wave count 5 every 90 → 8 every 60, with YJ-12 anti-ship load; (2) Blue B-1B / LRASM wave every 90 (count 5) from off the map east; (3) fireSalvo rewritten to walk `foesOf(wv.side)` so three-way ballistic salvos see every hostile side; (4) R12's Grey start brought to parity with B12 and G12 (Ulyanovsk 2); (5) L12 Grey built to outline strength (7 cmdAssets), start air wings trimmed to keep Grey's start aircraft near 60; (6) Grey harass and raid waves thinned (count 7→4 and 5→3, intervals stretched), Blue got a northern B-1B anti-Habakkuk raid every 120 min (count 3), Red a parallel H-6J northern raid at 2:30; (7) AGM-183 ARRW added to WPN, Blue's northern B-1B now carries ARRW, F-22 and J-20 SEAD sweeps added 15 min ahead of the bombers; (9) L12 standoff salvo quadrupled per raid: Blue northern B-1Bs 2 -> 4 and Red northern H-6Js 2 -> 4, SEAD escorts F-22 4 -> 6 and J-20 4 -> 6, interval 120 -> 100, count 3 -> 5. Grey now loses a cmdAsset in 6 of 6 seeds (from 3 of 6). (10) Standoff salvo pushed further: B-1Bs 4 -> 6, H-6Js 4 -> 6, SEAD 6 -> 8. In seed 1 Red takes the ratio lead for the first time (Grey falls to 5/7, Red 4/5 beats it 0.800 to 0.714); lead tally Grey 5, Red 1, Blue 0. (11) Blue adds naval volleys at Grey: CPS added to WPN (spd 50, rng 1500 nm, 3 dmg), stepL12BlueNavalStrike fires 4 TLAM per Blue DDG every 60 min and 1 CPS per DDG every 90 min at any alive Grey ship. Grey now drops to 5/7 in 3 of 6 seeds (from 1 of 6), but Red also loses a cmdAsset in some seeds because the dynamic truce lapses sooner as Grey falls to parity; lead tally regresses to Grey 6/6. (8) anti-leader team-up at L12 — Blue's F-35A + east-B-1B and Red's H-6J anti-ship waves get `order:{at:'g_sea'}` so their standing strikes route at Grey, and `stepAntiLeaderTruce` runs each minute to install a 2-min Blue-Red truce whenever Grey's cmdAsset ratio is strictly highest (it lapses on its own when Grey falls to parity). Each round moves the ending clock and Blue's cmdAssets kept in the right direction; round 8 is the one that finally cracks Grey's cmdAsset immortality.
- After round 8 Grey loses a cmdAsset in 3 of 6 seeds (Ulyanovsk 3 is usually the one that goes). Blue and Red survival is sharply up because the dynamic truce holds whenever Grey leads, and both sides stop killing each other during that window. Grey still leads the ratio tally in all six runs — Grey's 7 starting cmdAssets vs Blue's 6 and Red's 5 show through.
- Long-clock check: a 1200-min (2.4x) run on the same 6 seeds gives the same cmdAsset outcome to the number — Blue 3-4/6, Red 3-4/5-6, Grey 6-7/7 across every seed. Fielded totals double or triple, kills double with them, but nobody's cmdAssets fall further. The battle reaches a steady state within ~500 min where attrition balances. The ceiling is structural: Grey's seven-carrier CAP is a hard floor at 6/7, and more attackers at the current CAP density do not crack it. To push Grey's cmdAssets below 6/7 needs either thinner Grey CAP (MiG-29K count 4->3, YF-23 count 3->2) or a bigger standoff salvo (ARRW count per raid 2->4 so one bomber pair can land on more than one carrier).

Run the full battery with `BALANCE_SEEDS=1,2,...,20 BALANCE_MAX_MIN=600 node tests/t39-balance-l12.mjs`.
