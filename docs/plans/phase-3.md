# Phase 3: Grey Team units and AI (plan, awaiting the designer's OK)

**Gate:** Grey Team levels 1 to 4 are playable: each runs from start to finish with a result, hands-off and with scripted orders,
and the Grey Team can win each one.

Before this phase (done in the session that wrote this plan):
- One colour a side: every unit, ship, battery, drone and weapon is drawn in `FORCES.TEAMS[side].color`.
- `forces-railguns.js` is inlined as the sixth pack block.
- Blue 2 draws its E-3, tankers and F-22As from a game-side `b-alaska` group (a marked placeholder until it is in the pack).

## Steps

### 1. The pack's units into `TYPE` and `WPN`
- A loader, `packTypes()`, run once after the pack loads, makes a `TYPE` entry for every pack unit the game does not already
  have (the 23 Grey designs and the new Red and Blue units: KJ-600 exists, plus Type 093, Type 039A, P-8A, MH-60R, E-767,
  Japan's E-2D, EA-6B, K-278). Each entry is built from the unit's `game` values (speed, cruise, supercruise, radius, radar,
  RCS class, agility, hits) with the same scale rules the existing types use; anything the pack leaves blank is a
  PLACEHOLDER value, marked in a `PACK_TODO` list the debrief can print.
- Weapons: where Falcon Sweep's `WPN` already has the missile (AIM-120D → the AMRAAM entry's numbers, PL-15, SM-6, ESSM, YJ-18,
  YJ-21, LRASM, JASSM-ER, Harpoon, TLAM, Mk 48/54, and so on), the pack name maps to it (`PACK_WPN`), so the three sides share one
  set of numbers. New ones (AIM-9X, AIM-260, JSM, KD-88, GBU-53, GBU-39, CPS, NTACMS, HHQ-16, HHQ-10, the railguns, HEL, the
  old Soviet and French missiles) get `WPN` entries from the pack's range and type, marked PLACEHOLDER for Phase 7.
- Loads: `FORCES.oldLoads` until a unit's upgrade unlocks, `FORCES.upgrade` after (the tech filter itself is Phase 4; in this
  phase Grey levels 1 to 4 use the loads the outline's "New tech" column gives them).
- `OOB_TYPE` gains the new book names, so levels can take Grey units from `g-habakkuk`, `g-uly` and `g-cl1201`.
- Drawing: aircraft through `FORCES.drawGame`, ships and carriers through `F.draw` / `F.drawCarrier`, mounts through
  `F.drawMount`, all in the side's colour.
- Test `t19-pack`: every pack unit has a `TYPE`, can be added, drawn and stepped for 10 minutes without errors; every load
  resolves to a `WPN` entry; the shared missiles have exactly Falcon Sweep's numbers.

### 2. Flying carriers and the trapeze
- The CL-1201, An-225 and A380 are always airborne. Their parasites (YF-23, Su-47, F-20, X-47B) ride aboard as a count, as a
  carrier's deck does (`homeDeck`, `S.cvgs` already work for any side), launch in flight and recover in flight: a parasite low
  on fuel or weapons flies to its carrier, docks, and is refuelled and rearmed aboard over the same time a deck takes.
