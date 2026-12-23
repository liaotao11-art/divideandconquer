# Phase 6: C&C polish, open items and the final battle

Status: **approved 2026-12-23** — the designer locked in every decision (see §Decisions at the end). Decisions of 2026-12-22 (expand Phase 6 to cover every open item, and remove the 10:00 hardCap) are folded in.

Phase 6's gate (from the outline's Build plan) is one playtest on a tablet and a computer that finds no blocking problems. Everything below either feeds into that playtest or came from the Phase 5 open-items list the designer told me to clear before Phase 7.

Baseline: branch `claude/jolly-ride-042p8z`, tip `733c530`, Gate 5 passed (35 test files, 1,121 checks).

## The shape of the phase

Twelve steps. The first two are the designer's explicit 12/22 decisions and are the only ones that change gameplay for a battle already shipping. Steps 3–7 clear the open items from `docs/progress.md`'s "Next" list. Steps 8–11 are the original "C&C polish" of the outline. Step 12 is the hand playtest that is Gate 6.

Each step keeps the Phase 1 rules: `S.lv`-guard anything new so the war's golden traces hold, syntax-check after every edit, and run its named tests before committing.

### Step 1 — Remove the hardCap and make the final battle end on its own

The designer's instruction: the final battle must not end at 10:00. The 8:00 wave cutoff stays (it is in the outline). The last-stand clock (20 min after a side loses its last command asset) stays.

Changes in place (commit TBD):

1. **`L.hardCap` dropped** from `LEVELS.B12`, `LEVELS.R12`, `LEVELS.G12`, and the kill-ranking branch at the end of `stepObjectives`' `eliminate` case. The `eliminate` type keeps its two finish conditions: last-stand clock out, or no combat units and no pending waves.
2. **AI targeting of command assets (first pass):**
   - `stepVulture`: a 2.5× cmdAsset weight on hostile `cmdAsset` ships and air (carriers, Grey heavies). Ground-based cmdAssets (airfields, Rocket Force HQ) are still skipped here because `stepVulture` filters `groundUnit(t)` out — step 1a below picks them up.
   - `lvLead(side)` helper, gated to L12 only, returns the side ahead in kills. `stepVulture` weights its picks 1.5× heavier against the leader.
   - `stepLevelTlam` and `stepCj10`: sort their ground-target list so hostile `cmdAsset` sites fire first, then the usual priority. Both now use `hostile(u, t)` instead of hard-coded `side === 'red'`/`side === 'blue'` so Grey can both fire and be fired at.
3. **Tests updated.** `t37-eliminate`: the two old "hardCap ends the sim" assertions are replaced with "at t=600, eliminate is still open and the sim did not stop on a whistle"; the hands-off end-of-battle assertion is replaced with "runs 600 min cleanly with kills accumulating on all three sides, no errors" — a hands-off AI-only run does not need to reach a result in Phase 6 Step 1 (see the known gap below). `t14-levels` L12 tCap stays at 660.

**Known gap — carried into Step 1a.** In hands-off AI-only runs the three L12s do not currently reach an eliminate state inside 10 game-hours. The AI's vulture only fires at air and ship targets, so airfields fall only to AI-side TLAMs and CJ-10s (the player side does not auto-fire). Grey has no path to Blue or Red airfields at all. The outline's "finished with what is left" rule needs the deeper work in Step 1a, not more pacing knobs.

### Step 1a — Air-strike raid planning against command assets

Not in the first commit. Builds on Step 1:

