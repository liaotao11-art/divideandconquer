# Phase 4: the campaign layer (plan, approved 7 December 2026; amended 13 December: steps 4a and 4b added, phase table approved)

**Gate (the outline's build plan):** Act I is complete for all three sides. Levels 1 to 4 of the Blue, Red and Grey Team
campaigns are built and played in order: each must be won to open the next, unlocks and surviving veterans carry from one
level to the next, and progress survives a reload.

**What exists:** Blue 1 and 2, Red 1 and Grey 1 to 4 (Grey 1, 2 and 4 left hard until Phase 7). Still to build: Blue 3
(Island Shield), Blue 4 (Lights Out on the Coast), Red 2 (Blind the Eagle), Red 3 (Coastal Shield) and Red 4 (Wolves in the
Timor Sea).

Branch `phase-4` would be the CLAUDE.md rule; as before, the work goes on `claude/jolly-ride-042p8z`, the only branch this
session can push. Commit after each step that passes its tests; tag `gate-4` locally (tag pushes are refused here).

## Steps

### 1. Saved progress (`PROG`, its own localStorage key, apart from battle saves)
- Per team: levels won, each level's best result (bonus objectives met), unlocks earned, the veterans roster (step 4), and
  enemy types already met (step 3).
- **A level must be won to open the next** (the outline). Level 1 of Blue and Red is always open; any won level can be
  replayed for its bonus objectives.
- `campaignWon(team)` (today a placeholder returning false) becomes "Level 12 won", which opens the Grey Team campaign;
  `freePlayOpen()` becomes "any campaign won", which brings One battle and the Five-day war back as free play.
- Level buttons show won / open / locked, and the bonus objectives met. A "Reset campaign progress" button in Settings asks
  before it clears.
- Functions: `progLoad`, `progSave`, `progWin` (called from `levelEnd` when the player wins), `levelOpen(id)`, and changes to
  `campaignWon`, `freePlayOpen`, `menuTeam`/`levelMenu`.

### 2. The technology filter
- Each campaign's unlocks come from its levels' `unlocks` lists, in order (the New tech column). A level plays with the
  unlocks of its own campaign up to and including itself; **replaying a level uses that level's own set** (the outline), not
  what has been earned since.
- **Weapon fallbacks** for the player's own units (the outline's table): SM-6 → SM-2, LRASM → Harpoon, PL-17 → PL-15,
  YJ-21 → YJ-18, YJ-12 → YJ-83K, CPS → Navy TACMS. Applied as units are made (`levelAdd`), so no unit is ever unarmed.
- **The Grey Team's missiles** in its own campaign: a design carries its original missile (`FORCES.oldLoads`) until the
  upgrade unlocks with the unit, or later (KD-88 in Grey 6, PL-17 and YJ-83K in Grey 8). In the Blue and Red campaigns the
  Grey Team always has the upgrades. Old missiles the game has no entry for are mapped to the nearest `WPN` entry and marked
  as placeholders.
- **Enemies are never filtered**: each level sets what the enemy fields.
- A package choice at a wave offers only unlocked units.
- Fill in `unlocks` for B1, B2, R1 (G1–G4 have theirs), using the New tech column.

### 3. The Armory and intel cards
- **The Armory**: from the team's level page, and from the debrief of a won level. It lists the units and weapons unlocked
  in this campaign so far, newest first, each drawn by the game in the team's colour (as `tools/aircraft-chart.mjs` does),
  with its record: speed, range, weapons and hits from `TYPE` and `WPN`, and the pack's notes where they exist. New ones
  are marked NEW.
- The outline names "the black-and-white renders from the In-Game Planes reference". They are not in the repository, so
  the Armory uses the game's own drawings in team colour (the one-colour rule).
- **Intel cards**: the first time an enemy type appears on the player's picture in any level, a card shows its drawing and
  record. The game does not pause for it; a note in the message log opens it again. Types met are saved (step 1).

### 4a. Seeing aircraft at every zoom (the outline's "Seeing aircraft at every zoom", added 13 December)
**Done first:** the tenth pack file (the John Lewis oiler) is inlined and has its game type `OILER`.
Reuse the zoom demo's ideas and code (`docs/demos/README.md`: `KINDS`, `shapePath`, `drawShape`, `spread`, `drawMark`); the
outline decides the numbers.
- **Size.** Replace `airIconK`/`airSc` with a size for each type: longest side on the map = 2.1 km × √(its longest
  dimension in metres ÷ 18), checked against the outline's 2.2 km (fighter), 4.4 km (A380) and 9.1 km (CL-1201). The
  icon no longer shrinks as you zoom in; it grows with the map.
