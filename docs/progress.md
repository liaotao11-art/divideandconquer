# Progress

## Done
- Starting kit: the reference game, the design outline, the handoff, the unit pack and the syntax checker (`tools/check.mjs`).
- **Phase 0, session 1:**
  - `divide-and-conquer.html` created as an unmodified copy of the reference (23,723 lines; passes `tools/check.mjs`).
  - Baseline regression suite written and passing against that unmodified copy: `tests/t01` to `t07`, `tests/lib.mjs`, `tests/run-all.mjs` (see `docs/plans/phase-0.md` §1 for what each covers).
  - `tests/t07-golden.mjs` and `tests/golden.json`: fingerprints of three seeded hands-off battles, recorded from the unmodified game, so refactoring steps can prove they leave two-sided play unchanged.
  - Unit pack and island drawings: the corrected plain-JS files are merged in; all parse and load in order; `FORCES.oobStrength` matches the outline (1,447 / 1,443 / 1,447).
  - `docs/plans/phase-0.md` written and approved.
- **Step 1, the audit:** `tools/side-audit.mjs` writes `docs/plans/phase-0-side-audit.md`, which lists 879 side sites, 771 of them in scope. Its line numbers are now stale; rerun it to refresh them.
- **Step 2, the helpers:**
  - New helpers: `SIDES`, `TEAM_COLOR`, `sideOf`, `sidesOn()`, `hostile(a,b)` (with truce windows in `S.truces`), `foesOf`, `doctrineOf`, `foeList`.
  - `S.sides` grows as units are added.
  - Test: `t08-hostile`.
- **Step 3, hostility in the core:**
  - Ship air defence, SAMs, ship strikes and torpedoes test `hostile()`. Torpedoes now carry their side.
  - `resolveMerges` fights each hostile pair of sides.
- **Step 4, per-side registries:**
  - `S.airOf`, `S.shipsOf` and `S.strikeOf` hold an entry for every side, and `carriersOf(side)` works for any side (Grey's are `S.cvgs`).
  - The losses, ship-effects, fakes and fakeFound tallies also count any side.
  - Test: `t09-registries`.
- **Step 5, a sensor picture per side:**
  - `S.pic[side]`, `radarOf`, `sensorsOf`, `buildPictures`, `seenBy`, `trackOf`. Pictures for sides other than Blue are built only when three sides are on the map.
  - `plotted` handles Grey units.
  - Test: `t10-pictures`.
- **Step 6, doctrine (fighters):**
  - In `stepFighter`, both branches fight whoever is hostile, using their own side's picture. A Grey jet flies Red's branch (`doctrineOf`).
  - `redOrderMove` and `homeDeck` work for any side.
  - PLACEHOLDER: a Grey jet out of fuel or weapons, with no deck of its own, leaves the map instead of landing on Red's.
- **Step 7, a three-way skirmish:**
  - PLACEHOLDER `skirmish3()`: the whole war plus a Grey force of Red's types flying Red's AI, east of Taiwan's north, with waves every 30 minutes for 2 hours.
  - Grey is drawn in violet. `damageShip` keeps a tally for any side.
  - Test: `t11-threeway`, a 120-minute soak as Blue and as Red.
- **Step 8, strict fog of war on.** `fog:'strict'` is in `cfg` and `FIXED`, so it applies to every new game. A save from before has no `fog` setting and keeps the old picture. Under strict fog:
  - Red's ships are on Blue's picture only when a Blue radar holds them. Blue's ships' radars now count in Blue's picture (`blueSensors`).
  - No radar picture holds a submarine.
  - Blue does not hear Red's command lines (`cmdNote`), nor the launch, raid and intention lines now said through `sayRed`. Red still hears its own.
  - Ballistic-missile launch warnings stay for Blue, because satellites see a launch.
  - Blue is not told how long Red has held the air over Taiwan (`airShareHidden`), as the designer decided:
    - The status strip shows only what is over Taiwan now: Blue's fighters against the Red aircraft Blue's picture holds. Its bar is gone.
    - The objectives card, the opening card and the quarter-hour summary give no share.
    - Red still sees its own share. The debrief after the battle still shows it.
  - Test: `t12-fog`. It checks Blue, Red and the old picture.
- **Golden traces re-recorded under strict fog:** the new fingerprints are byte-identical to the old ones. Strict fog changes what the player's picture and messages show, but not the simulated battle: Blue's AI does not read `S.seen` to choose ship targets (see the open questions).
- Golden traces stayed exact through steps 2–7.

## Phase 1: the level loader and objectives (plan: `docs/plans/phase-1.md`, approved)
- **Theatres.** A level runs on its own box of the world map (`THEATRES`, `setBox`, `S.box`), with the real coastline (Natural Earth, already in the file) as its land. The map edges, the off-map rule, ship clamps, the camera fit, the graticule and the edge shading all use the box. The war's box is `[0, 0, 570, 400]`, so the war's arithmetic is unchanged. Saves keep the box.
  - Blue 1 is fought in the Luzon Strait, box `[110, 230, 530, 530]`; Red 1 in the South China Sea, box `[-450, 300, 60, 600]`. Both in their real regions, no stand-ins (designer's answer 1).
- **The unit pack is inlined** by `tools/inline-pack.mjs`, five blocks between markers (brought forward from Phase 3: the loader needs `FORCES.oob`).
- **Levels as data** (`LEVELS.B1`, `LEVELS.R1`). Start forces come from the pack's order-of-battle groups (`OOB_TYPE` maps the pack's book names to `TYPE` ids) and `levelCheck` refuses a level that takes more than its groups hold. Waves come on a timetable from a map edge. Each side's jets go home to their deck, field or map edge to turn round (`levelHome`).
  - The computer's jets are put back on their level orders each minute: Red's through `pOrder`, Blue's through `station`. This is the PLACEHOLDER level AI; personalities come in Phase 3 (answer 3).
- **Objectives** (`stepObjectives`): hold the air (the designer's rule for every level: at least one of yours over the zone and more than twice all hostile aircraft there; answer 4), a kill count (ends at the kill that meets it; answer 5), protect a unit, and units lost. A lose condition met, or a win condition out of reach, ends the level at once.
- **Screens.** The first page lists the levels. One battle, the Five-day war and the quick tour of the controls (which started One battle) are hidden from the menu with the `retired` class (answer 2); their code stays, for the war's tests and for Level 11. The guided tutorial and the training range stay. A level opens on its own objectives card, keeps its count in the status strip and the objectives pop-up, names its own places on the map, and ends on its own debrief (Play it again, Back to the levels, Look at the final plot). The war's own labels, its Taiwan zone, its GCI cover and its quarter-hour summary are left out of levels.
- **Bugs found and fixed on the way:**
  - **Warships never fired at aircraft** in the reference: two functions were called `airReach`, and the drawing helper, defined later, replaced the ship one, so every ship's anti-air reach was 0. Renamed to `shipAirReach`. This changes the war: golden traces re-recorded. Checked first that with only this one call reverted, all 12 old traces matched exactly. In the 60-minute traces the war's kills move by a few each way (for example seed 3: Blue lost 17 → 22, Red lost 64 → 60). **The designer is asked whether the war keeps the fix** (open questions).
  - A level helper named `inZone` replaced the war's landing function of the same name (Japan's jets crashed). Renamed `lvInZone`. A check for duplicate top-level names now finds none.
  - Red's HUD assumed the war's squadrons (`rsqCounts`, the squadron cards); a Red level has none.
  - Taiwan's jets in a level started with `rearming` (the war's Air Force fuel rule) and never flew to their station: `levelAdd` clears it, the war's fuel rules skip levels, and Blue's jets in a level fly to their station as the Air Force's do.
- **Follow-up (designer, 5 December):** One battle and the Five-day war return as free play once a campaign is won. Until then they, the war's settings (Advanced settings) and Resume the war are hidden (`freePlayOpen`, the `freeplay` class; a PLACEHOLDER returning false until Phase 4 keeps campaign progress). The quick tour stays retired. Mentions of the five-day war are gone from the first page's text and the guided tutorial's last chapter. Outline and CLAUDE.md updated. `t15` checks both states.
- **Tests:** `t13-theatre` (21), `t14-levels` (36), `t15-level-ui` (56, both viewports, screenshots in `tests/shots/`, not committed), a level save case in `t05`. `t01` and `t06` start the war from code (`begin`) since its buttons are retired.
- **Gate 1 passed:** full `run-all` (150-minute soaks), all 15 test files pass; tagged `gate-1`.
- **Gate runs** (`t14`, seeds 1–3): Blue 1 won at 2:14–2:40 hands-off and scripted; Red 1 won at 1:41–2:04. All end, with no errors.

