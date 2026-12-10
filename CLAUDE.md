# Divide & Conquer: Indo-Pacific: instructions for Claude Code

You are building **Divide & Conquer: Indo-Pacific**, a three-sided, Command & Conquer–style campaign RTS, by turning
`reference/Operation_Falcon_Sweep.html` (a working single-file HTML5/JavaScript air, naval and missile war) into a new game.
The design is settled: **`docs/divide-and-conquer-outline.md` is the source of truth.** Build what it says. When something
in it looks unworkable, stop and ask the designer (the user), proposing a fix, rather than redesigning it yourself.

## The files

| Path | What it is | Rules |
| --- | --- | --- |
| `reference/Operation_Falcon_Sweep.html` | The original game: about 1.76 MB and 23,700 lines | Read-only. Never edit it |
| `divide-and-conquer.html` | The new game. Phase 0 creates it as a copy of the reference | The only game file you edit. It stays one self-contained HTML file |
| `src/pack/*.js` | The unit pack: units, drawings, weapons, orders of battle and strength ratings, on the global `FORCES` | The designer's data. Inline it; don't hand-edit it (see "The unit pack") |
| `src/drawings/falcon-sweep-island-drawings.js` | Drawings of Taiwan's radars and point defences (Leshan, the Sky Bow radar, land-based Phalanx and Sea Oryx), written against the game's own drawing helpers | Paste into the game script when Taiwan's ground units are built |
| `docs/divide-and-conquer-outline.md` | The whole design: sides, forces, 36 levels, objectives, rules, code changes, build plan | Source of truth |
| `docs/demos/` | Approved prototypes: aircraft shapes and missiles at every zoom, intel cards, and the Grey air group's formation with its wings launching and recovering. Its README says where things are | Reference for how to build those outline rules; the outline still decides. Don't edit |
| `docs/falcon-sweep-handoff.md` | How the original game is built, its working rules and known weaknesses | Read §3, §6, §7 and §9 before Phase 0 |
| `docs/plans/phase-N.md` | Your plan for each phase | Write it before editing; the designer approves it |
| `docs/progress.md` | What is done, what is next, open questions, gotchas | Update it at the end of every session |
| `tools/`, `tests/` | Scripts and Playwright tests | Keep them in the repository: they are the test suite |

If any pack file or the island drawings file is missing, stop and ask the designer to add it from their claude.ai Project.

## Settled decisions (don't revisit them)