- **Two levels.** A flight is drawn as its aircraft while its drawings are 10 px or more on screen, and as one shape
  below that. A flight is the squadron the game already groups (`sqGroups`) or a level group (`lvGrp`) of one type and side.
- **Shapes.** `airKind(T)` gives each air type its kind from `TYPE` and the pack (the narrower kind wins: J-16D and
  EA-18G are jammers); hollow for drones. A test fails if any air type has no kind. Shape, count, heading line, white ring
  and name for the selected flight. Shapes that overlap step apart with a line back to a dot (`spread`).
- **Labels and key.** One label per flight, never over another label or a drawing, the selected flight first, then the
  biggest. The per-aircraft tags go. The shape key sits in a corner and can be hidden.
- **Ships and submarines.** The hull marker below 10 px, in the side's colour, upright, with a heading line, a different
  hull for each type in the outline's table (hollow for uncrewed). Land-unit and site markers come in step 5.
- **Formations.** Done for the 13 flying carriers: `FORM_STEP` is 1.4 and `SHIELD_V` now holds the outline's main V (CL-1201 at
  (0, 0), An-225s at (±4, −4) and (±8, −8)), A380 Vs at (±18, −6), (±22, −10), (±14, −10) and the pair at (±4, −16). A
  formation's leader turns no tighter than her outermost aircraft can follow (`formHalf`). **Left for Phase 5**, with the
  wings-aboard rules they belong to: the drone screen, high cover, flank barrier, rear guard and close escort slots, and the
  holding-orbit spacing (about 29 km apart, 7–10 km in radius), which only matters once a level holds several flights in orbit.
- **Retired:** `airIconK`, `tools/air-group-screen.mjs` (with its screenshots). `t26` is rewritten for the new slots.
- **Tests:** a new `t29-air-zoom`: sizes against the outline's values; the 10 px threshold by zoom; a kind for every air
  type; hollow drones; shapes step apart; one label per flight; tapping a shape selects its flight; both viewports with
  screenshots. Re-run t01–t03, t05–t07, t12, t14, t15, t18, t20, t25–t28.
- **Risks:** the draw loop is the hottest code (150 aircraft a side); shapes and the spread cost O(n²) on shapes only, and
  the frame rate is checked in Phase 7. Existing screenshot tests change.

### 4b. Intel cards and unknown contacts (the same sections, added 13 December)
- **Identification.** A radar plane identifies every contact it holds out to its full range; a fighter (any type with the
  fighter shape, drones included) identifies those inside its own radar range; any other sensor (a ship, a ground radar)
  identifies one it holds within half its range. A contact stays identified while any sensor holds it and for 4 game
  minutes after (`S.ident[side]`, in saves). Found later, it is unknown again.
- **Unknown contacts** are a dashed ring with a question mark in off-white, with a card that shows only position, heading
  and speed. **Last-seen markers** take the contact's own shape, dashed and fading over 4 minutes (the unknown ring if it
  was never identified); Falcon Sweep's ring marker goes.
- **Cards.** A tap on a shape or drawing opens its intel card (drawing, name, country, status, speed, radius, ceiling,
  radar range and return, weapons, what it carries, its flight's task and group). Your own cards hold the orders, and a tap
  on the sea then sends the group; an enemy's card has none. The Armory's card code (`armoryArt`, `armoryStats`) is reused.
- **My step-3 pop-up** (`intelTick`) is re-keyed to identification, so it never names an unknown contact. **The designer chose
  Option A (13 December): the first-sighting pop-up stays beside the tap-to-open card.**
- **Tests:** the three identification rules, the 4-minute memory, unknown and last-seen drawing, card content for own and
  enemy, orders from the card, saves.

### 4. Veterans (after 4a and 4b, so the chevrons are drawn once, on the new labels, cards and shapes)
- Each unit counts its kills (from the kill credit added for the Grey levels).
- **Ranks: Veteran, Elite, Heroic** (one, two, three chevrons). Each adds hit chance and evasion and shortens turnaround
  (the outline). The thresholds and effects below are my **PLACEHOLDERS**.
- **Carry-over** (the designer: a veteran takes the place of a unit of the same type in the next level): when a level is
  won, the player's surviving units of rank Veteran or higher are kept, by type and callsign. At the next level the
  player's units of the same type take those ranks, highest first. A veteran whose type the next level does not field is
  not carried further.
- Chevrons on the unit card, in the inspector and beside the unit's label on the map. Promotion announcements, medals and
  the debrief's promotions list are Phase 6 ("Ranks, announcer, medals").

### 5. The five Act I levels still to build
Each from the outline's table, forces from `FORCES.oob` where the pack has them, placeholders marked in `LEVELS`.
- **Blue 3, Island Shield (South China Sea).** Pratas's garrison (2 Sky Bow batteries, the game's `SAM` with the Tien Kung
  kit, and its radar), 2 Kee Lung and 4 Cheng Kung; F-16Vs and F-CK-1s every 40 minutes from Pingtung. Red in three waves
  an hour apart: 8 J-16 with YJ-83K, then 4 H-6J with escort, then a CJ-10 strike. Needs **sites** (below): Pratas's
  airstrip and radar.
