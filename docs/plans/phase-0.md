# Phase 0 plan: the three-sided core

**Status: steps 1–8 done; gate 0 run (see `docs/progress.md`). Approved earlier: start with the audit; strict fog on at step 8; the test Grey force borrows Red's AI.**

_Earlier: Status: APPROVED to start step 1 (the audit). Strict fog is to be switched on at the end of Phase 0 (step 8). Question 1 is answered: the test Grey force borrows Red's AI._

_Earlier status: DRAFT, waiting for the designer's OK. `divide-and-conquer.html` is still the unmodified copy of the reference.**

**Delivers (outline, build plan):** side `'grey'`, a `hostile(a, b)` check, and a sensor picture per side.
**Gate:** a three-way skirmish of existing units runs a 2-hour soak without errors, and the baseline suite still passes.

## 1. Where we are

### Baseline suite (done, run against the unmodified copy)

| Test | Covers | Result |
| --- | --- | --- |
| `t01-start` | start screen at 1366×1024 and 1920×1080, both briefings, objectives card, quick tour, guided tutorial, training range menu | 54 pass |
| `t02-tutorial` | all 16 chapters (9 Blue, 7 Red) played note by note; every weapon they teach is fired (37 Blue, 34 Red) | 18 pass |
| `t03-training` | all 63 lessons; 84 mini-battle builds (each lesson on each theatre it can be fought on, plus the 6 combined-arms pairings), 5 game minutes each. The handoff's "78" is a different way of counting | 4 pass |
| `t04-soak` | 150-minute hands-off soak as Blue and as Red: no step or page errors, sane positions and fuel, bounded missile list | 10 pass |
| `t05-save` | save, load (exact state restored), export `.fsave`, import, load, 15 more minutes; bad files refused | 26 pass |
| `t06-end-debrief` | Objectives card, two-tap End battle, both debriefs, a hands-off battle reaching its natural end (Blue seed, T+365 min) | 20 pass |
| `t07-golden` | **new idea, see below.** Fingerprints of three hands-off battles at T+10, 30 and 60, recorded from the unmodified game | recorded |

Run everything with `node tests/run-all.mjs` (`--fast` shortens the soaks to 40 minutes). `GAME=reference` runs the same suite on the original file. The full run takes about 10 minutes.

**Golden traces.** A seeded run is exactly repeatable (two runs gave identical fingerprints). So `t07` is a strict check that a refactoring step has *not* changed two-sided play: the same unit positions, kills and air share, bit for bit. Any step that changes behaviour on purpose (for example strict fog of war) must say so, re-record the traces with `--record`, and log why in `docs/progress.md`. This is how I will make "edit about 900 places" safe.

### Environment notes

- `npx playwright install chromium` fails here (the proxy blocks `cdn.playwright.dev`). The container already has Chromium at `/opt/pw-browsers`, so `tests/lib.mjs` falls back to it. Nothing for you to do.
- The unit pack and island drawings were RTF files when I started; your corrected `.js` files (commit `279711d`) are merged into this branch. All six now parse and load in the documented order. `FORCES.oobStrength` gives Blue 1,447, Red 1,443 and Grey 1,447, matching the outline. The pack is **not** inlined yet (that is Phase 3).
- Git: this session must develop on `claude/jolly-ride-042p8z`, so I use that instead of a branch named `phase-0`. I will still tag `gate-0`.

## 2. What the code audit found

