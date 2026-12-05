# Operation Falcon Sweep — Project Handoff

Handoff for continuing development in a new chat. It covers what the game is, how it is built, what works, what is known to be weak, and a plan for the next direction: a **Command & Conquer–style level progression**. The progression would have levels, technology that unlocks level by level, different objectives and army sizes, and units that are either all available at the start or arrive in reinforcement waves.

> **Attach the game file with this document.** The game is one file, `Operation_Falcon_Sweep.html` (about 1.76 MB, about 23,600 lines). Line numbers below are approximate and drift as the file changes. Search for function names instead.

---

## 1. What the game is

A single-file HTML5/JavaScript real-time strategy and simulation game. It models an air, naval and missile war over the Taiwan Strait, loosely based on the RAND study by Stillion & Perdue, *Air Combat Past, Present and Future* (2008). It is unclassified and uses a stylised geography: "the island", the mainland coast, Penghu, the Ryukyus and Kadena/Naha.

- **Two playable sides:**
  - **Blue Team.** The US carrier strike groups, US Air Force from Kadena or Guam/Andersen, tankers, the E-3 and B-1Bs. The island's own forces and Japan fight alongside as AI-controlled allies.
  - **Red Team.** PLA fighters, bombers, carriers, surface groups, Rocket Force, drones and the amphibious landing force.
- **The battle question.** Can Red land troops and hold the air over the island?
  - **Red wins** if it gets **≥ 5,000 troops ashore** *and* holds the **air over the island more than 50% of the time**: `WIN = {troops:5000, air:0.5}`.
  - **Holding the air** means Red fighters over the island outnumber Blue's by more than 2:1+1 (`S.leakMin` counts those minutes).
- **Time.** One battle is a "day":
  - Dawn to dusk at T+5:00, extended to **T+9:00 when a landing is planned**, plus an hour if the landing is still going on.
  - It ends early when the landing is decided, when one side has nothing left to put up, or after **30 minutes in which neither side loses anything**.
  - The player can end it from the Objectives card, with "End the battle now" (tap twice).
- **Platforms.** Desktop and phone, in portrait and landscape, with touch support. There is no build step: open the HTML file in a browser.

### Game modes (all in the same file)
| Mode | What it is |
|---|---|
| **One battle** | One day of the war, as Blue or Red, with briefing options: base (Kadena/Andersen), carriers, Japan in or out, plan, EW, readiness, invasion and so on. |
| **Five-day war (campaign)** | Five consecutive days; losses and missile stocks carry over between days (`CAMP`, `campOn()`). There is a night screen between days. |
| **Guided tutorial** | 9 chapters for Blue and 7 for Red (`TUT2_CH`, `tut2Build`). Every unit and weapon is introduced in turn. |
| **Training range** | Lessons on a real-map range with terrain, each followed by a **mini battle** (`LAB`, `labBuild`, `labBattleBuild`). Theatres vary: Japan near Japan, Blue at Kadena or Guam, Red in the South China Sea (`LABT`, `LAB_TH`). |
| **Combined arms** | Land+Air, Air+Sea and Sea+Land mini battles in which **the player picks the units** (`labCombinedBuild`). The island and Japanese forces are playable only here and in training. |
| **Save/load** | Three slots plus an autosave every 10 game minutes, with export/import as `.fsave` files (`SAVE`, `saveEnc`). |

---

## 2. Forces modelled

**Blue (US):**
- **Carrier groups:** Nimitz CVNs (up to 2), escorted by a Ticonderoga CG, Burke DDGs and an SSN.
- **Carrier air wings:** F/A-18E/F squadrons (VFA-xx), F-35C, EA-18G Growlers, Super Hornet buddy tankers and E-2D.
- **USAF squadrons:** F-22, F-35A and F-15EX, with relief sorties from Kadena or Andersen limited per day.
- **Support aircraft:** KC-135 tankers and an E-3.
- **Bombers:** B-1Bs with LRASM or JASSM-ER.
- **Drone wingmen:** FQ-42A and FQ-44A.
- **Weapons:** AMRAAM, AARGM, LRASM, JASSM-ER, TLAM, SM-6/SM-2/SM-3/ESSM/RAM, Phalanx, Mk 48, JSM and SDB-II.