- **Blue 4, Lights Out on the Coast (Yellow Sea).** Blue's 4 EA-18G, 8 F/A-18E, 4 F-35C against 2 HQ-9B batteries, 4
  coastal radars, 8 J-16 and 2 J-16D on the Shandong coast. Needs **Red's ground air defence**: the game's `SAM` and
  `RDRC` units on Red's side, with the HQ-9 kit.
- **Red 2, Blind the Eagle (Luzon Strait).** 4 J-16 with PL-17; 2 J-20 and 6 GJ-11 every 30 minutes; Blue's E-3 and 3
  KC-135 with F-22As. Everything needed exists.
- **Red 3, Coastal Shield (Yellow Sea).** 3 HQ-9B batteries, 8 J-16, 8 J-10C, 2 J-16D, a KJ-500 guarding 3 airfields;
  every hour a choice of 4 J-10C or another HQ-9B battery. Blue in three waves: B-1Bs with JASSM-ER, Tomahawks, F-35As
  with AARGM. Needs sites (airfields) and a way to deliver the Tomahawks (question 5).
- **Red 4, Wolves in the Timor Sea (Australia and the Coral Sea).** 4 Type 039A, a Type 093, 2 KQ-200 against a convoy of
  4 supply ships (the John Lewis oiler, `OILER`, now in the pack) with 2 Burkes and a Virginia, and 2 P-8As from Darwin at 1:00. The theatre is built in Phase 5: it runs on
  a stand-in (`theatre:'coral', standIn:'philsea'`), as CLAUDE.md says. The supply ships are the oiler, so question 4 is gone.
