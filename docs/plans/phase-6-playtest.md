# Phase 6 playtest (Gate 6)

The hand playtest that is Gate 6, as docs/plans/phase-6.md Step 12 lays out.
Run on a 1366×1024 tablet and a 1920×1080 computer. The gate is passed when
no blocking problem is found in either viewport.

Open `divide-and-conquer.html` in a browser. Nothing else is set up.

## Score each step

For each step below, note **OK** or write what went wrong. Three categories:

- **Block**: the step does not work, or something looks plainly broken
  (clipped text, chip wraps past two lines, a button labelled for the war
  inside a level, a medal drawn wrong, a briefing section missing).
- **Rough**: the step works but the designer wants it tightened in a
  follow-up (copy, spacing, pacing). Does not block the gate.
- **OK**: nothing to note.

Gate 6 passes when every step is **OK** or **Rough**, and nothing is
**Block**.

## 1. Opening screens

1. Open the game. The title reads **Divide & Conquer: Indo-Pacific**.
2. Tap each campaign chip (Blue, Red, Grey). Each shows its 12-level grid.
   The Grey Team is locked until Blue or Red has been won; the lock reads
   plainly.
3. Open the Armory from the Grey Team's page. The Armory opens on its
   first tab; no card wraps past two lines; a tap on any card opens its
   intel card and the drawing is in the team's colour.

## 2. Blue 1, seed 1 — briefing card and win path

1. On Blue's page, start Level 1 with seed 1. The briefing opens as a
   modal card with four sections:
   - **The objectives** (win and lose lines).
   - **Your forces** (Air, Early warning, Tankers, Support, Ships, Ground
     rows as the level has them, with the type breakdown).
   - **Reinforcements** (wave timetable: ETA · package; a choose-one wave
     lists both packages).
   - **Situation** (the one-paragraph `brief` text).
   The clock reads 00:00 and does not advance.
2. Tap **Begin**. The clock runs.
3. Play to a win. Pause at least twice to give orders.
4. The debrief opens. Its top strip has one, two or three medals
   (ribbon + disc + glyph), all in Blue's colour; each has a name and a
   one-line citation.
5. The objectives read **met** (the tick-bar fills green); the count table
   has the right numbers.

## 3. Blue 5, seed 2 — multiple wings, ace chevrons

1. Start B5 with seed 2.
2. Pause at 00:30. In the roster, find a group with aces (its `.cmt` line
   has a muted "▲×N" tail). Tap the chip: the Inspector names the picked
   unit with its chevron suffix (▲, ▲▲ or ▲▲▲) on your own aces.
3. Fly the level to a win. The debrief's medals strip looks right for the
   outcome.

## 4. Level 12s, hands-off

For each of **B12**, **R12** and **G12** at seed 1:

1. Start the level, Begin. No manual orders.
2. Watch for 20 minutes of game time.
3. The level finishes within about 7 to 15 game-hours (hands-off). Both
   sides accumulate kills; the first side to lose its last command asset
   starts a 20-minute last-stand clock, which the status strip shows.
4. No step error in the console. Before the end, open the pause menu and
   resume once.
5. The debrief opens with the level's result (won or lost) and medals.

## 5. Grey 1, 2 and 4 — softened, still hard

For each of **G1**, **G2** and **G4** at seed 1:

1. Open the briefing and confirm the softenings are reflected:
   - **G1**: the Situation says enemy fighters arrive at **2:00** (not
     1:30).
   - **G2**: Reinforcements shows the Blue escort as **1 × F-22**; the
     Red CAP round the KJ-500 as **2 × J-16**.
   - **G4**: no change in the briefing, but a dive and launch from the
     Komsomolets should not reveal her for more than 2 minutes.
2. Play each with a serious try. A win is not required for Gate 6 (the
   scripted-win assertion for G1/G2/G4 is deferred to Phase 7).

## 6. War flavour out of levels

Inside any level, confirm these are absent or relabelled:

- **Red player (start R1)**: with any selection, the a-dash slot does
  not read **Back to the plan**. With a SAM battery picked it still
  reads **Radar**.
- **Blue player (start B1)**: with fighters picked, the a-dash slot is
  absent (no **Supercruise**). The a-tank slot reads **Home · refuel &
  rearm**, not **Tanker · refuel**.

## 7. Chip-label fallback

In any level with a long group name (B12's Blue carriers are a good
test), the chip's title reads the short flag (e.g. *USS George
Washington (CVN-73)*) and hovering shows the full name in the tooltip.
No chip wraps past two lines.

## 8. Announcer cards

Through a 10-minute stretch of play, note that each toast card carries
its lead tag — **Threat**, **Contact**, **Objective** or **Loss** — in
the colour that already sorts the message. Hover a card: it stops its
countdown; move away and it dismisses after a few seconds.

## 9. Back to the menu

Close the debrief with **Back to the levels**. The team's grid shows,
with any Armory updates applied if the level was won.

---

## What to report

For each step, **OK / Rough / Block**, plus one line of what was seen if
not OK. Hand the whole page back; a follow-up pass in Phase 7 picks up
the **Rough** items.