**Island forces (AI ally of Blue):**
- **Air:** F-16 and IDF (F-CK-1).
- **Air defence and radars:** Patriot, Sky Bow (TK-3), the Leshan radar and coastal radars that can be switched on and off.
- **Strike:** HF-2/HF-3 coastal missile batteries (HCDS), HIMARS and one-way-attack drone launch teams (OWA).
- **Navy:** the island's navy (Kee Lung, Cheng Kung and FACGs), hidden in harbour, and mines off the beaches.

**Japan (AI ally of Blue):**
- **Air:** F-15Js from Naha, and F-35Bs from JS Izumo and JS Kaga.
- **Ships:** Kongo/Maya destroyers firing Type 17 missiles. They fire with the fleet when Blue orders a ship strike.

**Red (PLA):**
- **Fighter regiments:** J-20, J-16 ("Flankers") and J-10C, defined in the RSQ table.
- **Strike and jamming:** J-16D jammers, J-16s with YJ-83K and JH-7As.
- **Raids:** H-6J bomber raids with YJ-12s.
- **Radar and sub-hunting aircraft:** KJ-500 and KQ-200.
- **Carriers:** Liaoning, Shandong and Fujian, with J-15/J-15T/J-35.
- **Surface groups:** Type 055/052D/054A with YJ-18, YJ-21 and HHQ-9.
- **Rocket Force:** DF-21D and DF-26B.
- **Other strike:** CJ-10 cruise missiles, HQ-9B mainland SAMs, GJ-11 drone wingmen, ASN-301/WZ-7 drones and ARMs.
- **Landing force:** LHD, LPD, LST and RO-RO ferries in three groups (north, centre and south).
- **Red's second echelon:** added in the last round, described in §5.

---

## 3. Code architecture (single file)

Everything lives in one `<script>`. It is plain JavaScript with no modules or libraries, drawn on a canvas.

**Global state:**
- `S` is the battle state: units, missiles, stats, config, log, timers and the landing.
- `cfg` holds the briefing choices and `FIXED` the default setup.
- `CAMP` holds the campaign state.

**Main loop:**
- `frame()` calls `frameBody()`. Each frame, the simulation steps `step(dtMin)`, then `stepBody` runs, with steps of at most 0.02 game minutes.
- Each frame also calls `draw()` and, every 0.2 s, `hud()`.
- **Frame-skip safety net:** an `FR` object records smoothed step and draw times. When a frame's work exceeds 15.5 ms, the picture is drawn every other frame while the war keeps pace.

**Setup:** `newGame(cfg)` builds the forces and `addUnit(type, x, y, opts)` creates a unit.

**Unit types:** the `TYPE` table, with fields such as `n` (name), `s` (side), `fighter`, `ship`, `cruise`, `fuel`, `bvr`/`wvr` (missiles), `asm`, `rdrX` and `rBVR`. Weapons are in `WPN`; ship air-defence kits are in `SHIP_AD` and `SAM_KIT`.