- The real count of side tests is **879** (404 `'blue'`, 363 `'red'`, 111 `redPlay()`), not the outline's ~460. Of these, **108 are training range, tutorial and campaign-screen code** (`campHarvest`, `labStd`, `briefFor`, `tut2*`), which stays two-sided and is out of scope. (My first count wrongly gave `labGuardLesson` 68 and `airSc` 60: those were top-level data tables attributed to the nearest function. The audit tool scopes functions properly.) That leaves **771 in scope**, of which 145 are unit and weapon table entries.
- The rest are concentrated. The top simulation functions: `stepFighter` 20, `stepBody` 17, `kill` 16, `endGame` 12, `stepMissiles` 10, then a long tail of 1–9.
- `stepFighter` is 616 lines (my first draft said 3,000: I measured past its end). It is written "me against the one enemy": a Blue branch and a Red branch, each hard-wiring the other literal as the target (`x.side==='red'` inside Blue's branch and the reverse). That is the shape every unit AI has.
- Registries are keyed `{red, blue}`: `S.airOf`, `S.shipsOf`, `S.strikeOf`, `carriersOf(side)`. 59 uses.
- The sensor picture is Blue's alone: `blueSensors()`, `S.sensors`, `S.seen`, `computeSeen(r)`, `blueSees(r)` (20 uses), rebuilt every step in `buildCaches`. And **Red's ships are always on Blue's picture** (`r.T.ship || …`), which is the generosity the outline removes. Red works differently: a per-shooter `redTrack(rf, b)` and the command's `cmdSees`/`redSees`, plus `plotted(u)` for what the human sees.
- **Taiwan's and Japan's units are already `side:'blue'`** (marked `T.roc`, `T.jp`). So "Blue commands Taiwan and Japan" is a control change (they take orders), not a side change. I will leave it for Phase 1/2 and not touch it here.

## 3. Design

Three ideas that today are tangled in the literals `'blue'` and `'red'`, kept apart:

1. **Side** (`u.side`): who a unit belongs to: `'blue' | 'red' | 'grey'`. Used for hostility, scores, drawing, who sees what.
2. **Doctrine** (`doctrineOf(u)`): which existing AI code path flies the unit. Today that is the same as the side. Grey units **borrow** Red's or Blue's doctrine in Phase 0 so they fly and fight with no new AI; Phase 3 gives the Grey Team its own commander and removes the borrowing. Default `doctrineOf(u) = u.doc || u.side`, with `'grey'` mapped to a chosen borrowed doctrine.
3. **Viewer** (`S.cfg.side`, `redPlay()`): whose screen it is. Message wording, the debrief and the HUD stay as they are in Phase 0; they get their viewer rework in Phase 1 with the objectives (the outline lists them as separate changes).

New helpers, added first and used only where the old code is migrated:

```js
const SIDES = ['blue', 'red', 'grey'];            // the sides in this battle: S.sides
hostile(a, b)      // a, b: sides or units. false for the same side; otherwise true unless a truce
                   // window in S.truces ({a, b, from, until}, game minutes) covers S.t
foesOf(side)       // the hostile sides right now
doctrineOf(u)             // the doctrine path for a unit
```

Truce rules are data from day one (`S.truces`), but no level uses them until Phase 1.

### Sensor picture per side

```js
S.pic = { blue:{sensors, seen:Set}, red:{…}, grey:{…} }     // only for sides present in the battle
sensorsOf(side); seenBy(side, u); computeSeen(side, r)
```

- `blueSensors`, `S.sensors`, `S.seen` and `blueSees(r)` stay as thin aliases of `S.pic.blue`, so the 20 existing uses keep working while they are migrated one function at a time.
- Each side's picture holds the hostile units that side's radars, radar planes, ships and fighters see, with the existing radar-cross-section, aspect, horizon and jamming rules (`radarR`, `jamM`). `computeSeen` already takes a sensor list; the change is that it takes a side and looks at that side's sensors and at any hostile target.
- `redTrack(rf, b)` (firing-quality tracks) is generalised from "Red shooter, Blue target" to any hostile shooter/target pair. Its Red-only parts (the VHF ground-control radar `GEO.gci`, the KJ-500 picture) stay keyed to the Red side.
- Cost: today's picture is built once a step for one side. Three pictures cost up to three times as much in `buildCaches`. I will build a side's picture only when that side has units, only against hostile candidates, and measure it (`step` time in the three-way soak versus the baseline). Spatial grids stay a Phase 7 job.
- **Strict fog switch.** `S.cfg.fog = 'legacy' | 'strict'`. `legacy` keeps today's behaviour exactly (Red's ships always on Blue's picture, Blue still sees Red's command lines), so golden traces hold. `strict` is the outline's rule. I build the machinery now and flip the default at the end of the phase, as a deliberate re-record (see question 2).

### A three-way test force (Phase 0 only, clearly marked placeholder)

To run a three-way skirmish of *existing* units before the pack is in, a small builder `skirmish3(cfg)` creates a Grey force from existing unit types (a Red-type carrier group and a flight of fighters, sized to the Blue and Red forces in the same battle), with `side:'grey'`, borrowed doctrine, drawn in violet `#B79BEA`. It is a test scaffold, not the Grey Team, and is replaced by the level loader (Phase 1) and the real units (Phase 3). I will mark it `PLACEHOLDER` in the code.

## 4. Steps

Each step: small edits, `node tools/check.mjs`, baseline + golden run, commit. Steps 2 to 5 must leave `t07` exactly unchanged.

