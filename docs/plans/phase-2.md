# Phase 2 plan: waves and the command sidebar

**Status: APPROVED (6 December 2026); built.** The designer's answers to §7:
1. Build the North Pacific theatre now (Natural Earth, its own projection).
2. Bring the KJ-600 from the unit pack.
3. The Fujian group is on the map; its hunters turn round on its deck.
4. With no pick by arrival, the first package comes.
5. Easy, Normal and Hard go into the waves now; the menu in Phase 4.
6. Patrol and Strike a named target come with the levels that first need them.

**Delivers (outline, build plan):** the wave scheduler, the wave clock, the command sidebar and control groups.
**Gate:** Blue 2 (*Eyes and Fuel*) runs on waves, with its clock on the HUD.

## 1. What Blue 2 needs

From the Blue campaign table:

| | Blue 2, Eyes and Fuel (Act I, North Pacific) |
| --- | --- |
| You | At the start: 1 E-3, 2 KC-135 and 4 F-22A, flying the air bridge from Alaska. Every 30 minutes, your pick of 2 F-22A or 2 F-35A from Alaska's bases |
| Red | All at once: 2 hunter packages of J-35s and J-15Ts from the Fujian, with a KJ-600 |
| Win | The E-3 and both tankers alive at 3:00 |
| Bonus | Shoot down the KJ-600 |
| Lose | The E-3 is lost |
| Unlocks | F-22A, F-35A, E-3, KC-135 |

- **Units.** `AWACS`, `TKR`, `F22`, `F35`, `J35` and `J15T` are in `TYPE` already. The Fujian, the Type 003 carrier, has no `TYPE` of its own: the game's Red carrier type is `CV`. The KJ-600 is a pack unit (`forces-new-units.js`), due in `TYPE` in Phase 3.
- **Groups.** The pack has no Alaska group. Blue's start force can come from `b-kadena`, which holds 20 F-22A, 16 F-35A, the E-3 and unlimited KC-135s. These are the same jets the outline calls "the F-22s and F-35As that fly to Kadena". Red's comes from `r-fujian`: the Fujian, a Type 055, 2 Type 052D, a Type 054A, a Type 093, 12 J-35, 12 J-15T and 4 KJ-600.
- **New objective kinds:**
  - protect several named units until a time (a win, not only a lose condition);
  - shoot down a named unit (the bonus).

## 2. What I found

- **The North Pacific is not in the game's map data.**
  - The coastline in the file (Natural Earth) covers only 103–146°E and 8–34°N.
  - The map's projection is fixed: x = (lon − 117) × 55 and y = (27 − lat) × 60. That is right only near 23°N. At 52°N, a degree of longitude is 37 nm, not 55, so the map would be stretched east–west by half as much again.
  - So the North Pacific needs two things now:
    - its own coastline, from Natural Earth (reachable from here);
    - its own projection.
  - The Arctic, the Southern Ocean and the Eastern Pacific will need the same in Phase 5.
- **What exists for waves:**
  - `levelWave`, from Phase 1: a wave on a timetable, arriving at a map edge.
  - The war's own reinforcements, which are separate: Blue's relief sorties (`S.inbound`) and Red's second echelon (`stepRsqReserve`).
- **What exists for the sidebar:**
  - The force tabs (Air Force, Navy, Support) with their cards, built from the war's squadrons (`hudCore`, `hudRed`). In a level, these show leftover war cards such as Sorties and Tanker.
  - Flights 1–3: Shift+1–3 assigns a flight, and 1–3 selects one (`assignFlight`, `selectFlight`).
  - Circle select.
  - Keyboard shortcuts for speed, zoom, tabs and objectives.
- **Not yet built:**
  - The Sweep order (attack-move).
  - "Select all of this type".
  - "Next idle unit".
  - Control groups 4–9.

## 3. Design

### The scheduler

One timetable per side, built from the level's `waves`. Each entry is a wave instance with:
- `due`, the time it is due;
- its package, or its choice of two packages;
- its arrival point;
- its state: `warned`, `arrived`, `queued`, `diverted` or `lost`.

Rules:
- **Warning, then arrival.** A wave shows on its side's clock 15 minutes before it is due.
  - On arrival the announcer says, for example, "Reinforcements have arrived: 2 × F-22A at Eareckson."
  - Under strict fog, a side sees only its own waves.