**Per-unit step functions:**
- **Ships:** `stepShip` (escort screens, landing ships via `stepLandingShip`, air defence via `stepShipAD`).
- **Aircraft:** `stepFighter` (very large; both sides' fighter AI), `stepHVA` (tankers and E-3), `stepBuddy`, `stepJASDF`, `stepAew` and `stepAsw`.
- **Ground and undersea:** `stepSAM`, `stepCDB`, `stepMLRS`, `stepOWAL`, `stepRadar` and `stepSub`.
- **Weapons in flight and combat resolution:** `stepMissiles`, `stepTorps` and `resolveMerges`.

**Red command (AI):**
- **Squadrons:** `stepRsq` manages the squadron table (`RSQ`, with per-squadron `S.rsq[i]` holding `left`, `up`, `job` and `mode`).
- **Raids and strikes:** `stepRaidPlan` sends the H-6J raids; `stepPackages` sends the J-16 ship strikes.
- **Adaptive command:** `stepCommand` → `cmdPlan` and `cmdPlanHunt`. It reacts to losses, for example by putting up more J-16Ds or more SEAD, covering the landing force, or hunting tankers and the E-3.
- **Plan layer:** `stepPlan` picks between Red plans A–D and Blue plans A–D, with secret openings and switching. `planK(side, key, default)` reads the active plan's knobs.

**Blue command (AI, used when the player is Red):** `stepBlueCmd`, `bcAirTask`, and coordinated time-on-target strikes.

**The landing:** `S.land`, `stepLanding` and `planLift`/`planWaves` (ships wait in port until the plan's conditions are met). `onShore()`, `troopsAfloat()` and `landingPending()` report on it.

**Seeing and jamming:** `buildCaches` (rebuilt every step), `computeSeen`, `blueSees`, `plotted(u)` (what the current player is allowed to see) and `buildJamming`/`jamM`.

**Messages:**
- **`say(text, kind, lvl)`.** Writes to `S.log`. It shows a toast only when `lvl === 'hi'` or when the player caused the event.
- **Kinds are written from Blue's view:** `good`, `bad`, `red`. When the player is Red they are flipped automatically.
- **Red's own lines:** `sayMine` marks a line as the Red player's own.
- **Hidden from Red:** `sayBlue` lines are never shown to a Red player. `note()`/`flushNotes()` merge per-unit chatter into one line, and Red players do not see Blue's notes.
- **Toasts:** `toast()` shows up to 4 for 9.5 s on desktop and up to 2 lines of 2 for 5.5 s on a phone.

**Ending and debrief:**
- **Ending:** `checkEnd()` ends the battle by calling `endGame(headline)`.
- **Results:** `battleResult()` holds the outcome figures.
- **Objectives card:** built by `objHtml`, `objIntroHtml` and `objTick`.
- **Debrief:** `aarHtml` and `casualtyHtml` build it. Rows are arrays: `[label, value, keyLabel?]`. When the player is Red, `RV`, `rl()` and `pair()` turn the debrief round to Red's view.

**Drawing:**
- **Main functions:** `draw()`, `drawUnit`/`drawUnitF`, glyph sprite caches and `drawBG` (a cached background).
- **Labels:** `placeLabel(text, x, y, dir, force)` stops labels overlapping. Each frame it records the space every label uses (`draw.lbl`) and moves or drops a label that would sit on another.

**Training and tutorial:** `labMenu`, `labBuild`, `drawRange` and `labTick`; `tut2Build` and `tut2Tick`.

**Briefing and UI:**
- **Briefing:** the start screen has the side choice and Continue at the top. `briefFor(side)` and `simpleStart()` build it, and an Advanced fold holds the expert options.
- **Map interaction:** taps go through `tap(sx, sy)` and `pickAt()`.
- **Carrier groups:** `csgOf()`/`tapGroup()` select a whole group. With a group selected, a tap beside one of its own hulls is an order to move.

### Key constants worth knowing
- `DAY_END = 300`, `PLAN.dayExtra = 240` and `STANDOFF = 30`.
- `WIN = {troops:5000, air:0.5}`.
- `RES = {from:120, gap:30, per:1}`: **Red's second echelon** (§5).
- `RAID_PLAN` gives the H-6J raid times (T+15, 43, 71 and 99).
- `RSQ` and `BSQ` are the Red squadron tables; `VFA` and `S.afs` hold Blue's squadrons.
- `CAMPAIGN` holds the five-day war settings (`dayLen`, `dayMax`, …).

### Working conventions used so far
- **Comments read as plain English** describing what happens in the game. Keep that style.
- **Edit by exact search-and-replace.** The Python helper `r(old, new, count)` refuses to edit unless the match count is exact. Run a syntax check after every patch, for example `new Function(scriptText)` in Node.
- **Test headless with Playwright and Chromium:**
  - Load the file, then `newGame(Object.assign({}, cfg, FIXED, {side}))`.
  - Run `step(0.02)` 50 times per game minute and inspect `S`.
  - For deterministic A/B runs, seed `Math.random` and stub `requestAnimationFrame`.
- **Balance testing:** run hands-off battles to the end and record `battleResult()`, the air share over time and the troops ashore.

---

## 4. Change history (rounds of work)

1. **Plan layer:** Red and Blue plans A–D, secret openings, switching, and a debrief history.
2. **Radars and drones:** island radars that switch on and off, Red drone forces, ARMs, CJ-10s and the strike board.
3. **Under the sea:** sub-hunting with sweeps, tube reloads, sonar and decoys.
4. **Drone wingmen:** GJ-11, FQ-42A and FQ-44A.
5. **Missile defence and Rocket Force:** fighters can shoot down missiles, SM-6s are rationed, Red has four defence rings, and the Rocket Force has firing modes.
6. **Blue AI strikes:** coordinated time-on-target strikes.
7. **Tutorial and range:** the guided tutorial engine and every chapter.
8. **Carrier deck:** Super Hornets wait armed on deck and none are airborne at the start.
9. **Training range:** real map terrain, a mini battle after each lesson, and theatres in different places.
10. **Combined arms:** three pairings, chosen by the player.
11. **Japan and allies:** Japanese ships fire with the fleet, and the island and Japan are AI-controlled allies.
12. **Latest feedback round** (all done and tested):
   1. Red pushes harder when the player is Blue (**Red's second echelon**).
   2. Messages are filtered by side; Red no longer sees Blue's bookkeeping, callsigns or plans.
   3. The Objectives card shows the true end time.
   4. The ending is shorter (30-minute standoff) and there is an "End battle" button.
   5. The guided tutorial has its own button again.
   6. The Red debrief is written from Red's side, and reads "9,100 ashore (5,000 needed)".
   7. Phone toasts are capped at 2 and shortened, and map labels no longer overlap.
   8. The phone start screen has the side choice at the top.
   - **Smaller bugs:**
     - The H-6J card crashed when the game was paused right after a take-off. A new unit is now registered in `S.byId` the moment it spawns.
     - A tap near a carrier's own escort deselected the group; it now moves the group.
     - About 30% faster simulation steps:
       - `shipPlan` no longer builds a new table on every call.
       - Ship air defence only scans aircraft within reach.
       - Coastline tests skip distant coasts first, using bounding boxes.
       - Red fighters only look for shots at targets within reach.
     - The frame-skip safety net.

---

## 5. Current balance notes

- **Red's second echelon** (`stepRsqReserve`, called from `stepRsq`):
  - **What it does:** from T+2:00, every 30 minutes, each island-patrol squadron gets 1 jet back, never more than its starting 12.
  - **When it runs:** only when the player is Blue and not in the five-day war.
  - **Where it shows:** a debrief row ("Jets their theatre flew in…"), the briefing and the tour.
- **Hands-off results** (Blue gives no orders):
  - **Before the change:** Red won 0 of 8, with 19–43% air share.
  - **After:** Red won 6 of 7, with 56–89% air share. Battles end around T+6:00 to T+9:30.
  - **Settings tried:** `{100,20,2}` was far too strong (about 90% air share every time) and `{150,30,1}` too weak.
- **Not yet tested:** Red against an *active* Blue player. Red may now be too strong; the knob is `RES`.
- **Hands-off Red** (the player is Red and gives no orders) won about 1 in 3 according to the user's earlier tests. It is unchanged.

---

## 6. What works (verified by automated tests in the last round)

| Area | Tests used |
|---|---|
| Start screen (phone and desktop) | t42a |
| Guided tutorial button (7 chapters for Red, 9 for Blue) | t42a |
| Objectives card and End-battle flow | t42b |
| Red and Blue debriefs | t42c |
| Message filtering by side (a 90–240-minute log scan as each side) | t42d, t42j |
| Toast cap and timing on phone and desktop | t42e |
| Label placement | t42e, t42k |
| H-6J card while paused | t42f |
| Escort tap | t42g |
| All 63 training lessons | t37a, t31c |
| 78 mini-battle builds, with no errors | t41a |
| Mini battles | t39c |
| Save, export, import and load | t21f |
| Every weapon firing, as Blue and as Red | t25c |
| 100–150-minute soaks as Blue and as Red (no errors, no stuck units) | soak |
| Three days of the five-day war | camp2 |

> These test scripts were in a temporary folder that has since been deleted. They are short Playwright scripts, easy to rewrite following the pattern in §3.

---

## 7. Known weaknesses, risks and gaps

1. **Balance against an active player is untuned.** Calibration used only hands-off battles (§5). Red as an AI-only opponent may now be too strong, and Red-play balance was not changed.
2. **Win condition design.** "Air held" is a *share of the whole battle*. Early and late phases dilute it, so the outcome depends heavily on when the landing finishes.
3. **Landing timing.** Some plans (D in particular) keep the heavy lift in port until about T+3:20. Battles therefore often run to T+7:30–9:30, which is 30–40 real minutes at 1×.
4. **Performance:**
   - **Step cost:** each step still costs about 11 ms in a desktop headless browser; `stepFighter` is the largest cost.
   - **Draw cost:** dominated by about 4,500 canvas calls per frame, mainly `save`/`restore`/`setTransform` per sprite.
   - **Older phones at 4×** rely on the frame-skip safety net.
   - **Further gains possible:** batching sprite draws, spatial grids for missile and aircraft scans, and cheaper `buildCaches`.
5. **One huge file.** About 23,600 lines with tightly coupled globals, so changes need care. There is no module system and no test suite kept in the repository.
6. **What Blue sees of Red is generous by design.** Red's command decisions ("Red command: …") and aircraft counts are shown to Blue as intelligence. Only Red's view was restricted.
7. **Label decluttering is first-come.** A label may be dropped at mid zoom; a selected unit's label is always drawn.
8. **Not tested on a real phone or touch hardware** in the last round; testing used emulated phone viewports.
9. **No sound, no networked multiplayer, no AI-versus-AI spectator mode.**

---

## 8. Remaining work from earlier feedback

- **Playtest Red's second echelon** against active Blue play and adjust `RES` (perhaps scaled by difficulty).
- Consider letting **hands-off Red** win more often (the user reported 1 in 3).
- Shorten long battles: earlier lift triggers, or a faster game clock at 1×.
- Optional further work on draw performance (see §7.4).

---

## 9. NEXT DIRECTION — Command & Conquer–style progression

### Goals (from the user)
- **A series of levels.**
- **Technology that unlocks level by level.**
- **Different objectives and army sizes in each level.**
- **Unit availability set per level:** either **everything at the start**, or **reinforcements arriving at intervals**.

### Proposed design

**1. Level definition table.** One data object per level, which drives `newGame`:
```js
const LEVELS = [
  { id:1, name:'First Contact', side:'blue', theatre:'strait',
    brief:'Hold the air over the island for 60 minutes.',
    tech:['F18','EA18G','DDG','AMRAAM','SM2'],           // what exists in this level
    start:{ blue:{F18:8, DDG:2, CVN:1}, red:{J10:12, FLK:6} },
    reinforce:{ blue:[{t:30, units:{F18:4}}, {t:60, units:{F35C:4}}],
                red:[{every:20, from:20, units:{J10:4}, max:5}] },
    deploy:'waves',                                        // 'all' | 'waves'
    objectives:[{type:'holdAir', share:0.6, minutes:60}],
    lose:[{type:'unitLost', unit:'CVN'}],
    timeLimit:90, difficulty:1,
    unlocksNext:['F35C','E2D','SM6'] },
  // ... levels 2..N: add tankers/E-3, then subs, B-1B/LRASM, Rocket Force, the landing, Japan, etc.
];
```

**2. Technology tree.** One global list, `TECH`, mapping each unit and weapon to the level that unlocks it.
- `newGame` filters `TYPE`/`WPN` against the unlocked set.
- Units carrying a locked weapon fall back to an older one, for example SM-2 when SM-6 is locked.
- The progress screen shows what unlocks next.
- **Suggested order:**
  1. Fighters and SAMs.
  2. AEW and tankers, then EW (Growler/J-16D).
  3. Ship strike (Harpoon/LRASM vs YJ-83/YJ-18).
  4. Submarines.
  5. Ballistic missiles and SM-3.
  6. Drones and wingmen.
  7. The full invasion with Japan.

**3. Objective types.** Generalise `checkEnd`/`battleResult` into an objective evaluator.
- **Existing building blocks:**
  - The air-share counter (`leakMin`).
  - Troops ashore.
  - Units lost.
  - Hunts of support aircraft.
  - Strikes on radars, SAMs and airfields.
- **Suggested types:**
  - `holdAir`, `denyLanding`, `landTroops`.
  - `sinkShips` (a type and count) and `destroyTargets` (named radars, SAMs or fields).
  - `protectUnit` (a carrier or the E-3), `escortRaid`, `surviveUntil` and `killRatio`.
- **Objectives card:** `objHtml` lists the level's objectives with live progress.

**4. Army sizes and deployment.**
- **Start forces:**
  - `start` replaces the fixed builders, which hard-code squadrons, carrier groups and the landing groups.
  - A spawner `spawnForce(side, {TYPE:n}, where)` reuses `addUnit` and the existing squadron, flight and group helpers.
  - For Red fighters, build a cut-down `RSQ` per level.
- **`deploy:'all'`:** everything is placed at T+0.
- **`deploy:'waves'`:** units arrive on a timetable.
  - Blue can reuse the relief-sortie path (`S.inbound`), with arrivals from the plot edge or base.
  - Red can generalise the second echelon (`stepRsqReserve`) into a wave scheduler.
- **Wave notices:** an incoming-wave countdown on the HUD, with a message on arrival.

**5. Progress and economy (optional, closer to C&C):**
- A level-select screen, saved progress in `localStorage`, and stars or medals per level.
- **Optional requisition points** earned from objectives, spent between levels or mid-level to call in a reinforcement package.

**6. Reuse rather than rewrite.**
- **Simulation:** the combat, sensors, EW, landing, drawing and AI stay as they are.
- **What changes:**
  - Setup becomes data-driven through `LEVELS`.
  - A tech filter is added.
  - The objective evaluator replaces the fixed `WIN` rule.
  - A wave scheduler is added.
- **The mini-battle builders already do much of this** (`labBattleBuild`, `labCombinedBuild` with player-picked units, theatres). They are the best starting point for a level loader.

### Suggested implementation phases
1. **Level loader.** A `LEVELS` schema; `newGame(cfg, level)` builds forces from `start`; a level-select screen. The current single battle becomes "Level N: Falcon Sweep".
2. **Objectives.** A generic evaluator that drives the Objectives card, the win/loss check and the debrief.
3. **Reinforcement waves.** A unified scheduler for both sides, with a HUD countdown.
4. **Tech tree.** Unlock filtering, weapon fallbacks and a progress screen.
5. **Content.** About 8–12 levels for each side with a rising force size and tech, then balance them with hands-off and scripted-active test runs.
6. **Polish.** Medals, a requisition economy, a difficulty setting (scaling the AI's `RES`-like reserves and plan aggressiveness), and a performance pass for large armies.

### Risks for the new direction
- **Builders hard-code forces.** Many functions assume the standard order of battle (2 carriers, the RSQ table, 3 landing groups, the island's assets), and these must become optional or count-driven.
- **AI with partial forces.** The AI commanders (`stepCommand`, `stepBlueCmd`) assume full forces and must tolerate missing unit types; the mini battles already exercise this in part.
- **The tutorial and training range** must keep working; they use their own builders.

---

## 10. Quick start for the next chat
1. Attach `Operation_Falcon_Sweep.html` and this document.
2. Ask the assistant to work on a copy, edit it with exact search-and-replace, syntax-check after every edit, and test headless with Playwright as described in §3.
3. Start with Phase 1 of §9.