| # | Step | Files and functions | Test |
| --- | --- | --- | --- |
| 1 | **Side audit tool.** `tools/side-audit.mjs` lists every site of `'blue'`, `'red'` and `redPlay()` in the sim (not lab/tutorial/campaign screens), by function, and sorts each into: hostility test, own-side registry, doctrine, viewer text, or other. Output goes to `docs/plans/phase-0-side-audit.md`. No game change | I read the audit; it becomes the migration checklist | none needed |
| 2 | **Helpers.** `hostile`, `foesOf`, `doctrineOf`, `S.sides`, `S.truces`, `TEAM_COLOR` (blue, red, violet). Defined and unused | top of the sim code, near `addUnit` | new `t08-hostile` unit test (truce windows, same side, three sides); `t07` unchanged |
| 3 | **Hostility in the core.** Replace "the other side" tests with `hostile()` in target pickers and combat resolution: `stepMissiles`, `resolveMerges`, `kill`, SAM and ship air-defence target scans, point defence, and the 41 places that already compare two units' sides | the functions in the audit's "hostility" list | `t07` exact; baseline |
| 4 | **Per-side registries.** `S.airOf`, `S.shipsOf`, `S.strikeOf`, `carriersOf`, `S.stat` kills and losses keyed by every side in `S.sides`; shapes for `blue` and `red` unchanged | `buildCaches`, `carriersOf`, `kill`, `S.stat` | `t07` exact |
| 5 | **Sensor picture per side.** `S.pic`, `sensorsOf`, `seenBy`, `computeSeen(side, r)`, aliases for the Blue names; `redTrack` for any hostile pair; jamming checked against every hostile radar. `legacy` fog | `buildCaches`, `blueSensors`, `computeSeen`, `redTrack`, `buildJamming`, `plotted`, `redSees` | `t07` exact; new `t09-pictures`: in a hand-built three-sided scene each side sees only what its own sensors reach |
| 6 | **Doctrine.** `u.side==='blue'` branches that mean "this unit's own AI" become `doctrineOf(u)==='blue'`; their enemy tests use `hostile`. Starts with `stepFighter`, then `stepShip`, `stepSAM`, `stepHVA` and the other per-unit steps | per-unit step functions | `t07` exact; baseline |
| 7 | **Three-way skirmish.** `skirmish3`, violet drawing and last-seen markers by side, a debug toggle for the viewer's picture | new builder; `drawUnit`, `drawTracks` colour lookup | `t10-threeway`: sides really fight each other; Grey kills Blue and Red units and the reverse |
| 8 | **Strict fog default and gate.** Flip `fog` to `'strict'` for new games, re-record golden traces (logged), run the whole baseline, run a 120-minute three-way soak with each of Blue, Red and Grey as the (hands-off) viewer | `FIXED`/`cfg`, `newGame` | `t10-threeway` soak, full `run-all`, record in `progress.md`; tag `gate-0` |

Commit after each step; push after each step.

## 5. Out of scope for Phase 0

Messages and debrief per viewer, objectives, the level loader, the real Grey Team units and AI, Taiwan and Japan taking player orders, the hostility table in use by any level, the new HUD, performance work beyond measuring.

## 6. Risks

- **Behaviour drift in a "no change" step.** Mitigated by golden traces; a mismatch stops the step.
- **Doctrine is not a clean cut.** Some code under `u.side==='red'` is really Red's *command* (RSQ, raids) and some is the unit. The audit (step 1) is where I find out; anything ambiguous I list for you rather than guess.
- **Grey units meeting code that assumes two sides** (a `?:` that treats "not blue" as red). Caught by `t10` and by step 5's picture test; I expect a few of these.
- **Step time.** Three pictures per step. Measured in step 5; if too slow, the picture is computed lazily per side or every other step.
- **Save files.** Saves record `S`; new fields (`pic`, `sides`, `truces`) are rebuilt, not saved, or defaulted on load, so old saves still load. Covered by `t05`.

## 7. Questions for you

1. **Grey's borrowed doctrine in the Phase 0 scaffold.** The outline says Red swarms the nearest threat, Blue hunts high-value targets, Grey is a vulture. For the scaffold I propose Grey fighters borrow **Red's** doctrine and Grey ships Red's too (simplest, least new code). OK?
2. **Strict fog timing.** Switching Blue to strict fog changes balance numbers (Blue stops seeing Red's ships for free). I propose building it now, leaving it off until step 8, then switching and re-recording. Or do you want the switch to wait for Phase 1, when the first real levels exist to judge it on?
3. **Sequencing.** OK to go ahead with step 1 (the audit, no game change) first and show you the result before steps 2–8, or approve the whole plan?