- **Arrival points:**
  - A wave arrives at a named base (a carrier, an airfield, later a giant) or at a map edge.
  - If the base is lost, the wave diverts to the next base its side has.
  - If no base is left, the wave is lost, and the player is told.
- **On-map cap.** A side has at most 150 aircraft (drones included) and 30 ships on the map.
  - A wave that would pass the cap waits in a queue and arrives when there is room.
  - The clock shows "held: at the cap".
  - The cap is a constant, so tests can lower it.
- **Package choice.**
  - A wave with `choose:[{F22:2}, {F35:2}]` shows both packages on the clock from its warning.
  - Tap one to pick it.
  - With no pick by arrival, the first comes (question 4).
- **Difficulty.**
  - Easy makes the computer's waves 25% smaller.
  - Hard makes them 25% bigger and 20% more frequent.
  - Rounding is always at least 1 per type.
  - It is set in `S.cfg.diff`, default Normal. The menu comes in Phase 4 (question 5).
- **What does not change.** The Taiwan war's own relief sorties and second echelon move into the scheduler in Phase 5, when the war becomes Level 11. Until then the war, and its golden traces, stay as they are.

### The wave clock on the HUD

- In a level, the status box that Phase 1 left showing the level's name becomes the clock: "Next wave 0:20 · 2 × F-22A to Eareckson".
- Tapping it opens the timetable in the sidebar.

### The command sidebar in a level

- **Tabs.** The same three: Air, Navy and Support.
- **Cards.** One card per group, not per war squadron. A group is each start entry, and each wave as it arrives (for example "F-22A, wave 3").
  - Each card shows how many of the group are up, turning round and lost.
  - Tapping a card selects the group, as today's cards do.