1. **`cmdPlanHunt` / `stepRaidPlan` candidates.** When Red's raid planner picks a Blue high-value target in a level, add `cmdAsset` airfields alongside `S.cvn` / `S.cvns`. Mirror in Blue's `bcAirTask`. A Grey raid planner (today a stub) gets a lightweight version that picks the nearest hostile `cmdAsset` on its picture. Confirm each runs in a level first (`S.tutHold` turns some of the war's commands off).
2. **Post-cutoff commit.** After `L.waveCutoff` (8:00), each AI side orders every unarmed-heavy and every surviving fighter wing toward the nearest surviving hostile `cmdAsset`, bypassing the usual vulture avoid rules. Ships included, within their range. Matches the outline's "finished with what is left" clause and needs no new timer.
3. **AI-driven player-side switch.** A test-only `S.cfg.aiSide = true` runs the level AI against the player's own ships and air (no manual `pOrder` on them). Phase 7's balance pass needs this too (20 AI-only runs). Not shown in the UI.

Exit criterion for Step 1a: `t37`'s 600-min hands-off runs end on an eliminate under three seeds, no whistle needed.

Risk: these are the branches advisor flagged as "two-sided today". The migration in Step 6 may open them up as part of its work. Done in Step 1a first.

### Step 2 — The icebreaker escort and air cover

From the outline, §The final battle, "Their cover":

- Each icebreaker sails with a Type 052D destroyer and a Type 054A frigate close behind it in the lane, and a Type 093 searches under the ice ahead of them.
- J-16s from Anadyr and a KJ-500 patrol over the lanes while the icebreakers are in the ice.
- HQ-9B batteries in Chukotka cover the first stretch off the coast.
- Icebreaker hulls take twice a destroyer's hits to sink.
- Escorts come from Red's surface action groups; the icebreakers add no strength.

Work:

1. **Escort group** travelling with the icebreakers. The existing wave is `{at:180, units:{ARKTIKA:2}, from:'north', every:0, count:1, order:{at:'r_ice1'}, label:'Arktika icebreakers'}`. Extend it to also bring one Type 052D and one Type 054A per icebreaker, and one Type 093 ahead. All on the same `from:'north'` edge. Order them to station on the icebreakers; the destroyer and the frigate close behind in the lane, the sub a few nm ahead under the ice.
2. **Air cover.** A new recurring wave in B12/R12/G12: `{at:60, every:30, count:12, units:{FLK:2}, from:'anadyr', order:{kind:'cap', zone:'icelane'}, label:'Icelane CAP'}` and a one-shot KJ-500: `{at:60, units:{KJ500:1}, from:'anadyr', order:{kind:'orbit', at:'icelane-hub'}, label:'Icelane AEW'}`. A new `icelane` zone around the icebreaker lane corridor is added to each L12's `zones`.
3. **HQ-9B batteries in Chukotka.** Add two to each L12's `start.red`, at `[anadyr]` and `[provideniya]`, with `cmdAsset` false (they are not command assets themselves but defenders of them).
4. **Hull points.** `ARKTIKA` already has `hits:10` in the pack (per the outline, twice a destroyer's). Confirm once it is on the map.
5. **No strength budget change.** The escort ships are drawn from the existing `r-shandong`, `r-fujian`, `r-liaoning` SAG rosters (subtract one Type 052D and one Type 054A from one carrier group each), not added on top. If the designer prefers to leave the SAGs intact, the escort stays off-budget like the icebreakers themselves; the plan asks (see §Open questions).

Tests: a new `tests/t39-icelane.mjs` that `levelStart('B12')` and runs to 10:00, checking at least one 052D, 054A and 093 are on the map with Red at that time, the CAP flight is airborne by 2:00, and the KJ-500 is on station. `t37` eliminate still passes under the new 180-min cap. `t14` for L12 still green.

### Step 3 — Text truncation audit

The designer's note: anywhere text is cut off with "...", show it in full. Today's eviction CSS is on `.rtab` and `.aar-tabs button` only; the inspector (`#insp .ih`) and the chip (`.chip .cid`/`.cmt`) wrap instead of truncate. Walk through the UI at both 1366×1024 and 1920×1080 and catch what wraps badly or clips.

Work:

1. **Inspector header** (`#i-name`, `#i-sub`) — full ship-group name now fits at 1920, but at 1366 it may push the "min" button off the right. Allow the name to wrap to two lines, not three; truncate only the sub-line and only with a tooltip.
2. **Chip labels** in the roster. "Carrier Strike Group 5" wraps to two lines at the narrow (190px) rail; "Habakkuk super carrier group" and "Ulyanovsk carrier strike group" wrap to three. Shorten only the longest to its oobName's `flag` (e.g. "USS George Washington (CVN-73)") when the full name would wrap past two lines; the full name stays in the chip's `title` attribute (and in the inspector header, which is where the user asked for it).
3. **Objectives card** (`#objp`) — some lose lines over-wrap on the narrow screen; tighten the copy, not the layout.
4. **Debrief** (`.aar-tabs` buttons) — keep ellipsis here on purpose (the buttons are a tight strip), but expand the four section titles (Outcome, Losses, Expenditure, Timeline) are short enough already.

Tests: `tests/t40-ui-widths.mjs` (new, Playwright) opens each campaign start screen, a level in progress and the debrief at both viewports, screenshots the chips and inspector, and asserts that no `.chip .cid` has clientHeight > 2 × line-height (except when carrying a `wide`). Screenshots saved under `tests/screens/` for the hand playtest.

### Step 4 — Grey levels G1, G2 and G4 winnable

Open question answered on 13 Dec, deferred to Phase 7; the designer's 12/22 decision moves it here. Use the proposals from `docs/progress.md` (soften the placeholders, not the outline's numbers):

- **G1 Lights Out.** Enemy fighters arrive at 2:00 instead of 1:30. Keep the 4-a-side waves. Grey's eight Mirage 4000s should down 3–5 radar aircraft before the fighters arrive, then still have some left for the lose-none check.
- **G2 Tanker Hunt.** One F-22 and two J-16s as escorts, instead of two F-22s and four J-16s. The KJ-500 arrives at the same time. Six Grey aircraft need to make it off the map — the softened escort leaves enough breathing room.
- **G4 First Blood.** Keep the Komsomolets shallow for 2 minutes after firing instead of 4 (`SUB_UP` is now a placeholder; drop to 2 for levels, keep 4 for the war). The hunt still finds her sometimes; the player at the helm can escape more reliably.

Hands-off runs should win each of G1, G2, G4 in at least two of three seeds. If not, iterate before committing.

Tests: extend `tests/t20-grey-levels.mjs` to assert a win on G1, G2, G4 at seeds 1, 2 and 3 (currently G3 only). `t14` still passes for every other level.

### Step 5 — War-flavoured buttons out of the levels

Open-item list: "Red's action buttons (Back to the plan and others), Blue's Supercruise/Tanker buttons." The buttons apply outside levels too, so they are not just removed in a level — they are hidden with `S.lv` and the action's tie to the war's command tree.

Work:

1. **Hide "Back to the plan"** when `S.lv` is set. The plan does not exist in a level; the sweep/escort/CAP orders the player already has cover the use cases.
2. **Hide "Supercruise" and "Tanker refuel"** in a level unless the selected aircraft's squadron has a Falcon Sweep-style war order (none do, in a level). Blue's air wing in a level uses the generic order buttons.
3. **Japan and Taiwan NPCs.** A tap on `hit.T.jp` in a level opens their info card but does not add them to the selection, because the player does not command them in the Blue campaign either. Wording: "Japan's own command" / "Taiwan's own command" with no action buttons.

Tests: `tests/t18-sidebar` and `tests/t15-level-ui` extended with: no "Back to the plan" DOM node exists in a level; a tap on an F-15J (jp) shows an info card and the `#actions` panel stays empty.

### Step 6 — Finish the three-sided migration

The audit lists `stepShip`, `stepHVA`, `stepAew`, `stepSub`, `stepBlueCmd`, `stepJASDF` as still two-sided. The three-way soak (`t11`) passes today, so nothing breaks; but a Grey unit can still reach two-sided branches that read "not blue" as "red". Walk each per the audit file and convert to `hostile(a, b)`, `doctrineOf` and the per-side registries.

Work:

1. **`stepShip`.** Ship sensing and SM/HHQ selection use `S.airOf.red` / `S.airOf.blue` — move to `S.airOf[foeSide]` through `foeList(u)`.
2. **`stepHVA`.** HVA (tanker, radar plane) threat check uses `foesOf('blue')`; already three-way-ready but hard-coded for Blue. Make it `foesOf(u.side)`.
3. **`stepAew`.** The E-767/E-2D/E-3/KJ-500/KJ-600 picture drop uses `S.pic.blue`; move to `S.pic[u.side]`.
4. **`stepSub`.** Torpedo target list through `foeList(u)`.
5. **`stepBlueCmd`.** Rename (confusingly it already handles any side); the function body uses `S.cfg.side === 'blue'` in a few places. Change to `S.cfg.side` and the picker.
6. **`stepJASDF`.** Japan's AI reads "Red" to decide whom to engage. Change to "Blue's foes except Japan".

Risk: `t07` golden traces. Every edit guarded by `foesOf(u.side).length > 1 ? ... : <old path>` or by `S.lv` where the war's two-sided path matters.

Tests: `t07`, `t11`, `t14` all still pass; `t24` (vulture, three-way) extended with a Grey-only scenario where an AEW is the only hostile and is shot down.

### Step 7 — Veteran rank numbers

Open question of 13 Dec, flagged as placeholders. The designer's 12/22 decision brings this forward. I'll propose values and wait for the OK; the plan does not change them.

Proposal:

| Rank      | Kills to earn | Hit-chance | Shot-against | Turnaround |
| --------- | ------------- | ---------- | ------------ | ---------- |
| Veteran   | **3**         | +6 %       | −6 %         | ×0.92      |
| Elite     | **7**         | +12 %      | −12 %        | ×0.84      |
| Heroic    | **12**        | +20 %      | −20 %        | ×0.75      |

Why the changes from 2/5/9 and 8/16/25 / 7/14/22 / 0.9/0.8/0.7:

- **Kills higher** because today the first Veteran shows up in B1 at about 10 minutes and the player ends with half the wing elite. Raise the bar; keep Heroic hard-earned.
- **Percentages lower** because at +25% Heroic a jet with four jets ahead of it still wins. The numbers above are closer to real training multipliers (Rowland's RAND study has Vietnam aces at +10–15% per sortie).
- **Turnaround tighter** because the current ×0.7 lets Heroics outpace deck cycles; ×0.75 is still rewarding.

Not changed in Phase 6 (Phase 7's balance pass can tune further): each kill is one credit, shared kills are not split, ranks shown only for your own side.

Tests: `t31-veterans` asserts the new numbers. `t04`-soak kill totals move; re-record `t07` only if the war's traces shift (shouldn't, veterancy was in `t07` since Phase 4 step 4).

### Step 8 — Ranks on the inspector and roster

Today only `inspOne` reads `rankOf(u)`. Phase 6's polish work:

1. **Inspector chip** already shows the rank word; add a chevron glyph (▲, ▲▲, ▲▲▲) alongside the name for your own side.
2. **Roster chip** (`.chip .cid`): when a group has any aces, append a muted "▲×N" (N highest-ranked in the group) at the right.
3. **On-plot label.** A tiny chevron after the callsign on the map for your own-side veterans (`drawAircraftLabel`). Keeps the three-rank system at a glance. **Per the outline**: "chevrons on your aces".

Tests: `t29-air-zoom` extended for a seeded jet with 3 kills — asserts the chevron is drawn at zooms where the label is drawn.

### Step 9 — Medals at the end of a level

At the top of the debrief, a short strip of at most three medals, each with its own drawn image, a name and a one-line citation. Pull the award rules from `S.cas` and the objective stats:

- **Ace of the battle** — your side's highest-kill pilot (≥3 kills).
- **Perfect objective** — every win objective met with no unit of the kind the objective protects lost.
- **No losses** — your side lost no unit at all.
- **Deep strike** — a sortie that hit a `cmdAsset` and returned.
- **Clean sweep** — none of your carriers took a hit (CSG levels only).

Pick at most three, prioritised in the order listed. A loss gives none; the debrief still runs.

**The medal art.** Each medal is drawn in the game's own canvas style, in the player's team colour (`FORCES.TEAMS[side].color`), and inlined as an SVG string so no network fetch, binary blob or asset directory is needed. A medal is a ribbon on top and a disc or a star below, both at 56×72 px. The five shapes:

- **Ace of the battle** — a five-pointed star inside a laurel wreath.
- **Perfect objective** — a disc with a centered bullseye of three concentric rings.
- **No losses** — a disc with a shield silhouette and a check mark across it.
- **Deep strike** — a disc with an arrow striking a bull's-eye off-centre.
- **Clean sweep** — a disc with an anchor inside a wreath.

A small `medalArt(kind, side)` helper returns the SVG; `aarHtml` renders the strip. Drawing follows the same rules as the unit pack (one colour a side; ink / panel / rule palette for the background disc), so the medal looks like it belongs in the game. The five shapes use only straight lines, arcs and the existing canvas 2D helpers — no bitmaps.

Tests: `t06-end-debrief` extended with assertions on the medals strip for a Blue 1 win (the right medal shapes, the right names, the player's team colour). Screenshots of all five medals in each team's colour saved under `tests/screens/medals/` for the hand playtest.

### Step 10 — Briefing cards before a level starts

Replace today's one-paragraph `brief:` dump with a card:

- Title bar: level name, region chip, difficulty.
- Section 1 — Objectives. Win and lose lines, one per objective.
- Section 2 — Your forces. Pulled from `start[player]` and `FORCES.oobRoster`.
- Section 3 — Reinforcements. The wave timetable from `waves[player]` scaled by difficulty.
- Section 4 — Tone. The existing one-paragraph `brief:` text, unchanged.

A "Begin" button at the bottom closes the card. The player can pause and reopen it. The computer's strength budget is not shown (per `fog:'strict'`); only "Red has three carriers at Anadyr" level of vagueness.

Tests: `t15-level-ui` extended with: the card renders at B1/B5/R5/G5/B12 at both viewports.

### Step 11 — Text announcer

Group `say()` lines into announcer cards by kind:

- **Threat.** Inbound missiles, hostile raid inbound.
- **Contact.** First sighting of a new type, radar trips.
- **Objective.** Objective met / failed / clock warning.
- **Loss.** Your unit down; enemy unit down (the latter muted).

Each card auto-dismisses after 8 seconds unless the player hovers. The log still carries every line — the cards are a filter on top. `t04`/`t07` message counts preserved (the cards are a presentation layer, `say.last` unchanged).

Tests: `t04` message count unchanged; `t17` (if it exists; check) stays green.

### Step 12 — Hand playtest (Gate 6)

Write `docs/plans/phase-6-playtest.md`, a script the designer runs on a 1366×1024 tablet and a 1920×1080 computer:

- Open the game, campaign menu, Armory each pane.
- Start B1 with seed 1; follow the briefing card; play to win.
- Start B5; pause, give orders; play to win.
- Start B12; let it run hands-off for 20 min of game time; check the elimination clock runs; resume play.
- Start R12; same.
- Start G12; same.
- End-of-level debrief on each: medals strip, timeline, casualties.

Each step lists what should look right (chip lays out, chevrons show, intel card reads full), what should sound right (no stale "Back to the plan" button), and what should finish correctly (`S.over`, result card, Armory updated).

The gate is passed when the designer says no blocking problems. No automated test; the playtest is the gate.

## What ships at the end of Phase 6

- All three L12s end on their own, with AI that goes after command assets and leans toward the leader.
- The icebreakers sail with their proper cover.
- No text clips anywhere the designer plays.
- Grey levels 1, 2 and 4 are winnable at Normal.
- The levels' UI has no war-only buttons.
- The three-sided core covers all unit types.
- Veterancy numbers are the designer-approved values.
- The player sees rank chevrons on their aces, in the inspector, on the roster, and on the plot.
- Each level ends with medals and starts with a briefing card.
- One hand playtest passed on tablet and computer.

Gate 6: the playtest. Full suite runs once more.

## Decisions (locked 2026-12-23)

1. **Leader bias (Step 1):** 1.5×.
2. **Icebreaker escorts (Step 2):** Option A — pull one Type 052D and one Type 054A from each of r-shandong, r-fujian, r-liaoning, and one Type 093 from the group that has one to spare. Red's totals do not grow.
3. **Chip label fallback (Step 3):** Option A — if the full group name would wrap past two lines, show the oob `flag` (e.g. "USS George Washington (CVN-73)", "Habakkuk (CVN)"). Full name stays in the tooltip and in the inspector.
4. **Grey level softenings (Step 4):** all three — G1 fighters at 2:00, G2 escorts cut to one F-22 and two J-16s, G4 `SUB_UP` cut from 4 to 2 minutes (levels only; the war keeps 4).
5. **Veteran numbers (Step 7):** **3 / 7 / 12** kills for Veteran / Elite / Heroic; bonuses **+6 / +12 / +20 %** hit chance, **−6 / −12 / −20 %** against; turnaround ×**0.92 / 0.84 / 0.75**.
6. **Briefing card (Step 10):** modal, holds the clock until the player clicks Begin.
7. **Announcer (Step 11):** cards replace the toast line entirely.
8. **Review pacing:** four review points —
   - **Group 1 (Steps 1 + 2):** L12 polish — hardCap removal, cmdAsset AI, icebreaker cover.
   - **Group 2 (Steps 3–7):** open items — truncation, Grey level softenings, war-flavoured UI out, three-sided migration, veteran numbers.
   - **Group 3 (Steps 8–11):** C&C polish — rank chevrons, medals, briefing cards, announcer.
   - **Group 4 (Step 12):** hand playtest and Gate 6.

## Test plan

Each step runs its own tests before commit. At the end of the phase, one full run of `tests/run-all.mjs --fast` (expected ~30 min) plus a re-record of `t07` if any war path moved (should not, if the S.lv guards hold).

Key tests touched:

- `t04` soaks — Step 7 (veterancy numbers), Step 11 (announcer).
- `t06` end-debrief — Step 9 (medals).
- `t07` golden — none, if guards hold; re-record only if they don't.
- `t11` three-way soak — Step 6 (three-sided migration).
- `t14` levels — Steps 1, 2, 4 (L12 and Grey levels).
- `t15` level screens — Step 5 (war buttons out), Step 10 (briefing cards).
- `t18` sidebar — Step 5.
- `t20` Grey levels — Step 4 (G1/G2/G4 wins).
- `t29` air zoom — Step 8 (chevrons on the plot).
- `t31` veterans — Step 7.
- `t37` eliminate — Step 1 (hardCap drop, new 180-min cap check).
- **New:** `t39-icelane` (Step 2), `t40-ui-widths` (Step 3), extensions to `t24-vulture` (Step 6) and `t26-strike-groups` / `t27-grey-screens` (Step 3).

Risks: Step 6 (three-sided migration) is the most likely to move a trace. Do each migration in its own commit; re-run `t07` after each. Step 11 (announcer) risks message-count drift in `t04`/`t07`; do the presentation layer separately from the log.
