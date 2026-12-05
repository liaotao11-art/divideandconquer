# Phase 1 plan: the level loader and objectives

**Status: APPROVED; built (steps 1–7), see `docs/progress.md`.** The designer's answers to §7:
1. Real regions, no stand-ins.
2. Retire One battle and the Five-day war from the menus now (step 6). The tutorial and training range stay.
3. AI personalities come in Phase 3 with the Grey commander.
4. The new hold-the-air rule, for every level: you hold the air over a zone in a minute when at least one of your aircraft is there and yours outnumber all hostile aircraft there more than two to one. The old Taiwan war keeps its rule until it becomes Level 11 (Phase 5), so the golden traces hold.
5. A kill count ends at the kill that meets it.

**Delivers (outline, build plan):** a `LEVELS` table, forces placed from data, an objective evaluator.
**Gate:** Blue 1 (*First Contact*) and Red 1 (*Southwest Corner*) play from start to finish.

## 1. What the two levels need

| | Blue 1, First Contact | Red 1, Southwest Corner |
| --- | --- | --- |
| Region | Luzon Strait: the Bashi Channel, between Taiwan's southern tip and the Batan Islands | South China Sea: the waters between Hainan and Pratas Island |
| Player | Carrier Strike Group 5: the carrier, a cruiser and 2 destroyers. Also 8 F/A-18E and an E-2D. All at the start | 12 J-10C, 6 J-16 and a KJ-500, all at the start |
| Computer | Red, in waves: 4 J-10C every 20 minutes (5 waves), and 4 J-16 at 1:00 | Blue, in waves: Taiwan's F-16Vs and F-CK-1s, 4 every 30 minutes |
| Win | Hold the air over the Bashi Channel 60% of the time for 3:00 | Shoot down 10 fighters by 3:00 |
| Lose | The carrier sinks | 8 of your jets are lost |

Every unit already exists in `TYPE`:
- Blue 1: `CVN`, `CG`, `DDG`, `F18`, `E2D`, `J10`, `FLK`.
- Red 1: `J10`, `FLK`, `KJ500`, `F16`, `FCK1`.

So Phase 1 needs no pack units; those come in Phase 3.

## 2. What I found in the code

- **Theatres are windows onto one world map.**
  - The game's coordinates are nautical miles, with x = (longitude − 117) × 55 and y = (27 − latitude) × 60.
  - The war is fought in the box 0–570 by 0–400.
  - The training range's four theatres (`LAB_TH`) are other boxes in the same coordinates.
  - The real coastline outside the war's box is already in the file (`FAR`, from Natural Earth), and the map is drawn in world coordinates.
- **Where the two levels sit:**
  - The Bashi Channel (about 221, 360) is inside the war's box, at its south edge. The northern tip of Luzon is just outside.
  - Red 1's waters (x −400 to 0, y 350 to 550) are wholly outside the war's box. They lie inside the training range's South China Sea window.
- **What is tied to the war's box:**
  - The simulation's land checks (`LAND()`: Taiwan, Penghu and the mainland coast near the strait).
  - The rule that removes aircraft that stray off the map.
  - Camera fitting and the shading outside the plot.
  - About 250 uses of `W` and `H` in all, most of them in drawing and the interface.
- **The training range's mini battles are not the war.** They run their own small AI (`labAI`) on frozen units, with their own interface. Levels should run on the real war simulation instead: its fighters, ships, missiles, pictures and interface.
- **`S.tutHold` already switches off the Taiwan war's command systems.** That covers the PLA's squadrons, raids and command; the American commander; Japan; Taiwan's relief flights; the landing; and the fixed end-of-battle rule. The training range uses this to run the simulation without the war around it, and a level can do the same.
- **The pack's Blue and Red groups have no game ids for existing designs.** Each row has a `book` name and an `id` of null. So the loader needs a small table that maps book names to `TYPE` ids, for example `fs_nimitz_class_aircraft_carrier_cvn` → `CVN`.

## 3. Design

### Theatres in world coordinates

```js
const THEATRES = {
  strait:{name:'Taiwan Strait', box:[0, 0, 570, 400]},                     // the war, as today
  luzon:{name:'Luzon Strait', box:[110, 230, 530, 530], bases:{…}, labels:[…]},
  scs:{name:'South China Sea', box:[-480, 300, 220, 700], bases:{…}, labels:[…]},
};
```

- `S.box` is the level's box. It replaces 0..W and 0..H in:
  - the simulation's map edges (the off-map rule, clamping of waypoints and orders);
  - the camera's fit and bounds;
  - the shading past the edge.

  In the war it is exactly `[0, 0, W, H]`, so the golden traces must stay exact.
- **Land.** In the war, `LAND()` stays as it is. In any other theatre, it returns the world polygons that fall in that theatre's box (`labLandPolys()`, already built from `FAR`). Ships then steer round Hainan, Luzon and the Batanes as they do round Taiwan.
- **Bases** are the level's own airfields and decks, for example Red 1's Hainan fields and Blue's southern Taiwan fields. Aircraft land, rearm and relaunch through the existing turnaround code, pointed at the level's fields instead of the strait's `GEO.bases`.
- The 13 theatres the outline says are new still come in Phase 5. Phase 1 builds this mechanism and the two boxes the gate needs.