- **Timetable.** At the top of the Air tab, with the next waves and their package choices.
- **War cards removed.** The leftover war cards (Sorties, Tanker as the war's, Withdraw) are hidden in a level.

### Orders and control groups

- **Control groups 1–9.** Shift+digit assigns, digit selects, and a double press centres the camera. On a tablet, a row of group buttons does the same.
- **Select all of this type.** Key T, or a double-tap on a unit.
- **Next idle unit.** Key X.
- **The order set for this phase:**
  - Move: tap the sea, as today.
  - Sweep: attack-move, the new hotkey W. The group flies to the point and engages anything hostile it meets on the way.
  - Escort: tap a friendly aircraft, for example the E-3 in Blue 2. The group keeps station on it and engages what comes near it.
  - Hold: as today.
  - Return to base: R.
  - Patrol and Strike a named target are left for the levels that need them (question 6).

### Blue 2

- **Theatre.** `northpac`, built with a new tool, `tools/theatre.mjs`.
  - The tool fetches Natural Earth 1:10m land and clips it to the box.
  - It projects the coastline with the theatre's own scale: east–west by cos(latitude) at the box's middle, so a mile is a mile.
  - It simplifies the result and writes it into the game between markers, like the unit pack.
  - The theatre's world coordinates sit far from every other theatre's, so no map data overlaps.
- **Box.** I propose 165°E to 180°, 48°N to 56°N, about 560 by 480 nm (question 1).
  - It holds the Near Islands (Attu, and Shemya with Eareckson Air Station), the Rat Islands, and Russia's Commander Islands.
- **Bases and arrivals.**
  - Blue's jets turn round at Eareckson, on the map.
  - The waves come in from Alaska's mainland bases over the east edge.
- **Red.** The Fujian group is at the south-west corner, with its jets turning round on its deck (question 3).
- **The KJ-600.** Brought into `TYPE` now, with the pack's drawing and game values: a small slice of Phase 3 (question 2).

## 4. Steps

After each step:
- `node tools/check.mjs`;
- `t07` exact, except where a step says otherwise;
- the fast suite;
- a commit and a push.

| # | Step | Files and functions | Test |
| --- | --- | --- | --- |
| 1 | **Scheduler.** Wave instances, the 15-minute warning, arrival at a base or an edge, diversion, loss, the cap and queue, difficulty. Blue 1 and Red 1 move onto it unchanged | replaces `levelWave`'s timetable in `stepLevel`; new `stepWaves` | `t16-waves`: on time, warned 15 min ahead, diverted, lost, queued at a lowered cap, scaled by difficulty; `t14` still passes |
| 2 | **Package choice.** `choose` on a wave; the pick; the default | scheduler; `LEVELS` | `t16`: the choice is offered at the warning and the pick (or the default) arrives |
| 3 | **Wave clock and sidebar.** The HUD box, the timetable, group cards; the war's cards hidden in levels | `levelStrip`, `hudCore`/`hudRed` level branches, the roster | `t18-sidebar` at 1366×1024 and 1920×1080: the clock counts down, the choice is tappable, the cards select their groups |
| 4 | **Orders and control groups.** Groups 1–9, the tablet group row, select all of type, next idle, Sweep, Escort and Return keys | `assignFlight`/`selectFlight` widened, the keydown handler, the tap handler | `t18`: each key and button does its job; a Sweep fights on the way, and an Escort keeps station |
| 5 | **Theatre tool and the North Pacific.** `tools/theatre.mjs`, the theatre's own projection and land, labels | new tool; `THEATRES`, `boxLand` | `t13` extended: Attu and Shemya are land, the sea around them is not, a mile is a mile, ships keep off land |
| 6 | **Blue 2.** The KJ-600 in `TYPE`; `LEVELS.B2`; the new objective kinds (protect units until a time, shoot down a named unit); the bonus shown on the cards and the debrief | `TYPE`, `LEVELS`, `stepObjectives`, `objWords` | `t14` extended with Blue 2: forces add up, waves come every 30 min with their choice, objectives scripted to win, lose and score the bonus |
| 7 | **Gate.** Blue 2 played start to finish in four ways: hands-off, and with scripted players who pick F-22As, pick F-35As, or let it default; under three seeds each. Its clock on the HUD throughout. Full `run-all` | | `t14`, `t16` and `t18`; record in `progress.md`; tag `gate-2` |

## 5. Also in this phase (agreed earlier)

- **Blue's AI picks Red ships from Blue's own picture.** Agreed for Phase 1 or 2. This covers ship strikes, Taiwan's coastal batteries and Japan's ships.
  - It changes the war, so the golden traces are re-recorded and the change logged.
  - It is a separate commit, so the war's change can be seen on its own.

## 6. Out of scope for Phase 2

- **Phase 3:** the rest of the pack's units and the Grey Team's AI. This phase brings in only the KJ-600.
- **Phase 4:** the difficulty menu, campaign progress, and the free-play screen.
- **Phase 5:** other levels and theatres; the Taiwan war's reinforcements moving onto the scheduler; Patrol and named Strike orders, if they are not done here.
- **Phase 7:** balance, including the placeholder wave numbers in Blue 1, Red 1 and Blue 2.

## 7. Questions for you

1. **Where Blue 2 is fought.** The game has no map data for the North Pacific, and its projection is wrong that far north. I propose building the North Pacific theatre now, with Natural Earth's coastline and the theatre's own projection: the same mechanism the Arctic and the Southern Ocean will need. The box would be 165°E to 180°, 48°N to 56°N, around the western Aleutians, with Eareckson Air Station on Shemya as Blue's base on the map. Alaska's mainland bases would be off the east edge. OK? The fallback is a stand-in on an existing map, which you ruled out for Phase 1.
2. **The KJ-600.** Bring it into `TYPE` now, with the pack's drawing and numbers, for Blue 2's bonus objective? Or stand a KJ-500 in for it, marked as a placeholder, until Phase 3?
3. **Red's side of Blue 2.**
   - The outline says "2 hunter packages of J-35s and J-15Ts from the Fujian, with a KJ-600", but not how many jets.
   - I propose each package is 4 J-35 and 2 J-15T, so 12 jets and the KJ-600 in all (placeholder, for Phase 7).
   - I also propose the Fujian group is on the map at the south-west corner, so the hunters can turn round on its deck and come back for the whole three hours. It is just inside the box, so Blue could find and strike it later if a level gives Blue strike aircraft. Blue 2 does not.
   - Or should the Fujian stay off the map, so each hunter flies one sortie and leaves?
4. **A package choice nobody makes.** If the player doesn't pick before the wave is due, I propose the first package (2 F-22A) arrives. Or should the wave wait until they pick?
5. **Difficulty.** I propose to build the Easy, Normal and Hard scaling of the computer's waves into the scheduler now, at Normal by default, with the menu in Phase 4 alongside the campaign screen. OK?
6. **Orders.** I propose Phase 2 builds Move, Sweep, Escort, Hold and Return to base, with their hotkeys, plus control groups 1–9, select-all-of-type and next idle unit. Patrol and Strike a named target would come with the levels that first need them. Or do you want the whole order set now?