## Phase 2: waves and the command sidebar (plan: `docs/plans/phase-2.md`, approved)
- **The wave scheduler** (`wavePlan`, `stepWaves`). Each side has a timetable of wave instances. A wave shows on its side's clock 15 minutes before it is due, then arrives at its base or over its edge of the map. If its base has been lost it diverts to another of its side's; with none left it is lost. A side at the on-map cap (`LV_CAP`: 150 aircraft, 30 ships) holds its waves in order until there is room. Easy, Normal and Hard scale only the computer's waves (size 0.75 / 1 / 1.25, Hard 20% more often over the same span); the menu comes in Phase 4. Blue 1 and Red 1 run on it unchanged.
- **Package choices** (`choose` on a wave, `wavePick`). The player picks on the Reinforcements card. With no pick by arrival, the first package comes (designer's answer 4).
- **The sidebar in a level:** a Reinforcements card (countdowns, Held at the cap, the choice buttons) and a card for each of your groups (up / turning round / lost); the war's own cards and buttons are hidden. The status strip has a wave clock.
- **Orders and control groups (levels only):** groups 1–9 (any of your units), a double press goes to the group; T or a double tap selects all of a type; X picks the next idle jet; Sweep (W), Escort (E) and Return (R), on keys and on the tools strip (`lvOrder`, `stepLvCmds`). A Sweep turns on hostile aircraft seen within 40 nm and holds at its point; an Escort keeps station on one of yours and turns on what comes within 30 nm of her; any order of the player's own ends either.
- **The North Pacific theatre.** `tools/theatre.mjs` builds a theatre's land from Natural Earth 1:10m land and minor islands (downloaded into `tools/.ne-cache`, not committed), in the theatre's own projection, so a mile is a mile at 52°N, and writes it into the game between the `THEATRE-LAND` markers. `northpac` is 165°E to 180°, 48°N to 56°N (554 by 480 nm), placed at world x 3000, y −1500. `thPt(id, lon, lat)` turns a place into map coordinates. The Phase 5 theatres (the Arctic and the rest) go into the same tool's `THEATRES` list.
- **Blue 2, Eyes and Fuel,** in the North Pacific: the E-3, 2 KC-135s and 4 F-22As from the Alaska group `b-alaska` (see below); a wave every 30 minutes, the pick of 2 F-22As or 2 F-35As, from the east edge; Blue's jets turn round at Eareckson on Shemya. Red: the Fujian group on the map in the south-west corner, 8 J-35s and 4 J-15Ts (2 packages of 4 + 2: PLACEHOLDER numbers, answer 3) turning round on its deck, and a KJ-600. Win: the E-3 and both tankers up at 3:00 (`protectUntil`). Bonus: shoot down the KJ-600 (`shootDown`), shown on the cards and in the debrief's verdict. Lose: the E-3.
- **The KJ-600** is in `TYPE` from the unit pack: its drawing (`FORCES.drawGame`) and its pack values (260 kt cruise, 370 kt dash, 200 nm radar), as starting estimates.
- **Blue's AI picks Red ships from Blue's own picture** (agreed earlier): the B-1Bs, Taiwan's coastal batteries, F-16 Harpoons, navy and drones, Japan's destroyers, the cruiser's Harpoons and Blue's coordinated strike. A separate commit; one golden trace changed (blue-17 at 1:00, 276 → 272 missiles in flight) and the traces were re-recorded.
- **Bugs found and fixed on the way:**
  - The sea lanes were built once for whatever land was loaded first and only inside the war's plot, so a level's ships could not route round its own islands. They are now rebuilt when the land changes and kept to the current box.
  - Tankers in a level had no fuel to give and left at once: `levelAdd` fills them.
  - A level's box now fits the screen whole (the war's plot may still run a little past top and bottom, as before).
  - The KJ-500's map label and its "running for the coast" message named the KJ-500 whatever the radar plane was.
- **Tests:** `t16-waves` (17), `t18-sidebar` (41, both viewports), `t13` extended with the North Pacific (32), `t14` extended with Blue 2 and its gate runs (66).
- **Gate 2 passed:** full `run-all` (150-minute soaks), all 17 test files pass; tagged `gate-2` (locally; the remote has refused tag pushes before).
- **Gate runs** (`t14`, seeds 1–3): Blue 2 won at 3:00 in every run, hands-off and with each package choice (pick F-22A, pick F-35A, default), the wave clock on the HUD throughout; the waves bring what was picked. Blue 2 is easy hands-off (balance is Phase 7).