### Levels as data

One entry per level, shaped like the outline's example:

```js
B1:{ id:'B1', name:'First Contact', player:'blue', act:1, theatre:'luzon',
  sides:['blue', 'red'],
  start:{blue:{group:'b-csg5', take:{CVN:1, CG:1, DDG:2, F18:8, E2D:1}, at:'bashi-east'}},
  waves:{red:[{at:0, every:20, count:5, units:{J10:4}, from:'west', order:{kind:'sweep', zone:'bashi'}},
              {at:60, units:{FLK:4}, from:'west', order:{kind:'sweep', zone:'bashi'}}]},
  zones:{bashi:{x0:…, y0:…, x1:…, y1:…, name:'the Bashi Channel'}},
  win:[{type:'holdAir', side:'blue', zone:'bashi', share:0.6, until:180}],
  lose:[{type:'protect', unit:'CVN'}],
  unlocks:['F18', 'E2D', 'CVN', 'AMRAAM', 'SM2', 'ESSM'] }
```

- **Start forces.** `group` names a `FORCES.oob` group, and `take` says how many of each type the level uses. The loader checks each count against the group, so a level cannot field more than the group has. Units are placed at a named point of the theatre, with ships in formation and aircraft on a combat air patrol (CAP) over it.
- **A carrier's jets** belong to her deck. They come back to her to rearm and relaunch, through the existing deck cycle.
- `unlocks` is recorded now; the technology filter that uses it is Phase 4.

### A minimal wave timetable

- Each wave entry has `at`, `every`, `count`, `units`, an arrival point (`from`: a base or a map edge) and an order.
- `stepLevelWaves` adds each wave when it is due.
- Phase 2 builds on this table: the HUD wave clock, the 15-minute warning, the on-map cap and queue, waves diverting when their base is lost, the package choice, and merging Blue's relief flights (`S.inbound`) and Red's second echelon into it.

### The computer side (a PLACEHOLDER AI)

- Each wave and start group of the computer's side gets its order from the level data, through the order path the player's own orders use (`pOrder`):
  - `sweep` to a zone: fight anything on the way;
  - `strike` a named target;
  - `cap` over a point.
- Each fighter's own AI (`stepFighter`) does the fighting and goes home to rearm. An idle group is sent back to its order.
- It works from its own side's picture (`seenBy`), so it is bound by strict fog too.
- The outline's AI personalities come later:
  - Red swarms the nearest threat.
  - Blue hunts high-value targets.
  - The Grey Team is a vulture.
  - No ganging up on the player.

  I propose they come in Phase 3, built with the Grey commander (see question 3).

### Objectives

- `S.obj` holds the level's primary objectives, bonuses and lose conditions, each with live progress. `stepObjectives` evaluates them each step.
- The level is won when every primary objective is met, and lost when a lose condition is met or time runs out.
- It ends through `endGame` with the level's result. `checkEnd`'s fixed rule is already off under `S.tutHold`, and `battleResult` gets a level branch.
- The types built now are the four these two levels use, chosen so the rest can follow the same shape:

| Type | Built from | Ends the level |
| --- | --- | --- |
| `holdAir` (side, zone, share, until) | The air-share counter (`S.leakMin`), generalised to any zone and side. Your aircraft over the zone against the hostile aircraft there (see question 4) | At `until`: won if your share is at least `share`. It can also become out of reach early |
| `killCount` (side, n, class, by) | The kill log, split by side | Won as soon as n are down. Lost at `by` if not (see question 5) |
| `protect` (unit) | The unit's `alive` | Lost when it is lost |
| `unitsLost` (side, class, n) | The kill log | Lost when n are lost |

- **The Objectives card** (`objHtml`) and the opening card (`objIntroHtml`) get a level branch: the level's name and region, each objective with its progress, the lose conditions and the time left. Your own objective's progress is yours to see, so the 60% share in Blue 1 is shown.
- **The debrief** gets a level branch: won or lost, which objectives were met, kills and losses by side.

### Starting a level

- The start screen gets a temporary **Levels** list with Blue 1 and Red 1, until the campaign screen replaces it in Phase 4 (see question 2).
- `levelStart(id)` does the following:
  1. Calls `newGame` (with strict fog, the player's side and the level's theatre).
  2. Clears the Taiwan war out of `S`, as the training range does.
  3. Sets `S.tutHold`, `S.level` and `S.box`.
  4. Places the start forces, shows the opening card and waits for **Start**.
- In a level, every side's picture comes from its own sensors (`buildPictures` for every side). This replaces Red's Taiwan-war picture (`redSees`: ground control and the KJ-500 over the strait).

## 4. Steps

Each step is a small edit. After each one: `node tools/check.mjs`, `t07` exact (nothing changes for the war), the fast suite, a commit and a push.

