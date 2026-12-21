# Phase 6 handoff — read first when the session resumes

This file is the fast path back into context. **Read it in full before any tool call** on the resume turn. It is dense on purpose, so later searches and re-reads are rarely needed.

## State at pause

- **Date paused:** 2026-12-21. **Scheduled resume:** 2026-12-27 09:00 America/Chicago (trigger `trig_01PRXEH7utYU2UJaeLE87a93`).
- **Branch:** `claude/jolly-ride-042p8z` on `liaotao11-art/divideandconquer`.
- **Tip commit:** `006858a` — "Intel card: show the full strike-group name on a ship's inspector".
- **Last gate passed:** Gate 5 (Phase 5, Content complete). Local tag `gate-5` on `d82ea51`. Remote tag push is refused by the git proxy, so the gate is the branch state at that commit plus the two cleanup commits after it.
- **Full suite last run (fast mode, 40-min soaks):** 35 test files green, 1,121 checks pass.
  - Command: `node tests/run-all.mjs --fast`
  - Longest test: `t14` (268 checks, every level B1–B12 / R1–R12 / G1–G12 hands-off) at ~24 min. Plan ~30 min wall time for one full pass.
- **Working tree:** clean. No stashes.

## What Phase 6 is

From the outline's Build plan table:

> **6. C&C polish** — Ranks, announcer, medals, briefing cards. **Gate:** a playtest on a tablet and a computer finds no blocking problems.

The outline sketches but doesn't fully spec Phase 6; its detail is spread across §"What makes it feel like Command & Conquer", §"Veterancy", §"Three-way fights", and the campaign/level sections. The designer will drive the scope — do **not** invent features.

## Proposed Phase 6 steps (draft only — the designer approves them)

Write `docs/plans/phase-6.md` with these as a starting proposal. None of this is settled until the designer says so.