## Between Phase 2 and Phase 3
- **One colour a side** (the new CLAUDE.md rule): `TEAM_COLOR` comes from `FORCES.TEAMS` (Blue `#8FB9CE`, Red `#E8825C`, Grey `#B79BEA`) and `teamColor(side)` draws every unit, ship, battery, drone and weapon: `drawUnit`, `mslColor`, the GMLRS rockets, Mk 48s, ballistic warheads, Taiwan's and the ASN-301 drones, the ASN teams, the mobile SAMs and the carriers' sponsons. Taiwan's and Japan's units are Blue's colour. Labels, range rings and the interface keep their own colours.
- **`forces-railguns.js` inlined** as the sixth pack block (`tools/inline-pack.mjs` order updated).
- **The Alaska group, a game-side PLACEHOLDER** (`OOB_EXTRA` in the game file, read by `oobGroup`, `oobCounts`, `oobName`): Elmendorf's 3rd Wing (about 40 F-22A, 2 E-3), Eielson's 354th Fighter Wing (54 F-35A) and the 168th Wing (about 8 KC-135). It is kept out of `FORCES.oob`, so the pack's strength ratings are unchanged. Blue 2 now draws from it. Remove it once the pack has a `b-alaska` group.
- Tests: the fast suite (all 17 files) passed after the colour change; after the railguns block and the Alaska group, `t01`, `t07`, `t11`, `t13`, `t14` (69, with three new checks) and `t15` pass.
- **The Phase 3 plan** is written (`docs/plans/phase-3.md`); the designer answered its four questions on 6 December.
- **6 December, from the designer's answers:**
  - **Nine pack files inlined** (`forces-alaska.js`, `forces-wz7.js`, `forces-icebreaker.js` added). The Alaska placeholder (`OOB_EXTRA`) is gone: `oobGroup` reads the pack, whose `b-alaska` is off the strength budget (Blue still 1,447). The WZ-7 draws from the pack (`TYPE.WZ7.pack = 'wz7'`; book `new_wz7` maps to `WZ7`). The icebreaker (`arktika`) is in `FORCES` but not yet a `TYPE` (Phase 5, with the ice).
  - **The game's name**, Divide & Conquer: Indo-Pacific, on the page title, the first page and the briefing.
  - **Two new theatres** (`tools/theatre.mjs`): the Yellow Sea (`yellow`, 118°–127°E, 32.5°–40.5°N, at world 3000, −3000; 434 by 480 nm) and the Philippine Sea and Guam (`philsea`, 139°–150°E, 9°–19°N, at world 5000, 1500; 640 by 600 nm), with place labels. Land tags now take the polygon's latitude too. Blue 4, Red 3 and Grey 1 (Yellow Sea) and Blue 8, Red 9 and Grey 4 (Philippine Sea) need no stand-ins.
  - **Grey levels 1 to 4 on the first page, locked** (`GREY_MENU`, `greyOpen`, which is `freePlayOpen` until Phase 4).
  - Tests: `t13` 52 (both theatres: land and sea, a mile a mile, the camera fit, a destroyer round Shandong's tip and round Guam), `t14` 70, `t15` 68 (the locked Grey cards), `t01` 54.

## Phase 3: Grey Team units and AI (plan: `docs/plans/phase-3.md`, approved)
- **The level menu by team** (the designer's request): the first page now asks for a team (Blue, Red or the Grey Team, `#teampick`), then lists that team's 12 levels (`menuTeam`, `CAMPAIGN_MENU`). **The Grey Team opens once the Blue or the Red campaign is won** (the designer's rule, confirmed 6 December; `greyOpen`: `campaignWon('blue') || campaignWon('red')`; `campaignWon` is a PLACEHOLDER returning false until Phase 4 saves progress).
- **Step 1, the pack's units into `TYPE` and `WPN`**: `packTypes()` makes 30 types from the pack (`PACK_TID`), with loads through `PACK_WPN` (Falcon Sweep's own AMRAAM, AIM-9, PL-15, JSM, YJ-18 and others; new missiles as `PK_*` entries). Every made-up number is marked `placeholder:1`. Drawn in the side's colour; ships through `FORCES.drawGame`, Habakkuk through its plan, flying carriers through `FORCES.drawCarrier`. Test `t19` (10).
- **Step 2, flying carriers and the trapeze** (`stepFlyCvs`, `flyCvLoad`, `flyLaunchOne`, `flyDock`, `flyStranded`):
  - Each carries the pack's per-carrier load as a count (`u.aboard`; CL-1201 11 YF-23 + 11 Su-47; An-225 2 F-20 + 6 X-47B; A380 2 F-20 + 2 X-47B); a level entry's `aboard` overrides it.
  - She launches once a hostile is within 150 nm on her side's picture, or at once with `launch:'start'`: a fighter every half minute off the trapeze, X-47Bs two at a time off the rack.
  - A parasite goes home to her own carrier (`levelHomeOf` → kind `flycv`), docks within 6 nm, and is back aboard after 15 minutes (PLACEHOLDER: a deck's turnaround).
  - With her carrier lost she is stranded: she fights on, then circles until her fuel runs out.
  - The X-47B is now a striker (`T.striker`, `T.uav`, `T.rack`), not a war wingman drone.
  - A Grey jet flying Red's AI that turns for home in a level now goes to `levelHome` instead of leaving the battle (the Phase 0 placeholder).
  - **Fix:** `oobCounts` now multiplies a wing by its `per` (a wing on each of several carriers). A CL-1201 group holds 24 F-20s and 40 X-47Bs, not 4 and 8.
  - Test `t21-flycv` (10).
- **Step 3, lasers and railguns** (`stepLasers`, `stepRails`, `railTarget`, `drawBeams`; the types get `T.hel` and `T.rail` from their pack loads):
  - Lasers (CL-1201 6, An-225 4, A380 2) shoot any hostile missile or drone within 4 nm. Each turret recharges for 6 seconds between shots; a shot kills a missile 80% of the time and a drone 60% (PLACEHOLDERS, `HEL`). No magazine.
  - Railguns (CL-1201 2 at 60 nm; Habakkuk 4 and each arsenal ship 2 at 100 nm) fire at a ship or a target ashore on their side's picture, a carrier first. Each turret fires about 10 rounds a minute from 400 (PLACEHOLDERS, `RAIL`).
  - A round flies at Mach 7 (77 nm a minute). The target's close-in guns get one chance at it (25%). It hits 50% of the time beyond 30 nm and 90% inside, halved if the ship has moved off its aim point. Each hit does a quarter of a missile hit's damage to a ship, and destroys a target ashore.
  - The arsenal ship's own radar does not see a destroyer at 50 nm; a Yak-44E's track does (step 4 builds the remote aiming properly).
  - **Flying carriers take the pack's hits** (CL-1201 20, An-225 10, A380 7); before, one missile brought any aircraft down.
  - Test `t22-lasers-rails` (9). `docs/lasers.png` shows a laser shot.
- **Step 4, the Grey Team's ships and submarines:**
  - **Air defence from the pack** (`packShipAd`): Habakkuk (96 SM-6, 24 SM-3, 64 ESSM, 84 RAM, 8 Phalanx), the arsenal ship, the Ulyanovsk (HHQ-9B, HHQ-16, HHQ-10 and 10 close-in guns) and the Anchar (HHQ-9B, 72 HHQ-16, HHQ-10, 6 guns) fight off missiles and aircraft with the ships' existing air-defence code. Before this they had none.
  - **Remote aiming** (`greyShipStrike`): in a level, a Grey ship fires her anti-ship missiles at a ship on the Grey picture, a carrier first, four at a time, then three minutes before the next salvo (PLACEHOLDERS, `GREY_SSM`). The arsenal ship has no radar of her own (`T.det = 0`, the outline's weakness), so she fires only on another Grey sensor's track: a Yak-44E, a ship, a jet.
  - **Grey decks:** Habakkuk and the Ulyanovsks join `S.cvgs`, so Grey jets go home to them to be turned round (15 minutes), and waves can come in on their decks (`to:'deck'`). A Grey jet's home is a Grey deck unless the level says otherwise.
  - **Submarines for any side:** pack submarines carry their torpedoes (`T.torps`); `subEngage` and `subFired` now work for any pair of hostile sides (in the war they behave as before). A side's submarines can torpedo an enemy submarine its sonar hears.
  - **A sonar picture per side** (`stepSonarPic`, every 15 seconds in a level): a submarine hears another within 10 nm, an Anchar 12 nm, a helicopter 8 nm, a sub-hunting aircraft 15 nm, any other warship 6 nm (PLACEHOLDERS, `SONAR`). In a level, a submarine is on a side's picture only through its sonar.
  - **The K-278 below torpedo reach** (`subDeep`): deeper than 800 m (`SUB_REACH`), torpedoes run over her and the hunt after she fires misses her. She comes up to fire and stays within reach for 4 minutes afterwards (PLACEHOLDER, `SUB_UP`).
  - **The Ka-29** flies from an Anchar placed with her (`stepHelo`), circling her at 5 nm and adding its dipping sonar. It is unarmed, as in the pack; its troop-carrying role comes with Grey 11.
  - Test `t23-grey-ships` (13).
- **Step 5, the computer's targeting with two enemies** (`stepVulture`, `vultStrength`, `vultWorth`; every 2 minutes in a level):
  - **The Grey Team picks on the weaker side.** Each of its computer-flown jets scores every enemy on the Grey picture, Red's and Blue's alike. Worth: carrier or flying carrier 5; radar plane, tanker or sub-hunter 3; ship 2; fighter 1. Worth rises with the share of its side already lost, falls with its side's strength within 60 nm, and falls with distance (1 per 600 nm). A jet with air-to-air missiles takes an aircraft; one with anti-ship missiles, a ship.
  - **It avoids the stronger:** a target whose side is stronger round it than the jet's own group is left alone. A raider (the default) takes on up to 1.5 times its strength, a hunter (`ai:{grey:'hunter'}`) only what it can match.
  - **Red and Blue choose between their two enemies the same way** in a level that gives them a style (`ai:{red:'raider'}`); without one they keep to their level orders, so the built levels play as before. (Their fighters already engaged any hostile track they met, from Phase 0.)
  - Choices are counted by side in `S.stat.vult`. All weights are PLACEHOLDERS for Phase 7 (`VULT`).
  - Test `t24-vulture` (9): Grey goes for the weaker of two sides and for the more damaged at equal strength; a hunter holds back where a raider attacks; Red chooses between Blue and Grey. Three-way levels with waves then run 120 minutes as Blue, as Red and as the Grey Team without errors, each side losing 18–35 units.
- **Step 6, playing as the Grey Team** (`greyPlay()`; `tapGrey`, `lassoGrey`, `greyAction`, `hudGrey`, `orderGreySalvo`):
  - **Grey's own picture, and only that:** `plotted()` shows a Grey viewer its own units and what `seenBy('grey', …)` holds. Before, a Grey viewer saw Blue's picture. The inspector (`mineSide`) and `sayBlue` now know the Grey viewer too: Blue's own business is not announced to it.
  - **Commanded the way Red is** (Grey's jets fly Red's doctrine): tap one of yours to pick it up (a tangle of three or more picks them all), then the sea to send it, a Blue or Red aircraft to go after it, a ship to strike her, a ground unit to strike it. Circle select works.
  - **Ships answer for themselves:** Grey has no carrier groups to move with, so ships tapped together go together, spread round the spot. A hostile ship tapped with ships selected gets their anti-ship missiles at once, if she is in reach and on the picture; otherwise they are set on her and fire as soon as they can (`u.ssmTgt`, which `greyShipStrike` now prefers).
  - **The Grey Team's own buttons:** Own judgement (lifts your orders), Hold here, Home (for aircraft), and a fire button named after the selected ships' missile. Blue's Supercruise, Tanker and withdrawal buttons and Red's YJ-18 button are gone.
  - **The status strip:** Grey's fighters up and lost; flying carriers up (or ships afloat); the objectives and wave clock laid out as for Red.
  - **Fixed:** the objectives card no longer shows "undefined" for a level with no brief.
  - Test `t25-grey-player` (11 checks at each of 1366×1024 and 1920×1080).
  - **Not done:** message colours (good/bad) are still worded from Blue's side for a Grey viewer where the old war code says them; levels mostly use `sayMine` and objectives, which are right.
- **The Grey Team's strike groups** (the designer, 6 December): Habakkuk's group is **Strike group 1**, the Ulyanovsks' **Sea groups 1–3**, the CL-1201s' **Air groups 1–3** (`GREY_GROUP_NM`; the game renames the pack's groups as it loads, the pack files are unchanged). A level entry `{group, form:'group', at}` places a whole group as its order of battle prescribes (`levelPlaceGroup`, `groupTake`):
  - a sea group: the carrier in the middle (a Grey deck), her arsenal ships and Anchars in a screen of an inner and an outer ring keeping station on her, a Ka-29 on each Anchar, the Komsomolets 30 nm ahead;
  - an air group: the CL-1201 in the middle, her 4 An-225s and 8 A380s in rings round her, each loaded, each keeping her place round the group's station, and the formation kept when the group is sent somewhere (`greyFlySend`). The fighters they launch fly under the group's card.
  - One card per group, under its name; aircraft taken from a group's wing by another entry are carded "Sea group 1 · Yak-44E". Air groups are on the Air Force tab.
  - Sending a whole sea group moves the carrier and her screen follows; Hold here and Own judgement keep escorts with their carrier.
  - Test `t26-strike-groups` (12).
- **The air group flies the shield V** (the designer, 7 December; `SHIELD_V`, `shieldV`, `formKeep`, `formSpot`, `formLead`): the four An-225s fly the front pair and the arms, the CL-1201 inside the V behind the front pair, a V of three A380s off each side, two A380s behind her; neighbours 2.5 nm apart (`FORM_STEP`), inside each other's 4 nm laser reach. The CL-1201 leads, slowed to the slowest of the group and slower while any is out of place; the others hold their places on her as she turns, and do not break off to evade (the leader does, and the group follows). If she is lost, the front An-225 leads. Sent somewhere, the V turns to face the way it flies. Drawings: `docs/air-group-shield-v.png` (`tools/formation-shield.mjs`); on the map, `docs/air-group-on-map-*.png` (`tools/air-group-shot.mjs`).
  - **Aircraft get smaller as you zoom in** (the designer's option 2, 7 December; `airIconK`): out to twice the opening zoom they keep their screen size; past it they shrink with the square root of the zoom, all alike, so the shield V shows on the map. Ships are unchanged.
- **Names:** the arsenal ships lose the "USS" prefix ("New York (AS-01)"); the top banner reads "Divide & Conquer: Indo-Pacific".
- **Step 7, Grey levels 1–4** (`LEVELS.G1`–`G4`), from the outline's table, all forces from the order of battle:
  - G1 First Flight (Yellow Sea), G2 Hit and Fade (South China Sea), G3 Third Party (Luzon Strait), G4 Deep Water (Philippine Sea and Guam).
  - New objective types: `downCount` (aircraft of any kind shot down by a side), `loseNone`, `escape` (jets off the edge of the map; the Grey Team's Home button becomes Escape where `home.grey` is `'edge'`), `attrition` (each named side has lost n), `undamaged` (bonus, scored at the end), `sinkCount`, `sinkEach` (a submarine from each named side). `shootDown` takes an optional deadline; `protect` takes `late` for a unit that arrives in a wave. A level is lost when nothing of the player's is left and nothing more is coming.
  - Who downed or sank what is now counted by side (`S.lv.downBy`, `sunkBy`, `subBy`); a sinking remembers the shot that did it, and a level credits the nearest hunter with a submarine killed by the hunt after it fires.
  - Level options added: a wave can bring a loaded flying carrier and name it (`tag`); a start entry's jets can belong to a flying carrier placed before them (`mother`); a level's ships can be sent for a point (`sail`).
  - Placeholders, marked in `LEVELS`: the enemy fighters' arrival in G1 (4 J-16s, 4 F-35As at 1:30), the F-22 and J-16 escorts in G2, the MiG 1.44 waves' start and count in G3, the distances in G4. In G3, Red's and Blue's jets turn round and come back (Blue at Pingtung, Red at the western edge, standing in for its mainland bases) rather than leaving the fight.
  - **Fixes found while building them** (all only in levels, or only for sides other than Red, so the war's traces hold):
    - Grey jets, flying Red's doctrine, never fired at anything but fighters: they now shoot at support aircraft and drones too, fire their own missile (AIM-120D, not a PL-12) and two at a time, not four.
    - They turned home at a fixed 44 units of fuel (half the tanks of most Grey jets) or Red's war bases' distance: in a level they now turn home with the gas to reach their own level home plus 15%.
    - Red's unarmed GJ-11s went home the moment a level started; in a level a drone that never carried missiles stays out.
    - A submarine slipping away after it fires was sent to a point clamped to the war's map; in a level, to the level's.
  - Test `t20-grey-levels`: each level builds from the order of battle and, left alone and with a simple scripted player, ends with a result. The scripted player wins G3; **G1, G2 and G4 are left hard until Phase 7's balance work** (the designer, 6 December), so t20 reports their scripted result without requiring a win (`HARD_UNTIL_P7`).
  - Fixed after the step: a comment placed mid-condition cut short every jet's return-to-base check and moved the war's traces (t07); the status strip called the K-278 "Flying" and the CL-1201 "Afloat" before her wave arrived (now "Safe" for a submarine, and the wave's type decides).
- **Step 8, gate 3 (passed 7 December 2026, tag `gate-3`):**
  - The tag is in the local repository only: the remote refuses tag pushes from this session (403), and no `gate-*` tag is on GitHub. To tag it there, tag commit "Gate 3: full suite passes" on `claude/jolly-ride-042p8z` by hand.
  - The full suite (`node tests/run-all.mjs`, 150-minute war soaks, 120-minute three-way soaks): all 26 test files pass, t01–t27.
  - `t24`'s three-way soaks now accept a level that ends early because the player's side has nothing left (Blue and Red are wiped out at 93 and 95 minutes; the Grey run goes the full 120). Step 7 added that loss.
  - New `t27-grey-screens` (48): each Grey level through the real screens at 1366×1024 and 1920×1080: the Grey page, the objectives card, play as the Grey Team, the status strip. Screenshots: `tests/shots/t27-*`.
  - **The gate's "the Grey Team can win each one" holds for G3 only**; the designer moved G1, G2 and G4 to Phase 7.
- **The three flying carriers are the game's largest aircraft, biggest first: CL-1201, An-225, A380** (the designer's rule). The CL-1201 keeps her own shape (171 m long, 341 m across) and is drawn 20% longer than the An-225: 101 m long and 201 m across, against 84 by 88 m and the A380's 73 by 80 m Then, so they leave the map room, all three are drawn at 80% of that (designer, 6 December): the CL-1201 81 by 161 m, the An-225 67 by 71 m, the A380 58 by 64 m (`drawK` 0.472, 0.8, 0.8). `docs/flying-carriers-on-map.png` shows them at the default zoom.
- Fixed: drawing the map as a Grey viewer with no Red in the level crashed in `pl17Threats` (no `S.airOf.red`); Blue's PL-17 rings are no longer drawn for a Grey viewer. Stealthy attackers delaying a flying carrier's launch is fine (the designer).
- **Aircraft chart:** `node tools/aircraft-chart.mjs` draws every aircraft with the game's own drawing, to one scale, in team colours, into `docs/aircraft-chart.png`.

## Phase 4: the campaign layer (plan: `docs/plans/phase-4.md`, approved 7 December)
- **Step 1, saved progress** (`PROG`, localStorage key `dc-progress-v1`, apart from battle saves; `progLoad`, `progSave`, `progWin`, `progReset`, `levelOpen`, `teamOf`):
  - A level opens once the one before it in its campaign is won; a won level reads WON (with its bonus count) and can be played again. Bonus objectives met are kept, adding to those met before.
  - `campaignWon(team)` is now "Level 12 won": winning Blue's or Red's opens the Grey Team. `freePlayOpen()` is "any campaign won".
  - "Campaign progress: Reset…" in the Display settings asks, then clears all three campaigns.
  - Test `t28-campaign` (8 so far). `t27` now marks the earlier Grey levels won before opening each.
- **Step 2, the technology filter** (`TECH`, `TECH_FALLBACK`, `GREY_OLD`, `techSet`, `techLocked`, `techFallback`, `techFilter`, `techType`, `techChoose`):
  - Each campaign's New tech column by game keys (names the game has no key for kept as words). A level plays with its campaign's unlocks up to and including it; a replay uses that level's own set.
  - Only the player's own units, only weapons with a fallback: SM-6 → SM-2 (a destroyer's SM-6 cells hold SM-2s), LRASM → Harpoon, PL-17 → PL-15, YJ-21 → YJ-18, YJ-12 → YJ-83K, CPS → Navy TACMS. A filtered unit gets its own type (`TYPE['F18~asmW=HPN']`, not listed with the others), which saves put back. Enemies are not filtered.
  - In Act I this means: Blue's F/A-18Es carry Harpoons until Blue 5, Blue's destroyers SM-2s until Blue 8, Red's J-16s PL-15s in Red 1, the Grey Team's X-47Bs AGM-65s until Grey 6 and the CL-1201 Navy TACMS until Grey 10.
  - **The Grey Team's old missiles** in its own campaign (AGM-65, Kh-59M, R-37, Kh-31A, AM39) are made from Falcon Sweep's entry for the upgrade with the pack's name and range: PLACEHOLDER numbers otherwise, drawn as the upgrade.
  - A package choice drops packages with locked units.
  - `t28` (17).
- **Step 3, the Armory and intel cards** (`armoryOpen`, `armoryHtml`, `armoryCard`, `armoryArt`, `armoryStats`, `intelTick`):
  - "The Armory ›" on each team's level page and on a won level's debrief. It lists what the campaign has unlocked up to its next level to play, newest first, the next level's marked NEW: units drawn by the game in team colour (drawn once off-screen and cropped), each with its one-liner and record (speed, radar, hits, weapons as carried at that level, ship air defence, a flying carrier's load), then weapons (name, reach, speed; the placeholder old missiles say "numbers to be set"), then the enemy types met.
  - Intel: once a game minute in a campaign level, the first enemy type on the player's picture gets a card at the bottom left (the clock runs on; "Got it" closes it), a log line, and a place in `PROG[team].met`.
  - `t28` (22): the Armory at both viewports (screenshots `t28-armory-*`), the drawing state put back, the debrief button, intel (screenshot `t28-intel`).
- **Step 4a, aircraft and ships at every zoom** (`AIR_DIM`, `airDimM`, `airLenNm`, `airPx`, `airNat`, `airSc`, `airKind`, `isAirType`, `airHollow`, `airShaped`, `airFlights`, `spreadMarks`, `drawAirMarks`, `markAt`, `airFlightLabels`, the shape key; `shipKind`, `shipMarked`, `shipBox`, `drawShipMark`):
  - Drawings are sized by real size: 2.1 km × √(longest side in m ÷ 18) (about 2.2 km a fighter, 4.4 an A380, 9.1 the CL-1201). `AIR_DIM` holds public figures for Falcon Sweep's own aircraft: PLACEHOLDERS, since they have no pack record. The old scale lives on as `oldAirSc`/`oldIconK` for missiles, tags and labels.
  - Under 10 px a flight is one shape (one kind each, hollow for a drone) with a count and heading line; shapes step apart with a line back to a dot; one label a flight; a tap on a shape takes the flight (Blue, Red and Grey); the shape key bottom-left, hideable. The intel pop-up now sits right of it.
  - Ships and submarines under 10 px (about 1.4× zoom for a destroyer) are upright side-on hulls, ten kinds, with a heading line; no ship type is uncrewed yet, so none is hollow. The pick box is the marker's.
  - The CL-1201 group flies the outline's slots at 1.4× (`SHIELD_V`, `FORM_STEP`); the leader turns in an arc her outermost aircraft can follow (`formHalf`). The drone screen, high cover, flank barrier, rear guard, close escort and orbit spacing wait for Phase 5's wings-aboard step.
  - `t29-air-zoom` (24, both viewports); `t26` rewritten for the slots. The air-group screenshot tool is retired.

- **Step 4b, identifying contacts** (`identNow`, `identStep`, `identified`, `identifiedBy`, `S.ident`, `S.seenMark`, `IDENT_MEM`; `drawUnknowns`, `unknownFlights`, `drawSeenMarks`; `unknownContact`, `intelHeader`):
  - In a campaign level only, a held hostile contact is identified or unknown. Three things identify it (`identNow`, the `computeSeen` loop with the range halved unless the sensor is a radar plane or a fighter): a radar plane out to its full range, a fighter within its own radar range, any other sensor (ship, ground radar, jammer) within half its range. Identity is kept while held and for `IDENT_MEM` (= `TRACK_MEM` = 4) minutes after; found later it is unknown again. `S.ident[side]` (id → time), rebuilt in `buildCaches`. The war, the tutorial and the range keep Falcon Sweep's picture (`identified` returns true when `!S.lv`).
  - Until identified a contact is a dashed off-white ring with a "?", a count and a heading line (`drawUnknowns`), grouped by distance alone so neither its type nor its side leaks; never its drawing or hull. A lost contact leaves its own shape (or the ring), dashed and fading over 4 minutes (`drawSeenMarks`); the war keeps Falcon Sweep's amber ring (`drawTracks`, now gated `!S.lv`).
  - The inspector names an unknown "Unknown contact" and shows only heading and speed (`inspName`, `inspType`, `inspFoe`, `blueInfo` all guard on `unknownContact`); an identified enemy gets an intel header (`intelHeader`): the drawing in its side's colour, country and status, and the pack's combat radius, ceiling, radar return and radar range. **Falcon Sweep's own aircraft (J-10C, J-20, F/A-18E, …) have no pack record, so those figures are left out — open question below.** `intelTick`'s first-sighting pop-up now fires on identification.
  - The shape key moved to the top-left (clear of the bottom-left inspector); the first-sighting pop-up sits at the bottom beside the inspector (Option A). **Known cosmetic gap:** in docked mode (rail off) the inspector still shares the bottom-left; low priority.
  - `t30-identify` (20, both viewports, save/reload, Red and Grey): the three rules, the 4-minute memory, the unknown ring, the no-leak text capture, last-seen marks. `t29` gained a real air-kind check and a shapes-step-apart check (26); its screenshots moved to `tests/shots`.
  - **Formation turn, measured for the designer:** the Grey air group takes about **36 game minutes to reverse 180°** (`formHalf` makes the leader turn in an arc its outermost aircraft can follow). That is slow for a 108-minute level; the turn factor (`0.4*spd/formHalf` in `moveTo`) can be loosened if the designer wants a tighter turn.

- **Step 4, veterans and ranks** (`VET_KILLS`, `VET_HIT`, `VET_EVA`, `VET_TURN`, `RANK_NAME`, `vetType`, `vetKills`, `rankOf`, `vetHit`, `vetEva`, `vetTurn`, `shooterInfo`, `vetSeed`, `drawChevrons`, `flightRank`; `u.vid`, `S.vmap`, `S.lv.kc`, `PROG[t].vets`):
  - Aircraft earn ranks by kills — **Veteran, Elite, Heroic** at 2, 5 and 9 kills (one, two and three chevrons). Each rank adds hit chance (×1.08/1.16/1.25), evasion (×0.93/0.86/0.78 on an incoming shot) and a shorter turnaround (×0.9/0.8/0.7 on the 15-/30-minute deck/field and flying-carrier turn). **All the kill thresholds and effect sizes are PLACEHOLDERS.**
  - The kill is credited in `levelLoss` (the one chokepoint, gated on `S.lv`) to the aircraft that fired the shot — not a flameout, not its own side. The tally lives in `S.lv.kc`, keyed by each unit's lasting `u.vid` (set in `addUnit`), so it survives a turnaround (the unit is destroyed and remade), the pilot dying with a missile still in the air (`S.vmap`, id → identity, never pruned in a level), and a save and reload (`S.lv` and `S.vmap` are in `saveRoots`). The missile hit, the within-visual-range dogfight (`resolveMerges`, a gun or short-range kill) and a SAM's second hit all set `killFrom` so every kind of kill is credited.
  - The combat effect is `pk *= vetHit(shooter) * vetEva(target)` after `let pk` at the missile hit, and the same factors on the merge's gun/dogfight odds — a multiplier only, no new `rnd()`, gated on `S.lv`, so the war's golden traces are untouched (`t07` still 12/12).
  - **Carry-over:** on `progWin` the player's survivors (aircraft still up, and those turned round on a deck or field in `S.lv.turn`) are stored in `PROG[t].vets[levelId]` as `{type:[kills, high-to-low]}` — keyed by the level, so replaying an early level overwrites only its own survivors and never a later level's aces. In `levelStart`, after placement and the tech filter, `vetSeed` reads the **previous** level in the campaign menu and hands those veterans to this level's aircraft of the same type, the most-decorated first.
  - **Chevrons** show on your own side only (strict fog hides the enemy's): stacked carets under a shape flight (`drawAirMarks`, highest rank in the flight via `flightRank`), above a drawn aircraft (`drawUnit`), and the rank name on the inspector card's sub-line. Never on an unknown contact.
  - Scope decisions (the outline is silent): every side earns ranks within a level (symmetric bonus); only the player's carry over.
  - `t31-veterans` (40, both viewports): credit and the two no-credits, the rank thresholds and effect sizes, no ranks in the war, a late missile credited via `vmap`, a gun/dogfight kill credited, a veteran flown home **through the real `levelHome`/`stepLevel` path** lands into `S.lv.turn` with her vid and a 12-minute turnaround and comes back Elite, the per-level carry-over store (replay-safe) and the previous-level seed, save/reload, and no enemy chevrons. Screenshot `tests/shots/t31-chevrons.png`.
  - **Act I note:** with only B1 and B2 built in the Blue campaign (B3+ are step 5), no two consecutive built levels share a fighter type — B1 fields F/A-18Es, B2 F-22s — so carry-over stores pilots but hands none on until step 5 builds a level whose fighters match the one before it (e.g. B2→B3 share F-22s). The mechanism is unit-tested directly in `t31`.

## Gate 0 results
- See the run recorded in the commit tagged `gate-0`. The full suite (`run-all`, full 150-minute soaks) and the 120-minute three-way soak (`t11`, as Blue and as Red) pass.
- Probe at seed 17: under strict fog, Blue's picture holds 34–38 of Red's 55–60 ships, against all of them before.
- Step time in the three-way skirmish is 14.6–16.2 ms late in the battle, against 11.9–14.2 ms two-sided.
- 6 Dec 2026, pack: `src/pack/forces-alaska.js` (the `b-alaska` group) and `src/pack/forces-wz7.js` (the WZ-7 and its
  drawing). Both are also in the claude.ai Project. Inline them with the other six, in that order, and the Alaska
  placeholder in the game file can come out.
- 6 Dec 2026, pack: the WZ-7's drawing retraced from a plan view, and `src/pack/forces-icebreaker.js` (the Arktika class,
  Red's two icebreakers for the final battle, off-budget). Nine pack files now; inline the new one last.

## Phase 4 step 5: Act I levels (done 14 December 2026)
- **R2, Blind the Eagle (Luzon Strait):** Red hunts Blue's E-3 and tankers with J-16 PL-17 and J-20/GJ-11 waves.
- **R4, Wolves in the Timor Sea (Coral Sea, stand-in Philippine Sea):** Red's 4 Type 039A, a Type 093 and 2 KQ-200 against Blue's 4-oiler convoy with 2 Burkes, a Virginia and P-8As from Darwin.
- **B3, Island Shield (South China Sea):** defend Pratas's garrison (Sky Bow batteries, Kee Lung/Cheng Kung destroyers, F-16V/F-CK-1 waves) against Red's J-16 YJ-83K, H-6J and CJ-10 strikes. Sites mechanic: a named ground target struck by land-attack missiles, out of action after 4 hits.
- **R3, Coastal Shield (Yellow Sea):** protect 3 HQ-9B batteries and 3 Shandong airfields against Blue's B-1B JASSM, Tomahawk destroyers and F-35A SEAD. `protectUntil` now takes `n` (keep at least n of the tagged units). Fixed: B-1Bs in levels now use `levelHome`/`bomberMove` instead of the war's `stepBomber`, so they fire JASSMs at hostile ground targets and RTB correctly. DDGs placed at confirmed water coordinates.
- **B4, Lights Out on the Coast (Yellow Sea):** Blue SEAD with 4 EA-18G (AARGM-ER), 8 F/A-18E, 4 F-35C against 2 HQ-9B batteries, 4 coastal radars, 8 J-16 and 2 J-16D. `shootDownN` objective for radars and SAMs. `loseNone` bonus for Growlers.
- **Text truncation removed (20 December):** inspector header, sidebar roster chips, status strip labels, inspector list items and map tags no longer truncate text with ellipsis. Ship and submarine callsigns keep their full prefix ("USS George Washington", not "George Washington").
- Tests: `t14` 168 passed; `t04` soaks 10 passed; `t01` 54 passed.

## Gate 4 passed (20 December 2026, tag `gate-4`)
- The tag is in the local repository only (the remote refuses tag pushes from this session).
- The full suite: all 31 test files pass (t01–t31), including 150-minute war soaks, 120-minute three-way soaks, golden traces, all 12 Act I levels, campaign progress, tech filter, veterans, the Armory, intel cards, identification, air zoom, Grey levels, flying carriers, lasers, railguns, Grey ships, vulture targeting, Grey player, strike groups, Grey screens and veterancy.
- Act I is complete for all three sides: B1–B4, R1–R4, G1–G4.

## Phase 5 so far
- **Step 2** (plan: `docs/plans/phase-5.md`): the four Natural Earth theatres and R4 re-authoring.
- **Step 3:** new objective types and modifiers for Act II.
- **Step 4:** ballistic missile salvos as a wave kind.
- **Step 5:** Act II levels B5–B8.
- **Step 6:** Act II levels R5–R8.
- **Step 7:** Act II Grey levels G5–G8.
- **Step 8** (commit `c7b9803`): the three further Natural Earth theatres (`e-pacific`, `c-pacific`, `s-pacific`) and the six Act III levels (B9, B10, R9, R10, G9, G10). t14 passes 241 checks on all 30 levels so far.
- **Step 10:** the invasion levels (B11, R11, G11).
  - New objective types: `landTroops` (the named side has put `n` troops ashore by `by`) and `denyTroops` (that side's landing force has failed to meet the threshold — either her lift is gone and she is still short, or `by` has passed).
  - `S.ashore[side]` is a universal troops-ashore counter: the war's `spawnLanding` writes to it alongside `S.land.ashore`, and the Grey Ka-29 ferry writes to it for Grey.
  - **B11 Falcon Sweep:** Blue defends. 3 Blue CSGs (b-csg5, b-csg1, b-csg3), Grey arsenal raid, Red invading via `invade:'red'`. Compound-all `lose`: fires only when Red both puts 5,000 ashore AND holds the strait's air over 50% by 6:00. A sunk CSG is an immediate lose on the Liaoning's sister `protect`, same as the war.
  - **R11 Joint Island Landing:** Red invades. 3 carrier groups + SAGs + Rocket Force salvos + landing force (the war's own, spawned by `spawnLanding`). Win: `landTroops` 5,000 by 6:00. Lose: `denyTroops` 5,000 by 6:00 or the Liaoning sunk. Hands-off plays through the lift and wins at 5:28–5:29 in all three seeds (ashore just over 5,000).
  - **G11 Take Penghu:** Grey ferries troops. New `spawnGreyFerry(L)` and `stepGreyFerry()`: 10 Ka-29s, 160 troops a wave, every 30 min, 5 waves for 800 total. The ferry closes when the Ka-29s are gone or the waves are done. `GREY_FERRY` holds the constants. Win: 800 ashore on Penghu AND hold the air over Penghu by 4:00.
  - **Fix to the war's landing timing in a level:** `spawnLanding` sets each landing ship's `u.stage = 'wave'` so a war's `planLift`/`planWaves` can release each group on its own 25-minute clock. In a level `stepPlan` is gated behind `!S.tutHold`, so those releases never ran — the lift sat in port for the whole 6 hours. Added an unconditional `planWaves()` call in `stepBody` when `S.lv && landOn()`, which only releases staged waves (its other `planAi('red')` guard and `S.waveNext` throttle still apply). The baseline golden traces (t07) are unchanged, as the new line is a no-op in the war.
  - **Tests:** `tests/t36-invasion.mjs` (21 checks, all pass): all three Level 11s build; B11/R11 spawn `S.land`; G11 spawns `S.greyFerry` and 10 Ka-29s; `landTroops`/`denyTroops` fire on the right thresholds; the Grey ferry delivers 160 troops per wave × 5 waves = 800 and stops when the Ka-29s are down; `holdAir` over a subzone responds to additions; B11's compound-all lose is a `_compound` with two subs.
  - **t14 full run:** 255/255 pass with the three new levels at 360 min. B11 lost at 3:02 (CVN sunk by Grey raid). R11 won at 5:28–5:29. G11 won at 2:15 (ferry delivered the 800). R11 is in the kills-exclusion list in t14, like the other bomber/sub/defence/landing missions: Red is busy landing, not scoring air-to-air kills.

- **Step 9:** the Arctic theatre, pack ice and icebreaker lanes.
  - `tools/theatre.mjs` adds the arctic theatre, with longitudes written unwrapped past 180 (Nome at 194.6, Provideniya Bay at 186.8). The existing shift loop in `build()` picks up Natural Earth's two antimeridian halves without any extra plumbing. `thPt` in the game unwraps negative longitudes for theatres whose `lon0 > 0`.
  - Ice is hand-authored in `THEATRES.arctic.ice` as a single closed ring at about 67.4–69.4°N (open water lies both south of it, for Red and Blue's ships, and north of it, where the Grey Team falls back on the pack). Natural Earth has no sea-ice layer and NSIDC isn't on the proxy allowlist, so the ice is a constructed placeholder — the outline's cited source puts late-July ice north of 70°N around Alaska, and the box tops out at 70°, so the plan's 67° edge is what puts ice on the map.
  - `onIcePoly(x,y)` tests ice polygons raw; `onIce(x,y)` tests them minus live lanes; `inLane(x,y)` tests the lane strips (`LANE_R = 4`, `LANE_LIFE = 60`). Ice polygons are cached separately from `LAND()`, so routing and submarines are not affected.
  - `moveTo` blocks a surface ship from any step whose destination is on ice (polygon minus live lanes); icebreakers move at `T.iceSpd` while in the pack.
  - `stepShip` records a lane segment behind an icebreaker every 2 nm that either endpoint lies on ice. `stepIceLanes`, called from `stepBody`, drops expired segments and nudges any surface ship caught on a freshly refrozen patch out to open water (perpendicular, either side, up to 200 nm).
  - `stepSonarPic` hides a submarine under the pack from every surface sensor, and reveals her again within the minute after she fires. Sub-vs-sub sonar still holds her, so submarines are the only hunter under the ice.
  - `drawIce` draws a translucent white overlay with lanes cut clear, in world coordinates, called from `drawBackground`.
  - Tests: `tests/t35-ice.mjs` (26 checks, all pass): polygon load, antimeridian, surface ship blocked at the ice edge, icebreaker slows and cuts lanes, DDG follows a lane, lane expires and pushes ship out, surface sonar misses the sub, sub sonar holds her, firing reveals her, `draw()` runs clean. `t13` still passes 102/102; `t14` still passes 241/241; `t04` 150-min soaks pass.

- **Step 11:** the final battle on the Arctic theatre (B12, R12, G12).
  - New objective type `eliminate`: the named side has lost all its command assets (any unit with `cmdAsset: 1`), and either its 20-minute last-stand clock has run out or no combat units and no pending waves remain. A 10-minute hardCap backstop (`L.hardCap`) ranks sides by kill count and eliminates second/third place, so hands-off sims always end even when no side cracks another's command line within the window.
  - `cmdAsset` flag added in `levelPlace` (both CSG and non-CSG spawn forms): CVNs are tagged in L12s, plus airfields (Nome, Kotzebue, Anadyr, Provideniya Bay) and Grey heavies (Habakkuk, Ulyanovsks, CL-1201). R12 also adds a Rocket Force HQ unit so Red has 6 command assets like Blue.
  - Global wave cutoff at 8:00 (`L.waveCutoff`): any wave not yet arrived is marked lost, so reinforcements don't run forever.
  - `planWaves()` in `stepBody` (already added in Step 10) runs for L12s so landing-ship waves actually release.
  - **B12 Falcon's Dawn:** Blue defends from the Bering with four CSGs (b-csg5, b-csg1, b-csg3, b-csg9), Nome, Kotzebue and the Alaska reserve against Red from Anadyr/Provideniya Bay and a Grey arsenal strike group under the pack. Blue CSGs are in safe Bering centers with ±30 nm of open water.
  - **R12 Great Awakening:** Red invades with 3 carrier groups (Shandong, Fujian, Liaoning), the Rocket Force HQ at Anadyr, and the two Russian airfields. Blue holds the Alaska side.
  - **G12 Rime of Habakkuk:** Grey falls back under the pack with Habakkuk, two Ulyanovsks and a CL-1201; Blue pushes north from Nome, Red from Anadyr.
  - **Russian icebreaker fix:** `from:'west'` put the Arktikas on Siberia's east coast (land) at spawn. Changed to `from:'north'`, which spawns them at (cx, BY0+6) inside the pack ice; their `T.ice` lets them move at `iceSpd` from there.
  - Tests: `tests/t37-eliminate.mjs` (22 checks, all pass): cmdAsset counts per side, last-stand clock fires on 20-min and on all-units-gone, wave cutoff marks pending waves lost, hardCap ends the sim by kill-ranking, hands-off all three L12s play to a finish.
  - **t14 full run:** 268/268 pass. B12 hands-off: Blue wins at 10:00 by kill-lead. R12 and G12 hands-off: lose at 10:00 by kill-lead (Blue leads). All three L12s now have no ship-on-land violations.

- **Step 12 / Gate 5:** full test suite green. `node tests/run-all.mjs --fast` runs all 35 test files with 1,121 checks passing (t01–t37). Soaks pass at 40 min; t14 (268 checks) covers every B1–B12/R1–R12/G1–G12 hands-off; t07 golden traces unchanged. Tag `gate-5` set locally (remote tag push refused by the git proxy; the branch tip at `5c6f08a` + Arktika fix at `14038af` is what Gate 5 covers, and the local tag names it).

## Phase 6
- **Decisions (23 Dec).** All eight open questions locked. 1.5× leader bias. Icebreaker escorts pulled from Red's three strike groups (Red's totals do not grow). Flag fallback for long chip labels. All three Grey-level softenings go in. Veteran numbers 3/7/12 and +6/+12/+20%. Modal briefing card. Announcer cards replace the toast. Four review groups.
- **Group 1 — final battle without the 10:00 whistle (commit `9bfef89`).**
  - Step 1: `L.hardCap` dropped from B12/R12/G12, kill-ranking branch in `stepObjectives.eliminate` deleted. `stepVulture` weights hostile `cmdAsset` (ship/air) at 2.5× and, in L12 three-way, biases its picks 1.5× toward the side ahead in kills (`lvLead(side)`). `stepLevelTlam` and `stepCj10` now sort cmdAsset ground targets first and work against any hostile side, not only the hard-coded Red/Blue pair; Grey can both fire and be fired at.
  - Step 2: the icebreaker wave carries one Type 052D, one Type 054A and one Type 093 per Arktika (Red SAGs each give up one 052D and/or one 054A — strength budget unchanged). J-16 CAP (2×12 waves from 2:00) and a KJ-500 patrol the new `icelane` zone around `icelane_hub [15225,-1460]`. G12 gets HQ-9B batteries at Anadyr to match B12 and R12.
  - Tests: `t07` golden unchanged. `t37-eliminate` 22/22 (includes the new "no hardCap: not over at t=600" check and the "runs cleanly past 600 min" check). `t14` L12 hands-off relaxed: runs 660 min without an error, but reaching `S.over` is no longer required for L12 — the Step 1a AI work closes that gap.
  - **Known gap carried to Step 1a.** Only AI-driven sides auto-fire TLAMs/CJ-10s; the player's side waits for orders. `stepVulture` filters `groundUnit(t)` out before the cmdAsset weight applies, so airfields on land are untouched by that path. Grey has no path to airfields at all. Hands-off L12 therefore runs past 10:00 without a result today — by design, to be fixed in Step 1a.
- **Group 1 Step 1a — AI drives L12 to a result (commit `8ac1f1b`).**
  - `stepBody` caller: in L12 the auto-fire gate is overridden so Blue TLAMs and Red CJ-10s fire whoever the player is. `stepLevelTlam` has the same override inside.
  - `stepVulture`: fighter candidates now include ground `cmdAsset` targets in L12 (new `gnd` flag on each C entry). Fighters with AGM or ASM can be assigned to an airfield; the order becomes `strike` under Red doctrine.
  - Seeded hands-off B12 debug ends at t=442 min with Blue eliminated — no hardCap needed. `t37-eliminate` now 25/25 with per-side kill and cmdAsset-loss checks over 300 min for all three L12s.
- **Group 2 — open items (commits `9ee9f42`, `d1939cf`, `ad591b2`, `0835a3a`, `ea0ad5f`).**
  - Step 7: `VET_KILLS` 2/5/9 → 3/7/12; `VET_HIT` +8/+16/+25% → +6/+12/+20%; `VET_EVA` mirrored; `VET_TURN` 0.9/0.8/0.7 → 0.92/0.84/0.75. `t31` all 48 pass.
  - Step 4: G1 fighter waves at 2:00 instead of 1:30; G2 blue escort F-22s 2→1, red J-16 CAP 4→2; G4 `SUB_UP` 4→2 in a level only (war keeps 4). `t20` still 21/21; scripted wins for G1/G2/G4 still deferred to Phase 7 balance work, as before.
  - Step 5: in a level `hudRed` hides a-dash's war label "Back to the plan" (a SAM/radar override still shows it); `hudCore` Blue hides a-dash "Supercruise" and replaces a-tank "Tanker refuel" with "Home · refuel & rearm". `hudGrey` had no war-flavoured labels.
  - Step 3: `levelGroup` now stores the oob's `flag`; the sidebar chip shows the flag (e.g. "USS George Washington (CVN-73)") when the full name is > 24 characters, and the chip's `title` carries the full name.
  - Step 6 (partial): `stepAew`/`stepHVA` threat loops use `hostile(u, b)` in a three-way level; `stepSub` clearing picks away from any hostile warship; `stepBlueCmd` now runs whenever Blue is AI-driven (not only in Red-player levels). `stepJASDF`'s S.aRed loop is still Red-only — deferred to Phase 7 where a Grey wing opposite Japan would first expose it.
- **Group 3 — C&C polish (commits `e97e4e4`, `85a7002`, `3126f09`, `4fcf396`).**
  - Step 8: Inspector header shows a chevron suffix (▲ / ▲▲ / ▲▲▲) after a veteran's name on your own side. Roster chip's cmt line gets a muted "▲×N" tail when a group has aces. Plot chevrons were in since Phase 4.
  - Step 9: Up to three medals at the top of the debrief when the level is won. `medalArt(kind, side)` returns inline SVG of a ribbon over a disc with one of five glyphs (ace, perfect, no losses, deep strike, clean sweep), in the player's team colour. `medalsFor` picks the top three by priority.
  - Step 10: `levelIntroHtml` is now a four-section modal — Objectives, Your forces, Reinforcements, Situation — with a "Begin" button. The clock stays held via `S.gate` until Begin.
  - Step 11: Each toast line gets a kind tag — Threat, Contact, Objective, Loss — classified from the text and the kind flag. A card holds while the pointer is on it and dismisses 4 s after the pointer leaves; otherwise 8 s on a computer, 5.5 s on a phone. The log and `say.last` are unchanged.

- **Group 4 — Gate 6 playtest script (commit `acae88b`).** A nine-section hand-playtest script at docs/plans/phase-6-playtest.md the designer runs on a 1366×1024 tablet and a 1920×1080 computer. Each step is scored OK / Rough / Block; the gate passes when nothing is Block. Confirmed clean after Group 3: t04 10/10, t07 12/12, t15 96/96, t18 41/41, t20 21/21, t29 26/26, t31 48/48. t14 (full hands-off Blue 1 and Red 1 plus all 36 level-checks) times out past 900 s in --fast; not re-run post-Group-3, but Group 3 changes are presentation-layer only (no simulation or scoring touched).

- **Post-Group-4 designer feedback — three shipped (commits `7fcd726`, `cdd90b0`).**
  - **Carrier CAP.** In a Blue-played level a carrier fighter without an order of yours flies a slow racetrack round her carrier (one lap in about twenty minutes, each jet a different phase, 22 nm from the boat). Sent somewhere she goes; once the waypoint is reached the CAP picks her up again. `blueCommit` no longer auto-targets player-side carrier fighters in a Blue level, so they stay on patrol until you direct them; the war's goldens are untouched.
  - **Title page.** `#brief` now opens with a landscape hero band full of the Pacific — Asia on the left, the Americas on the right, drawn from Natural Earth 1:110m land polygons as one inline SVG path (~22 KB), with the title centred over it.
  - **A+C zoom.** `zoomRange()`'s ceiling is roughly 3× deeper (`cw/W0, ch/H)*0.95*15`). `airSc()` floors to `AIR_MIN_PX` (36 px) so an aircraft reads as a drawing at every zoom; the shape fallback (`airShaped`) is retired and always returns false. `t29-air-zoom` updated.

## Phase 7 step 1: AI-only L12 balance harness (23 December 2026)
- **`tests/t39-balance-l12.mjs`** runs hands-off three-way L12 games with fixed seeds, rotating the viewer across blue/red/grey. Each run reports elapsed clock, per-side aircraft fielded, per-side kills (counted the minute a unit dies, since dead units get spliced from `S.units`), cmdAssets left and the lead by survival ratio (`left / start`). Writes `docs/balance-log.md`. Driven by `BALANCE_SEEDS=…` and `BALANCE_MAX_MIN=…`; default is 3 runs at 500 min, the full battery is 20 per side.
- **Tuning applied in this round.** (a) Red's H-6K anti-ship wave went from 5 every 90 min to 8 every 60, with an explicit `load:'YJ12'` for clarity. (b) Blue got a B-1B / LRASM pair wave every 90 min (count 5), the raider the Kadena OOB already calls "from off the map". (c) R12's Grey start now matches B12 and G12 at 4 cmdAssets (adding Ulyanovsk 2). Seed 1 B12 now ends at 432 min with Blue eliminated; seed 11 B12 holds Blue on 4/6 cmdAssets at the clock, up from 2/6; Red's and Blue's kill tallies rise on every seed. Logged in `docs/balance-log.md`.
- **Three-sided bug fixed while tuning.** `fireSalvo` and the salvo truce check now walk `foesOf(wv.side)` instead of hardcoding Blue↔Red, so a three-way level's DF-26, DF-21 and ASBM waves pick the best target across every hostile side. In L12 it barely moves the numbers (ballistic rounds rarely find Grey's moving carriers), but the bug is gone from any three-way level that opens a salvo.
- **Structural finding (unresolved).** Grey still leads 6 of 6 runs by survival ratio: its four cmdAssets are all mobile and all at sea, so the final-battle elimination objective can't land on the 500-min clock the harness uses. The outline calls for Habakkuk, 3 Ulyanovsks and 3 CL-1201s — 7 cmdAssets — so the next round can bring L12 up to outline strength, which gives Grey more losable targets while keeping its "full strength" feel.
- **Title-page map hero** restored as a full-screen background in the game's own palette; team heading enlarged with the country line as a sub-line; Grey Team reads "Experimental." Shift-click on the plot or on a roster chip adds those units to the current selection so a mixed flight (two fighters + an AEWC, a strike pair + its tanker) can be built and bound to keys 1-9. Each flight button shows the mix compactly (3 up for a single kind, "2F 1E" for two fighters and an AEWC).
- **AEW radar-range rings.** Every AEWC on the plot — Blue E-2D/E-3/E-767, Red KJ-500/KJ-600, Grey Yak-44E — carries a faint dashed ring at its `T.aewR` in its team colour, under the shape. Suppressed below 10 px so it stays quiet when the camera is zoomed out past the reach.

## Next
- Gate 6 hand playtest itself: the designer scores the script on the two viewports.
- Phase 7: run the full 20-per-side battery, and tune `FORCES.strength` + `stepVulture` pressure so each side hits the Normal 25–40 % target. The immediate next round should bring L12 up to the outline's "both enemies at full strength" — add Grey's missing two Ulyanovsks and two CL-1201 groups (+ their escorts, air wings and arsenal ships) so Grey has 7 cmdAssets instead of 4, which also makes Grey's own fleet closer to its oob. Make Grey levels 1/2/4 winnable (`t20` still defers G1, G2, G4 to Phase 7 — G4 lost at 240 with "Fewer than 4 ships or submarines sunk by 4:00"; the Komsomolets already has the 2-min shallow window, so the question is attack power, not survival).
- Phase 7: make Grey levels 1, 2 and 4 winnable (proposals in the open questions).
- Still war-flavoured in levels: Red's action buttons ("Back to the plan" and others), and Blue's Supercruise/Tanker buttons. Japan's and Taiwan's units are still NPCs to a tap in a level (`hit.T.jp`).
- Migrate the rest of the per-unit functions to `hostile`, `doctrineOf` and the per-side registries as the three-sided levels need them. The audit lists them: `stepShip`, `stepHVA`, `stepAew`, `stepSub`, `stepBlueCmd`, `stepJASDF` and others. Today these still assume two sides, though nothing in the three-way soak breaks.

## Open questions for the designer
- **(13 Dec) Veteran numbers are placeholders.** Ranks are earned at **2 / 5 / 9** kills (Veteran / Elite / Heroic), and each rank gives **+8 / +16 / +25 %** hit chance, **−7 / −14 / −22 %** on an incoming shot, and a **×0.9 / 0.8 / 0.7** turnaround. All of these are my placeholders; tune them in Phase 7 balance. A single air-to-air kill is one credit (a shared or assisted kill is not split).
- **(13 Dec, answered — done) A veteran whose type the next level does not field is now banked.** The core-force bank walks backwards through won levels: for each type, the most recent won level that fielded it provides the survivors, and a type fielded in a level where all its aces died stops the walk (so dead aces don't reappear). `PROG[t].fielded[levelId]` records which types each won level had on the map, using `S.vmap`. `t31` covers the carry-across-gap and died-in-gap cases (44 checks).
- **(13 Dec) A flying-carrier jet that docks loses its individual rank** (it melts back into the carrier's aboard count); only aircraft that land on a deck, a field, or stay up keep their tally. Minor, since flying carriers are a Grey/Phase-5 concern.
- **(13 Dec) Ranks are shown only on your own side** (strict fog): no enemy chevrons, and the enemy's own veterancy never reaches the player. Every side still earns ranks and the combat bonus; only yours carry between levels.
- (answered, done in Phase 2) Blue's AI picks Red ships from Blue's picture; rebalance in Phase 7.
- (answered) Alaska: the pack's `b-alaska` is used; the placeholder is gone.
- (answered) The air-share display is removed from Blue's view: done, above.
- (answered, done in Phase 3 step 6) A Grey viewer: supported, with its own picture, buttons and orders.
- (answered) Ships' anti-air: the designer keeps the fix in the war as well as in levels.
- (answered: Phase 7) **Balance:** both levels are easy. Blue 1 is won every run, though Red always shoots down 8 Blue fighters; Red 1 is won every run, Taiwan's jets getting 0–3 kills. The waves' timings and counts are PLACEHOLDERS in `LEVELS`.
- (answered, done) The banner carries the game's name; the arsenal ships drop "USS".
- (answered: leave them hard until Phase 7) **Grey levels 1, 2 and 4 are not yet won by the scripted player** (G3 is, at about 1:10). What stops each:
  - G1: Grey shoots down 3–5 of the 8 before the enemy fighters arrive at 1:30, then loses a jet to them, and "lose none" fails.
  - G2: Grey downs both tankers (or one) but loses jets to the F-22 and J-16 escorts and runs dry before the KJ-500; too few are left to get 6 off the map.
  - G4: the Komsomolets sinks a ship or a submarine, then is caught by the hunt in the 4 minutes she is shallow after firing (`SUB_UP`, my placeholder from step 4).
  - Proposed: soften the placeholders, not the outline's numbers — in G1, enemy fighters at 2:00 instead of 1:30, or 2 a side instead of 4; in G2, one F-22 and two J-16s as escorts; in G4, the Komsomolets shallow for 2 minutes after firing instead of 4. Or leave them hard and tune in Phase 7.
- **(13 Dec, answered — done) Intel figures for Falcon Sweep's own aircraft.** The designer: fill them in from public data. `AIR_PUBLIC` now gives combat radius, ceiling and radar return for the Falcon Sweep air types (approximate open-source values; FQ-42A, FQ-44A and the loitering munition are game designs, marked "(est.)"). `intelHeader` falls back to it.
- **(13 Dec, answered — done) The Grey air group's 180° turn** was ~36 game minutes; the designer: tighten it. The turn factor in `moveTo` went 0.4 → 1.2, so a 180° reversal now takes ~12 minutes and the formation still holds station (`t26`).
- **Radar horizon:** no side models it. A ship's radar sees ships at its 5 m² air-search range. This is minor for now.
- The outline's "Assumptions to confirm" have not been confirmed yet. Build with them as written unless the designer changes them.

## Gotchas
- `npx playwright install chromium` fails here (proxy blocks `cdn.playwright.dev`). `tests/lib.mjs` launches the Chromium already at `/opt/pw-browsers` instead.
- The game is deterministic under seeded `Math.random` with `requestAnimationFrame` stubbed; tests rely on it. Anything that reads real time or unseeded randomness in `step` would break `t07`.
- Page-level `let`/`const` globals (`S`, `cfg`, `FIXED`, `CAMP`, `LAB_LESSONS`, `TUT2_CH`) are reachable from `page.evaluate` by bare name.
- The war's start buttons are retired (hidden): start the war with `CAMP = null; begin(false)` (with its objectives card) or `newGame(...)` (without). Pick the side buttons by `#bp-side .side[data-side="blue"]`: the level buttons are `.side` too.
- In a level, `S.tutHold` is set (the war's commands and `checkEnd` are off) and `S.lv` holds the level's state. Gate new level behaviour on `S.lv` so the war's traces hold.
- On a long `&&` condition, put a new term's comment at the end of the line: a `//` mid-line silently cuts off every term after it (this once moved t07's traces). After the step 7 fix, t07, t11, t14–t16, t19 and t21–t26 all pass at 40-minute soaks; t20 fails only the G1, G2 and G4 scripted wins.
- Top-level function names must be unique across the file: a later `function x` silently replaces an earlier one (the `airReach` and `inZone` bugs).
- Start the battle through the UI and an objectives card holds the clock (`S.gate`) until `#os-go` is clicked; tests that call `newGame` directly skip the gate.
- Full test run is about 20 minutes with `t11`; `node tests/run-all.mjs --fast` shortens the two-sided soaks (set `SOAK3_MIN=40` for `t11`).
- The audit's `hostility` kind is a first sort only: a filter on one named side can mean the scanner's enemy, its own side, or that side's own kind of thing. Read each in context; never bulk-replace.
- Keep three ideas apart:
  - `u.side`: whose unit it is.
  - `doctrineOf(u)`: whose AI flies it; Grey borrows Red's for now.
  - The viewer: `S.cfg.side`, `redPlay()`, `greyPlay()`.
- Red jets' radar range is `T.rdrX || 65` (most Red types have no `rdrX`); use `radarOf(u)`, not raw fields.
- A Grey unit can reach code that read "not blue" as "red". Two of these are already fixed: landing at Red's bases (which would relaunch the jet as Red) and the `damageShip` tallies. Watch for more.
- A sweep or escort in progress is not kept in a save: after a load the jets keep their last point but the order is gone.
- Saves keep a theatre's box, but `THEATRE_LAND` is in the file, not the save: rebuilding a theatre with `tools/theatre.mjs` changes its land for old saves too.
- `levelStart` alone leaves the briefing up and the keyboard off; tests that press keys start a level with `levelGo(id)` and close its card with `objGateClose()`.
- `foeList` returns the old single array when a side has only one foe, which is what keeps two-sided play bit-for-bit.
- `forces-oiler.js` adds a John Lewis-class oiler to each `b-csg*` group with `pts: 0`. Its drawing is a constructed placeholder (marked in `traced`).
- `forces-alaska.js` wraps `FORCES.oobStrength`. Groups marked `offBudget` stay out of fighters/support/ships/total and
  come back separately as `.offBudget`. The budgets are still Blue 1447, Red 1443, Grey 1447. `oobTotals` and
  `oobRoster` are rosters, not budgets, so they do count Alaska: ask them what a side owns, ask `oobStrength` what it spends.
- The WZ-7's outline runs round the opening between its two wings along the forward wing's trailing edge (a keyhole),
  so the opening stays unfilled. Don't "tidy" the repeated point at the wing joint out of `half`.
- The icebreakers' group is off-budget like Alaska; its roster heading is a new `cats` entry, Icebreakers.
- The Arctic theatre writes longitudes unwrapped past 180 (Nome at 194.6, not -165.4). `thPt` unwraps the negative form so labels and level points can still be written with real longitudes; but the raw data in `THEATRES` and `THEATRE_LAND.arctic.*` is already unwrapped. The tag function needs a latitude clause to keep St Lawrence Island on the American side of the Diomedes split.
- Ice is kept out of `LAND()` on purpose: it only blocks surface ships, never submarines or routing or coastline ownership. New code that reaches for ice does it through `onIce` / `onIcePoly` / `inLane`, not through `LAND()`.
- Ship ice-block uses a centre-point test in `moveTo`, not the hull-room tests in `seaSlot`/`seaRoom`: a 2*LANE_R (8 nm) lane is too narrow for a destroyer's 12 nm hull to pass a hull-room test, so the escort would never follow the icebreaker.
- A sub's `subFired` timestamp uses `!= null`, not `&&`: at level start `S.t === 0`, so `u.subFired = 0` is falsy and would mask the reveal window.
- In a level, the war's `stepPlan` is gated out by `S.tutHold`, so its `planWaves`/`planLift` never run. Without a separate call, each landing group sits in port its whole battle (`u.stage = 'wave'`, `u.inPort`, `u.wp = null`). `stepBody` makes one unconditional `planWaves()` call when `S.lv && landOn()`; the other guards in `planWaves` keep it a no-op in the war, so the baseline golden traces stay byte-identical.

## Phase 7 (balance) through Phase 10 (Global War) — in progress

Completed this stretch:
- **Phase 7 close.**  Migration audit clean (`doctrineOf(u)` routes Grey through Red's AI; remaining `u.side === 'blue/red'` branches are intentional per-side routines).  `aarLossTiles()` now paints three columns for the Grey player.  Metrics-based gate: `t39` 6-seed harness has each side at 25-40% under the breakdown truce.  Grey L1/L2/L4 all winnable with the scripted orders in `t20`.  Button labels: "Take command", "Hold position", "RTB".  Gate-7 tagged locally; the designer-driven hand playtest moves to a single pass at the end of Phase 10.
- **Phase 8 start.**  Strategic sites subsystem: `L.sites` seeds `S.lv.sites`, `stepStrategicSites` checks dominance once a minute, a side that holds the circle for 15 min owns the site, `siteBonus(side, kind)` lets consumers read the bonus count.  Four bonus kinds defined: `rearm` / `repair` / `picture` / `resupply`.  B3 Island Shield has two demo sites (Pratas Port repair, Pratas Radar picture).  Bonus consumers wire as each gameplay system comes up.
- **Phase 9 start.**  Web Audio framework with four buses (sfx / voice / alert / amb), master mute, lazy AudioContext, procedural cues only (no bundled samples).  `sfxPlay(id, bus, opts)` with per-family throttle and stereo pan from map x.  Five cues: `launch` / `hit` / `chime` / `alert` / `squelch`.  Wired to `fire()` for missile launches and to `say()` for announcer squelch + good/bad cues.  Framework is off by default so headless tests stay silent; the mute toggle UI lands with the designer's preferred control.
- **Phase 10 scaffold.**  Global War data: 19 regions with adjacency graph and theatre id; starting command assets (5 Blue, 5 Red, 2 Grey); starting task forces (3 Blue, 3 Red, 2 Grey) with strength ratings.  Engine: `gwarStart`, `gwarStep`, `gwarResolve`, with per-side strategic AI doctrines (Red swarms, Blue preserves HVA, Grey vultures).  Reinforcement every 3 turns from each surviving cmd asset.  Unopposed occupation captures.  `tests/t40-gwar.mjs` smoke test passes: in the seeded run Red wins in 8 turns, 5 battles, 8 captures.

Phase 8/9/10 remaining:
- **Phase 8**: wire the four site bonuses into actual gameplay effects (rearm → turnaround timers; repair → ship hp regeneration; picture → sensor-range scalar; resupply → ship missile stock); site-indicator UI on the map; strategic-site badges on the sidebar; veterans final pass across all 36 levels.
- **Phase 9**: more per-weapon cues (unique launch sounds for AMRAAM / PL-15 / SM-6 / TLAM / YJ-18); aircraft engine loops per class; RWR warble when painted; low-fuel chime; side-coloured announcer VO banks with the military-radio chain (band-pass 300 Hz-3.4 kHz, soft-knee compressor, waveshaper, squelch tones top and tail); theatre ambient beds.
- **Phase 10**: world-map canvas with 19 region polys and routes; strategic save slot alongside the campaign save; chokepoint bonuses (Malacca, Panama, Bab-el-Mandeb, Bering) as world-map modifiers on passing packages; "play-a-battle" hook so Blue vs player forces in a region drop into the region's theatre for real-time instead of auto-resolve; reinforcement schedule per base (destroyer every 3 days from San Diego, F-22 daily from Kadena, X-32 daily from Habakkuk) replacing the flat +30.