| # | Step | Files and functions | Test |
| --- | --- | --- | --- |
| 1 | **Spike: the simulation in another theatre.** Put a few ships and fighters in the South China Sea box by hand and run them, with `S.box` and theatre land. List every place that still assumes the strait. If it is much bigger than expected, stop and ask (fallback: run Red 1 on the strait's map as a stand-in) | `LAND`, the off-map rule, `sendShip`, camera fit | `t13-theatre`: ships keep off Hainan's and Luzon's land; aircraft are not culled inside the box; no errors |
| 2 | **Theatres.** `THEATRES`, `S.box`, the camera and the edge shading; the two boxes, with their bases and labels | the above, plus `draw`'s map edge and `resize`'s fit | `t13` extended; `t07` exact |
| 3 | **Loader.** `LEVELS` (B1, R1); the book-name → `TYPE` table; `levelStart`; start forces from `FORCES.oob` with counts checked; level bases; the carrier's deck for its jets | new code beside `labBuild`; `homeDeck`, Red's return to base | `t14-levels`: each level builds the right units in the right places, with no Taiwan war left in `S` |
| 4 | **Waves and the computer's orders.** `stepLevelWaves`; the PLACEHOLDER level AI | new; hooked in `stepBody` | `t14`: the waves arrive on time and go for their zone; the AI's jets fight and go home |
| 5 | **Objectives.** `S.obj`, `stepObjectives`, the four types, the zone air counter; the end of the level; `battleResult` | new; `endGame`, `battleResult` | `t14`: scripted wins and losses for each objective type end the level correctly |
| 6 | **Cards, debrief and menus.** The level branches of the opening card, the Objectives card, the status strip and the debrief. The start screen loses One battle and the Five-day war and gains a Levels list; the tutorial and training range stay. The tests that started the old modes through the menu (`t01`, `t05`, `t06`) start them through `newGame` instead, which the old war still has for its tests | `objIntroHtml`, `objHtml`, `hud`, `aarHtml`, the start screen | `t15-level-ui`, at 1366×1024 and 1920×1080: start each level from the menu, read its card, play, end, debrief |
| 7 | **Gate.** Blue 1 and Red 1 played start to finish, in four runs: hands-off (the player's units defend on their own) and with a scripted player who wins, each under several seeds. Full `run-all` | | `t14` and `t15`; record the results in `progress.md`; tag `gate-1` |

## 5. Out of scope for Phase 1

- **Phase 2:** the wave clock on the HUD, the on-map cap and queue, package choices, waves diverting, the command sidebar and control groups.
- **Phase 3:** the pack's units in `TYPE` and `WPN`, and the Grey Team's AI.
- **Phase 4:** the technology filter, veterans, saved campaign progress, and the campaign screen.
- **Phase 5:** levels other than B1 and R1, and the new theatres.
- **Phase 6:** medals and ranks.
- **Phase 7:** balance. Blue 1 and Red 1 get first-pass numbers only.

## 6. Risks

- **The strait is everywhere.** Some per-unit code may still steer by `GEO`, for example a Red fighter heading for the mainland's fields, or Taiwan's navy. Step 1 is a spike so that I find these before building on them.
- **The player's interface is built for the war.** The cards come from the war's squadrons (`VFA`, `RSQ`). A level's units may show few cards until the Phase 2 sidebar. Tapping a unit on the map and giving it orders already works. Step 6 checks that both levels can be played this way, and puts up a plain card per type if not.
- **Saves.** A level saved mid-play must reload into the same level: `S.level`, `S.box` and `S.obj` are saved. `t05` gains a level case.
- **Golden traces.** All new behaviour is behind `S.level`, so `t07` must stay exact. Any change is a bug.

## 7. Questions for you

1. **Theatres.** I propose fighting both levels in their real regions now. The simulation would run on a per-level box of the world map, with the real coastline already in the file. That is the mechanism every later level needs, and it means no stand-ins for these two. The fallback is to run Red 1 on the Taiwan Strait map, marked as a stand-in. OK to go with the real regions?
2. **The old modes.** One battle and the Five-day war retire from the menus. I propose doing that in Phase 4, when the campaign screen takes their place, and adding a temporary Levels list now. Or do you want them gone from the start screen in Phase 1?
3. **The computer's play in levels.** For now, each level's data gives the computer's groups their orders (sweep, strike, cap), and each jet's existing AI fights. I propose the outline's AI personalities come in Phase 3, built with the Grey commander. Is that right, or do you want them in Phase 1?
4. **What "holding the air" over a zone means.** Today Red holds the air over Taiwan in any minute its aircraft there outnumber Blue's fighters more than two to one, and otherwise Blue holds it. In Blue 1 that would count an empty sky as Blue's. I propose a rule the same for every side and zone: you hold it in a minute when at least one of your aircraft is over the zone and yours outnumber all hostile aircraft there more than two to one. Should the Taiwan Strait level keep its own rule?
5. **When a kill count ends.** For Red 1, I propose the level is won as soon as the 10th fighter is shot down, and lost if 8 of your jets are lost first or 3:00 passes. The alternative is to play on to 3:00 and judge then. Which do you want?