- **Land-unit and site markers** (the outline's "Ship, land and site markers"): a rectangle frame with the unit's mark for
  batteries and radars, a round frame for sites, in the holder's colour (off-white while nobody holds one); only the
  types these five levels use are built now, the rest come with their levels in Phase 5.
- **Sites**, new: a named ground target (an airstrip or airfield) placed by a level, struck by land-attack missiles and
  bombs (CJ-10, JASSM, Tomahawk, YJ-83K at a target ashore). It is "working" until it has taken enough hits, and then out
  of action for the rest of the level (PLACEHOLDER: 4 hits). A level's `protect` and `destroy` objectives can name a site.
  This is also the start of the outline's strategic sites, whose bonuses come with the levels that use them.

### 6. Gate 4
- New test `t28-campaign`: progress saved and restored across a reload; a level opens only after the one before it is won;
  replay keeps that level's own unlocks; weapon fallbacks; the Grey Team's old missiles; a veteran carried into the next
  level; the Armory and an intel card at 1366×1024 and 1920×1080.
- `t20`-style runs for B3, B4, R2, R3, R4: each ends with a result left alone and with a scripted player. Then the 12 Act I
  levels in order for each team, winning each one by script (or by forcing the win where a level is left hard), checking
  unlocks and veterans at every step.
- The full suite; screenshots of the Armory, an intel card, and each new level; `docs/progress.md`; tag `gate-4`.

## Risks
- Five levels and two new mechanics (sites, Red ground air defence) are most of the work, and may need balance passes like
  the Grey levels; I would leave hard ones for Phase 7 as you did for Grey.
- Rank effects change the numbers in levels; the war (t07's traces) has no ranks, so it is not affected.
- localStorage can be cleared by the browser; progress is lost with it, as battle saves are today. Export and import
  already exist for saves; progress could join them later.

## Questions for the designer (answered 7 December: all as proposed; carry-over into the next level only)
1. **Rank thresholds and effects** (placeholders): Veteran at 3 kills, Elite at 6, Heroic at 10; +5 / +10 / +15% hit
   chance and evasion; turnaround −10 / −20 / −30%. Good to build with?
2. **Ranks now, polish later:** veterans need ranks, so I'd build the ranks and their effects in Phase 4 and leave the
   promotion announcements and medals for Phase 6. OK?
3. **Carry-over by type**, as in step 4 (a veteran takes the place of a unit of the same type in the next level, or waits
   for one). OK?
4. **Red 4's supply ships:** (changed 13 December) the pack now has the John Lewis oiler; the convoy uses it. No stand-in.
5. **Red 3's Tomahawks:** proposed as a wave of 2 Burke destroyers that come in at the east edge and fire their Tomahawks
   at the airfields (the destroyers then fight on as ordinary units).
6. **Sites:** out of action after 4 hits for the rest of the level, with no repairs inside a level. OK?

## Moved to later phases (the designer's phase table, 13 December)
- **Phase 5, first step:** the wings aboard at the start of a Grey level, **Fly in formation** and **Recover wings** on the
  card, losses and "no firing while aboard". It changes Grey 1 to 4, which stay hard until Phase 7. The remaining land and
  site markers come with the levels that use them.
- **Phase 6:** missiles at every zoom (true drawings from 6 px, marks, 30-second trails, merged salvos, dashed lines with
  time to impact) and the inbound ring and announcer line.
- **Phase 7:** the frame-rate check of shapes with 150 aircraft a side.

## New question for the designer (13 December)
7. RESOLVED (13 Dec): Option A — the first-sighting pop-up stays beside the tap-to-open intel card.
   log line), or drop it and let the log line and the Armory's list do that job? I'd keep it.

## Step 4: veterans and ranks (design, approved via phase table "Veterans next")

Outline §Veterancy: ranks Veteran/Elite/Heroic (1/2/3 chevrons) by kills; each adds hit chance,
evasion, shorter turnaround; survivors carry over to the next level of the campaign.

- **Stable identity.** `u.vid = u.id` at creation (addUnit), threaded through every record that
  recreates a unit (S.lv.turn deck/field + flycv, relaunch). Kill tally lives in `S.lv.kc[vid]`,
  not on the unit, so it survives a turnaround, the shooter dying, and save/reload.
  `S.vmap` (id -> {vid,side,type}), never pruned in a level, credits a missile that lands after
  its shooter trapped.
- **Kill credit** in `levelLoss` (the chokepoint, gated S.lv): a hostile aircraft shooter that is
  not the victim's side, not a flameout, gets `S.lv.kc[shooterVid]++`.
- **Ranks** for aircraft only (`vetType` = TYPE.cruise && !flycv). `VET_KILLS=[2,5,9]` PLACEHOLDER.
- **Combat effects**, one site, after `let pk` (~15637), gated S.lv so the war (t07) is untouched:
  `pk *= vetHit(shooter) * vetEva(target)`. Multiplier only — no new rnd() call.
  `VET_HIT=[1,1.08,1.16,1.25]`, `VET_EVA=[1,.93,.86,.78]` PLACEHOLDER.
- **Turnaround**: scale the 15/30-min deck/field eta and FLYCV_TURN by `VET_TURN=[1,.9,.8,.7]`.
- **Carry-over**: on `progWin`, store `PROG[t].vets = {type:[kills desc]}` from the player's
  survivors (alive units + S.lv.turn records). In `levelStart`, after placement+techFilter, seed
  `S.lv.kc` highest-first to same-type aircraft.
- **Chevrons** on the shape flights (own side only, under fog), single-aircraft label, and the
  inspector/intel card. Never on unknown contacts.
- **Scope decisions** (outline silent): rank every side within a level (symmetric bonus); carry
  over only the player's. Enemy chevrons hidden under strict fog (own side only). PLACEHOLDERS:
  thresholds, effect magnitudes, and spare veterans whose type is absent next level are dropped
  (not banked) — logged in progress.md as open questions.
- **Tests**: new `tests/t31-veterans.mjs` (credit, no friendly-fire/flameout credit, rankOf steps,
  effects=1 when S.lv null, trap+relaunch keeps rank, late missile credited, shorter turnaround,
  carry-over store+seed, save/reload, no chevrons on unknowns). Rerun t07, t26, t29, t30.