1. **Ranks on the inspector and roster.** Veteran, Elite, Heroic chevrons shown where the player can see their own aces (`u.vmap` / `rankOf`). Currently only `inspOne` references `rankOf`; audit `levelRoster`, `levelGroup` chip, and the on-plot label so a veteran reads on sight.
2. **Medals / badges at the end of a level.** On a win, show a short run of badges in the debrief: ace-of-the-day, most sunk, fewest lost, perfect objective, etc. Pull from `S.cas`, `casualtyHtml`, and `objTick`. Keep it to two or three badges, text only.
3. **Briefing cards before a level starts.** The current briefing is one paragraph in `LEVELS[*].brief`. Replace with a card: title, region (map chip), objectives, forces summary (from `FORCES.oobRoster` and the level's `start`), reinforcement timetable (from `waves` scaled by difficulty), and a short "tone" paragraph. Keep the one-paragraph brief as the tone paragraph.
4. **Text announcer, structured.** Today's `say()` dumps lines; collect them as toast cards with a kind (`good`/`bad`/`red`/`hi`) and a short icon. Group the "first contact" / "wave inbound" / "objective met" family. Preserve `t17`/`t04`/`t07` message counts — the tests assert on message text and count.
5. **Intel card polish.** The 12/21 fix (`006858a`) gave carriers and escorts their full strike-group name. Open items:
   - Confirm the Grey Team's chip labels (Habakkuk super carrier group, Ulyanovsk carrier strike groups 1–3, CL-1201 strike groups 1–3) show their full names; `t26` and `t27` are the places to add checks.
   - For the player's own aircraft, the sub-line already has squadron (`VFA`, `NSQ`, `RSQ`, `BSQ`) — spot-check that ranks (`rankOf`) and veteran chevron appear alongside.
6. **Hand playtest.** Write a short script the designer runs by hand on a 1366×1024 tablet and 1920×1080 computer: a seeded run through B1, B5, B12, R12, G12, plus Armory and debrief. Tell them exactly what to click and what should look right.

Gate 6: hand playtest finds no blocking problems.

## Codebase quick-reference (search patterns, not line numbers — line numbers drift)

### Where things live

- **State and loop:** `S`, `cfg`, `FIXED`, `CAMP`, `frame`, `frameBody`, `step`, `stepBody`, `draw`, `hud`, `newGame`, `addUnit`.
- **Levels:** `const LEVELS =`, `levelStart`, `levelPlace`, `levelPlaceGroup`, `levelWave`, `levelGroup`, `lvDef`, `lvPoint`, `wavePlan`, `wavePkg`, `wavePick`, `waveWhere`, `stepWaves`, `stepObjectives`, `levelRoster`, `waveTableHtml`.
- **Inspector / HUD:** `inspName`, `inspUnit`, `inspType`, `inspDoing`, `inspTick`, `inspOne`, `inspMany`, `inspFoe`, `intelHeader`, `intelTick`, `armoryCard`, `armoryHtml`, `armoryOpen`.
- **Chip CSS:** `.chip`, `.chip .cid`, `.chip .cmt`, `#roster`. Only ellipsis is on `.rtab` and `.aar-tabs button`.
- **Ships / groups:** `shipName`, `nameOf`, `WINGS`, `wingOf`, `S.cvns`, `S.cvrs`, `S.cvgs`, `S.lv.grp`, `u.lvGrp`.
- **Veterancy:** `rankOf`, `RANK_NAME`, `RANK_KILLS`, `PROG[team].fielded`, `S.vmap`.
- **Pack / orders of battle:** `FORCES.oob`, `FORCES.byId`, `FORCES.oobRoster`, `FORCES.oobStrength`, `FORCES.TEAMS`, `FORCES.upgrade`, `FORCES.oldLoads`, `GREY_GROUP_NM`, `oobGroup`, `oobName`.
- **Objective types already shipped:** `holdAir`, `killCount`, `protect`, `unitsLost`, `protectUntil`, `shootDown*`, `downCount`, `sinkCount`, `loseNone`, `escape`, `attrition`, `undamaged`, `sinkN`, `sinkTag`, `subsLost`, `sinkEach`, `reach`, `destroyTarget`, `damage`, `landTroops`, `denyTroops`, `eliminate`. Compound: `{all:[{...}, {...}]}`.
- **Debrief:** `checkEnd`, `endGame`, `battleResult`, `aarHtml`, `casualtyHtml`, `objHtml`, `objTick`, `RV`, `pair`, `SHIP_CREW`, `TOLL`.
- **Messages:** `say`, `sayMine`, `sayBlue`, `note`, `toast`, `brief` (truncates at 120 chars for log).
- **Arctic L12 specifics:** `S.iceLanes`, `S.ashore[side]`, `onIcePoly`, `onIce`, `inLane`, `cmdAsset`, `L.waveCutoff` (480), `L.hardCap` (600), `S.lv.lastStand[side]`.

### Rules that bite

- **Never read the whole game file.** Always `rg -n "name"` and read a tight line range. It's ~30,900 lines now.
- **After every HTML edit:** `node tools/check.mjs`.
- **Golden traces (`t07`).** Phase 6 touches HUD/announcer/debrief; the war itself must stay byte-identical. The war never sees `S.lv`, so changes guarded on `S.lv` are safe. Any change outside that guard needs a golden re-record and the designer's OK.
- **Chip labels for CSGs are already full names.** `levelPlace` passes `oobName(e.group)` for `form:'csg'`, which returns "Carrier Strike Group 5" from `FORCES.oob`. Level definitions' `label:'CSG 5'` are ignored for csg form.
- **Inspector for a carrier in a level** now returns "George Washington (Carrier Strike Group 5)" (`inspName` ship branch, 12/21 fix). Outside a level it still returns "George Washington (CVN-73)".
- **Attribution lines on commits** are fixed (see the top of CLAUDE-session reminders). Do NOT put the model name in any committed file — chat only.
- **Branch push works, tag push is refused by the proxy.** Don't fight it; keep the tag local and note the tip commit.
- **Russian icebreakers spawn from `from:'north'`**, not `'west'` — the west edge is Siberia's coast.
- **A level's landing ships only move if `planWaves()` is called.** `stepBody` runs it under `if(S.lv && landOn()) planWaves();`. Don't remove that guard.

### Test commands (copy-paste)

```bash
node tools/check.mjs
node tests/run-all.mjs --fast     # ~30 min, fast mode: 40-min soaks
node tests/t07-golden.mjs         # ~2 min, war unchanged
node tests/t14-levels.mjs         # ~24 min, all 36 levels
node tests/t15-level-ui.mjs       # ~24 s, level screens
node tests/t31-veterans.mjs       # 44 checks, veterancy
node tests/t36-invasion.mjs       # 21 checks, L11 invasion mechanics
node tests/t37-eliminate.mjs      # 22 checks, L12 final-battle mechanics
node tests/t38-group-labels.mjs   # 8 checks, the 12/21 intel-card fix
```

For a Phase 6 edit, the sensible minimum before a commit is:
`tools/check.mjs` + the test(s) covering the touched area + `t07-golden` + `t15-level-ui` + whichever `tN` your edit is closest to.

### How a level is started in a test

```js
const { page, errors } = await openGame(browser, { seed: 1 });
await page.evaluate(() => { levelStart('B1'); });   // levelStart, NOT startLevel
await page.waitForFunction(() => S && S.lv);
await run(page, 60);   // 60 minutes of game time
```

## Open questions for the designer at resume

Draft the plan with these marked "to confirm" and wait for an answer before building:

1. Scope of **medals**: one at end-of-level, or running during a level too? Which conditions? (Ace-of-the-day, perfect objective, no losses, most sunk, saved a carrier under missile fire.)
2. **Briefing card** layout: side pane before the level starts, or a full screen that the player dismisses? Can it show the opponent's strength budget, or is that fog?
3. **Rank display on the plot**: a tiny chevron next to the aircraft label, or only in the inspector? (The outline says "chevrons on your aces", location unspecified.)
4. **Announcer grouping**: keep today's single-line `say()` log alongside the structured toasts, or route everything through the new toast cards?
5. **Grey Team own-side rank carry**: rank carries for the player's side only (12/13 decision). Confirmed for Grey too?
6. **Intel-card parent-group text for Red carriers**: user's 12/21 example was Blue. Red's "Shandong carrier group" in the inspector header too, same format?

## Things not to do on the resume turn

- Don't run `tests/run-all.mjs --fast` first thing. One pass costs ~30 min; only run it when there's an edit to validate.
- Don't read `reference/Operation_Falcon_Sweep.html` or the whole `divide-and-conquer.html`. CLAUDE.md forbids the first; the second is 30k+ lines.
- Don't edit a pack file by hand. All pack edits go through `tools/inline-pack.mjs`.
- Don't push tags to remote. Keep them local.
- Don't open a PR. The designer hasn't asked for one.

## First tool calls on the resume turn

1. `Read docs/plans/phase-6-prep.md` (this file) — one pass only.
2. `cat` the last 80 lines of `docs/progress.md` to see what shipped on 12/21.
3. Draft `docs/plans/phase-6.md` from the "Proposed Phase 6 steps" section above.
4. Post it to the designer and wait for OK.