- A parasite whose carrier is lost has nowhere to land: it fights on until its fuel runs out, then is lost (the pack's note).
- Drone racks: the X-47Bs on an A380's or An-225's back launch two at a time.
- Test: a CL-1201 launches, its jets fight, come back, rearm and launch again; losing the carrier strands them.

### 3. Lasers and railguns
- **HEL** (CL-1201 ×6, A380 ×2, An-225 per the pack): point defence at 4 nm against missiles and drones; no magazine; a recharge
  time between shots (PLACEHOLDER 6 s, Phase 7). Built on the ships' close-in defence code (`SHIP_AD`), run from an aircraft.
- **Airborne railgun** (CL-1201 ×2, 60 nm) and **heavy railgun** (Habakkuk ×4, arsenal ships ×2, 100 nm): fast rounds against
  ships and land targets, about 10 a minute, 400 a turret; flight time from range at Mach 7; the target's point defence
  gets one chance at a round (PLACEHOLDER).
- Test: lasers kill incoming missiles and drones; railguns hit a ship at range; magazines count down.

### 4. Arsenal ships, Habakkuk and the Ulyanovsks
- Arsenal ships fire only at what a Yak-44E (or any Grey radar) tracks: remote aiming from the Grey picture (`S.pic.grey`).
- Habakkuk (about 7 knots) and the Ulyanovsks are Grey bases: their decks rearm Grey jets; Habakkuk receives reinforcements.
- The K-278 dives deeper than enemy torpedoes reach: torpedoes cannot hit it while it is deep (it must come up to fire).
- Anchar with its Ka-29.
- Only Grey levels 1 to 4 need the K-278, Anchar and Ka-29; Habakkuk and the arsenal ships are built here but first fight in
  Grey level 5 and later. Test them in `t19` on a skirmish.

### 5. The Grey AI, and Red and Blue against two enemies
- `stepGreyCmd`, on the patterns of `stepCommand` and `stepBlueCmd`: Grey picks targets by **vulture targeting**: it strikes
  whichever side is weaker or more damaged where it is, and avoids the stronger.
- Red's and Blue's AIs learn a second enemy: CAP and intercept choose among all hostile tracks in their own picture (the
  fighter doctrine already does, from Phase 0), and their level orders weigh both enemies.
- Level AI personalities (Phase 1 left a placeholder) for Grey: aggressive raider, patient hunter.
- Test: three-way skirmishes as each side, 120-minute soaks; Grey strikes the weaker side more often than the stronger.

### 6. Playing as the Grey Team
- `player:'grey'`: the HUD, the sidebar, groups, orders, messages, the objectives card and the debrief, written for a Grey
  viewer (`S.cfg.side === 'grey'`), with Grey's picture and fog.
- On the first page, Grey levels 1 to 4 appear under "Grey Team", locked until a campaign is won (Phase 4 adds the saved
  progress; until then they unlock with the same flag as free play, and tests start them with `levelGo`).

### 7. Grey levels 1 to 4 and their objectives
| Level | Theatre | New objective types |
| --- | --- | --- |
| G1 First Flight | Yellow Sea: **stand-in `ecs`** until Phase 5 (`theatre:'yellow', standIn:'ecs'`) | shoot down N **and lose none** |
| G2 Hit and Fade | South China Sea (exists) | kill named units, then **escape**: N jets off the map edge |
| G3 Third Party | Luzon Strait (exists) | **attrition**: each other side has lost N units; bonus: a unit **undamaged** |
| G4 Deep Water | Philippine Sea and Guam: **stand-in** on the war's Guam waters until Phase 5 | **sink N ships or submarines**; bonus: one from each side |
- Forces from `g-*` groups where they exist (A380, YF-23, F-20, X-47B, CL-1201, Su-47, MiG 1.44, F-16XL, Mirage 4000, Lavi,
  Novi Avion, K-278, Anchar, Ka-29); the enemies from `b-*` and `r-*` groups.
- Gate test `t20-grey-levels`: each level hands-off and with a scripted order set, fixed seeds; each ends with a result; the
  scripted runs show Grey can win each one.

### 8. Gate 3
- The full suite, `t19`, `t20`; screenshots of each Grey level at 1366×1024 and 1920×1080; `docs/progress.md`; tag `gate-3`.

## Files and functions touched
- `divide-and-conquer.html`: `TYPE`, `WPN`, `OOB_TYPE`, new `packTypes`, `PACK_WPN`, flying-carrier and trapeze code beside
  `homeDeck` and the deck code, `SHIP_AD`-based lasers, a railgun round in the missile code, `stepGreyCmd`, `stepCommand` and
  `stepBlueCmd` target choice, the HUD, sidebar and debrief for a Grey viewer, `LEVELS.G1`–`G4`, `stepObjectives`.
- `tests/t19-pack.mjs`, `tests/t20-grey-levels.mjs`; the existing suite unchanged and passing.

## Risks
- **Size.** This is the biggest phase so far; I will commit after each step and keep the golden traces exact for the war
  (Grey code must not change a two-sided battle).
- **Performance**: flying carriers with lasers add per-frame scans; Phase 7 owns the spatial grids, but I will keep the laser
  scan to missiles within 4 nm of each carrier.
- **Placeholder numbers**: many Grey weapons have no Falcon Sweep counterpart; all such values are marked for Phase 7.

## Questions for the designer
1. **WZ-7** (Grey level 1's Red drone patrol) has no drawing in the pack. Draw it with the GJ-11's drawing as a marked
   placeholder until you add one, or replace it in G1 with 2 more GJ-11s?
2. **Grey levels on the first page before a campaign is won:** show them locked (my proposal), or hide them entirely so the
   Grey Team stays a mystery, as the outline's campaign text suggests? (Tests reach them either way.)
3. **Stand-ins:** G1 on the East China Sea for the Yellow Sea, G4 on the war's Guam waters for the Philippine Sea. Or, since
   the theatre tool now exists, build the Yellow Sea and Philippine Sea theatres now (about half a session each) instead of
   in Phase 5?
4. **Alaska group:** it is game-side for now (`OOB_EXTRA` in the game file: 40 F-22A and 2 E-3 at Elmendorf, 54 F-35A at
   Eielson, 8 KC-135 of the 168th Wing). Please add a `b-alaska` group to the pack when convenient; the game will then use the
   pack's and the placeholder can go.
