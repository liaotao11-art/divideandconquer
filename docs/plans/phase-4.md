# Phase 4: the campaign layer (plan, approved 7 December 2026)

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

### 4. Veterans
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
  4 supply ships with 2 Burkes and a Virginia, and 2 P-8As from Darwin at 1:00. The theatre is built in Phase 5: it runs on
  a stand-in (`theatre:'coral', standIn:'philsea'`), as CLAUDE.md says. Needs a supply ship (question 4).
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
4. **Red 4's supply ships:** the game has no supply ship. Proposed: a Blue "supply ship" with the RO-RO ferry's numbers and
   drawing, marked PLACEHOLDER, until you add one to the pack.
5. **Red 3's Tomahawks:** proposed as a wave of 2 Burke destroyers that come in at the east edge and fire their Tomahawks
   at the airfields (the destroyers then fight on as ordinary units).
6. **Sites:** out of action after 4 hits for the rest of the level, with no repairs inside a level. OK?