- **Three sides, each hostile to the other two.** Blue is the US with Taiwan and Japan, all commanded by the Blue player. Red is the PLA. The Grey Team is every never-built design in the pack: side id `'grey'`, drawn in violet `#B79BEA`, and none goes back to its country of origin. Team colours are in `FORCES.TEAMS`: Blue `#8FB9CE`, Red `#E8825C`, Grey `#B79BEA`.
- **One colour a side.** Every unit is drawn in its team's colour, whatever palette its own drawing was made in: pass `FORCES.TEAMS[side].color` as the `color` option to `F.draw()`, `F.drawGame()`, `F.drawCarrier()` and `F.drawMount()`, and use the same colour for the Falcon Sweep ships, ground units and weapons, whose art was drawn in navy, amber and tan. A unit's national or type colour is never used. The same rule holds in the Armory, on intel cards and in any document that shows the units.
- **36 levels.** 12 per campaign, Level 12 being the shared final battle. The Grey Team campaign opens after Blue or Red is won.
- **No region twice in a campaign.** Each level's region is in the outline's "Where each level is fought" table. Level 11 is always the Taiwan Strait; Level 12, the final battle, is in the Arctic at the Bering Strait, where Red flies from Russian airfields at Anadyr and Provideniya Bay (the outline's "The final battle"). Russia lends the bases but fields no units.
- **Russia is not a side.** Red may use any Russian base and what it holds (runways, ports, fuel, munitions, repairs) in any level, Total War or Global War. Russian forces never fight. A Russian base that Red uses counts as Red's for every rule, so Blue and the Grey Team can strike it.
- **No base building, harvesting or economy.** Forces come from the level: all at the start, in waves on a clock, or both. A package choice appears only at the few waves the outline names.
- **No support powers, no superweapons, no hero units.** Rocket Force, B-1B and arsenal-ship strikes are ordinary units and orders.
- **Strict fog of war for every side.** Blue no longer sees Red's command decisions or aircraft counts.
- **Scripted truces** come from a hostility table: one in Blue's campaign, two in Red's, one in the Grey Team's, as the level tables say. All are over before the final battle.
- Veterans carry over between levels. Strategic sites give bonuses, never units. The player can pause and give orders.
- **Equal strength budgets** by default (`FORCES.strength`, `FORCES.oobStrength`), shifted by difficulty.
- **The Grey Team carries Red's and Blue's current missiles** (`FORCES.upgrade`). In its own campaign each upgrade unlocks with the unit; until then the design keeps its old missile (`FORCES.oldLoads`).
- **The game's name is Divide & Conquer: Indo-Pacific** in every title, menu and document.
- **Real place names** in all player-facing text: Taiwan, not "the island".
- **One battle and the Five-day war leave the menus** and return as free play once a campaign is won (`freePlayOpen`); the quick tour of the controls does not return. The guided tutorial and the training range stay and must keep working.
- Text announcer now; sound later.
- **Tablet and computer, not phone.** Landscape, 1024×768 and up; mouse and keyboard, and touch. Spend no effort on phone layouts.
- **Global War (the world map) is the last phase.** The final battle ships first as a single battle.

## Working rules

- **Never read the whole game file.** Find code with `rg -n "functionName"` and read line ranges. Line numbers drift; names don't.
- **Small, exact edits.** Change the least code that does the job. Don't reformat, reorder or rename existing code.
- **After every edit to the game, run `node tools/check.mjs`.** It syntax-checks every inline script and prints the HTML line of any error. Never leave the file failing it.
- Comments read as plain English describing what happens in the game, like the existing ones.
- **Plain JavaScript on a canvas.** No frameworks, libraries, modules or bundler in the game. The only build step is inlining the pack.
- **Plan, then build.** At the start of each phase, write `docs/plans/phase-N.md`: the steps, the files and functions touched, the tests, the risks. Wait for the designer's OK.
- **Git.**
  - Work on a branch per phase (`phase-N`).
  - Commit after each step that passes its tests.
  - Tag each passed gate `gate-N`.
- **End every session by updating `docs/progress.md`:** what's done, what's next, open questions, gotchas.
- **Ask when the outline doesn't settle something.** Don't invent units, stats or levels; mark any placeholder clearly.

## Testing

- **Setup.** Headless Playwright with Chromium (`npm install`, then `npx playwright install chromium`). Tests are Node scripts in `tests/`.
- **The pattern, from the handoff:**
  1. Seed `Math.random` and stub `requestAnimationFrame` with `page.addInitScript` before the page loads.
  2. Load the file over `file://` and call `newGame(...)`.
  3. Run `step(0.02)` 50 times per game minute.
  4. Inspect `S` and `battleResult()`.
- **First job of Phase 0, before changing anything:** rewrite the baseline suite against the unmodified copy and make it pass. The handoff's §6 lists what it covers:
  - the start screen;
  - the tutorial chapters;
  - all 63 training lessons;
  - the 78 mini-battle builds;
  - every weapon firing, as Blue and as Red;
  - 100–150-minute soaks as each side;
  - save, export, import and load.

  Run it at every gate; a gate isn't passed while it fails.
- **Each gate in the build plan gets its own test.** Report what you ran and what passed.
- **UI test viewports:** 1366×1024 (tablet) and 1920×1080 (computer).

## The unit pack (`src/pack/`)

Load order; each file layers onto the global `FORCES`:

1. `forces-units.js`: the original 13 "Forces That Never Were" units, their drawings, missiles and ship mounts, and Habakkuk's deck plan
2. `forces-flying-carriers.js`: the An-225, A380 and X-47B, and how the flying carriers draw their load
3. `forces-new-units.js`: the KJ-600, Type 093, Type 039A, P-8A, MH-60R, E-767, Japan's E-2D, EA-6B and K-278
4. `forces-grey-team.js`: the Grey Team, the upgraded missiles, the CL-1201 and Habakkuk as units, and the orders of battle (`FORCES.oob`)
5. `forces-balance.js`: the balanced orders of battle (it rebuilds `FORCES.oob`) and the strength ratings
6. `forces-railguns.js`: heavy railguns on Habakkuk (4) and the arsenal ships (2 each, in place of the 155 mm guns), and the railgun mount drawing
7. `forces-alaska.js`: the `b-alaska` group (Elmendorf, Eielson, the 168th Wing). It is marked `offBudget`, and the file wraps `FORCES.oobStrength` so off-budget groups stay out of the budget and are reported separately as `.offBudget`
8. `forces-wz7.js`: the WZ-7 Xianglong, Red's high-altitude reconnaissance drone, its drawing and the roster row it fills in
9. `forces-icebreaker.js`: the Arktika class (Project 22220), the two unarmed Russian icebreakers of the final battle, their drawing, and the off-budget `r-icebreakers` group (Arktika and Sibir). Its `game.iceSpd` is the speed while cutting a lane
10. `forces-oiler.js`: the John Lewis-class fleet oiler, Blue's supply ship, one in each carrier strike group with `pts: 0`, so the budgets don't change. Its drawing is a constructed placeholder until there is a plan view to trace

- **Inlining.** Put the ten files into `divide-and-conquer.html` between marker comments, one block per file, with a script you write (`tools/inline-pack.mjs`) that refills each block from its file. Never hand-edit inside the markers; re-run the script whenever a pack file changes.
- **Useful API:**
  - lookups: `FORCES.byId(id)`, `.units`, `.weapons`, `.art`;
  - drawing: `.draw()`, `.drawGame()`, `.drawCarrier()`, `.drawPlan()`;
  - teams and missiles: `.TEAMS`, `.upgrade`, `.oldLoads`;
  - orders of battle: `.oob` (groups with rows and per-carrier wings), `.oobTotals(side)`, `.oobRoster(side)`;
  - strength: `.oobStrength(side)`, `.strength`.
- **Game values.** Unit `game` values are starting estimates. Where Falcon Sweep's `WPN` table already has a missile the pack names (PL-15, AIM-120D, SM-6 and so on), use Falcon Sweep's entry, so all three sides share one set of numbers.
- **Stale comment.** The header comment in `forces-grey-team.js` still quotes the old totals; `forces-balance.js` is current.

## The original game: where things are

Search for these names (from the handoff, §3):

- **State and loop:** `S`, `cfg`, `FIXED`, `CAMP`, `frame`, `frameBody`, `step`, `stepBody`, `draw`, `hud`, `newGame`, `addUnit`
- **Tables:** `TYPE`, `WPN`, `SHIP_AD`, `SAM_KIT`, `RSQ`, `BSQ`, `VFA`, `WIN`, `RES`, `CAMPAIGN`, `LAB_TH`
- **AI:** `stepRsq`, `stepRsqReserve`, `stepRaidPlan`, `stepPackages`, `stepCommand`, `cmdPlan`, `cmdPlanHunt`, `stepPlan`, `planK`, `stepBlueCmd`, `bcAirTask`
- **Landing:** `S.land`, `stepLanding`, `planLift`, `onShore`
- **Sensors and fog:** `buildCaches`, `computeSeen`, `blueSees`, `plotted`, `redTrack`, `buildJamming`
- **Messages:** `say`, `sayMine`, `sayBlue`, `note`, `toast`
- **End and debrief:** `checkEnd`, `endGame`, `battleResult`, `objHtml`, `objTick`, `aarHtml`, `casualtyHtml`, `RV`, `pair`
- **Builders to reuse for the level loader:** `labBattleBuild`, `labCombinedBuild`, `LAB_TH`; relief sorties in `S.inbound`
- **UI:** `briefFor`, `simpleStart`, `tap`, `pickAt`, `csgOf`, `tapGroup`, `placeLabel`
- **Saves:** `SAVE`, `saveEnc`

The hard part is making the engine three-sided:

- about 350 places test for a named side (`'blue'` or `'red'`);
- 111 calls ask `redPlay()`;
- the sensor picture is built for Blue only.

In Phase 0, build a `hostile(a, b)` check and a sensor picture per side first, and let everything else build on them.

## Build plan notes

The phases and gates are in the outline's "Build plan" table.

- **Theatre stand-ins.** Thirteen of the campaigns' regions need new theatre maps, built in Phase 5. Until a level's theatre exists, run the level on the nearest existing theatre and mark it in `LEVELS`, for example `theatre:'luzon-strait', standIn:'scs'`; the final battle uses `theatre:'arctic', standIn:'ecs'`. New theatres take their coastlines from public-domain Natural Earth data, simplified, clipped to the theatre and embedded in the file.
- **The Arctic's pack ice** is new terrain (the outline's "The final battle" and the "Sea ice" row of its code table). Ships cannot enter it; a submarine under it is hidden from everything but other submarines. Two unarmed Russian icebreakers, counted as Red units, arrive at 3:00 and cut lanes through it that any side's ships can use and that refreeze an hour later (escort and air cover are in the outline). Build it with the Arctic theatre in Phase 5, lanes after the basic ice works, and test the ice rules on that theatre, not on the stand-in.
- **Levels as data.** Give each level one `LEVELS` entry, shaped like the example in the outline's "What has to change in the code", and draw its forces from `FORCES.oob` groups wherever possible.
- **On-map cap.** Each side can have at most about 150 aircraft (drones included) and 30 ships on the map. Waves wait in a queue until there is room.
- **Phase 7 balance.**
  - Run AI-only tests: 20 three-way final battles per setup, with fixed seeds. At Normal, each side should win 25–40% of them.
  - Log every balance change, with the runs behind it, in `docs/balance-log.md`.
- **Hand playtests.** Phases 6 and 7 end with a playtest the designer does by hand. Tell them exactly what to try.
