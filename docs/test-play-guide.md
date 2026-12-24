# Divide & Conquer: Indo-Pacific — Test-Play Guide

## Open the game

- Open `divide-and-conquer.html` in a modern browser (Chrome, Edge, Safari or Firefox).
- Landscape, tablet (1024×768) or larger. Mouse + keyboard, or touch.
- Nothing to install. No internet needed.

## What is in this build

- **Three twelve-level campaigns** — Blue (the US with Taiwan and Japan), Red (the PLA), Grey (the never-built designs).
- **Grey is locked** until the Blue or Red campaign is won.
- **Level 12 is the shared final battle** in the Arctic at the Bering Strait, three-way.
- **The training range, the guided tutorial and the single-battle side briefing are retired** from this build. The code for them is kept in the file for a future free-play return after a campaign is won.

## Starting a campaign

1. Open the file. The start screen opens on **The campaigns: which team?**
2. Click **Blue Team** or **Red Team**.
3. The level list opens. Click a level's card to open its briefing.
4. Read the briefing; click **Take command** to drop into the mission.
5. The objectives card is up before the clock starts. Read it, click close, play.

## Controls

- **Left-click** a unit, a card or the sea to send things.
- **Right-click** or press **R** to send selected aircraft home (RTB).
- Keys: **W** sweep, **E** escort, **R** RTB, **T** all of type, **X** next idle, **H** hide panel, **F** focus, **Z** fit map, **C** centre on selection, **Space** pause, **?** display settings.
- Sides buttons: **Supercruise**, **Hold position**, **RTB**, **Sorties**, **Withdraw**.

## Sound

- Default **off**. Click the **🔈** button in the top-right bar to turn it on.
- It will play a short chime as confirmation.
- Sound covers: missile launches by class (short AAM, long AAM, cruise, ballistic, SAM, torpedo), ship hits, objective state changes, announcer squelch on toasts.
- Announcer voice-over is not in this build; procedural radio squelch stands in for it.

## Phase 7 balance

- `t39` 6-seed AI harness on L12 reads 25–40 % wins per side at Normal under the Blue-Red anti-leader alliance that breaks down once Grey falls to 4/7 command assets.
- Normal difficulty targets a close three-way. Easier and harder sliders shift the strength budgets.

## Phase 8 strategic sites

- Sites sit on the map as faint coloured rings with a label. Hold the circle with your forces for 15 min of game time to take the site; its colour turns to your side's.
- Four bonuses:
  - **Repair** — ships of the owning side within 50 nm heal 2 hp/hr.
  - **Resupply** — ships within 50 nm refill one anti-ship missile every 10 min.
  - **Picture** — your radars reach 20 % further for each owned site.
  - **Rearm** — bomber turnaround is 20 % shorter per owned site (capped at a 70 % speedup).
- Only one level ships with sites so far (B3 Island Shield: Pratas Port repair, Pratas Radar picture); more levels get sites in a designer pass.

## Phase 10 Global War

- The world layer (19 regions, strategic AI, auto-resolve) is scaffolded and persists in saves but is not yet linked from any menu.
- The AI-only test harness `tests/t40-gwar.mjs` runs it to a victor in under 200 turns; Red wins the seeded run in 8 turns.

## What a Phase 10 playtest will want next

Read this while you play; the notes feed back into the Phase 10 playtest pass that CLAUDE.md called out.

- Any level where the briefing undersells or oversells how the fight goes.
- Any wave that arrives too early to react to, or so late it does not matter.
- Any unit type that feels never-useful.
- Any camera framing that parks you on empty ocean (the Phase 7 action-box fix helps, but exceptions exist).
- Any button whose label does not match what it does.

## Tests

All green on the current build:

| Test | Result |
| --- | --- |
| t01 start screen | 18/18 |
| t05 save/export/import/load | 40/40 |
| t20 Grey levels 1–4 | 24/24 |
| t25 playing as Grey | 22/22 |
| t37 L12 elimination | 25/25 |
| t40 Global War scaffold | 5/5 |

t02 (tutorial) and t03 (training) are archived with a `.disabled` suffix since the paths they exercise are no longer in the product.
