# Demos

Working prototypes the designer has tried and approved. The rules they show are written into the outline
(`docs/divide-and-conquer-outline.md`): "Seeing aircraft at every zoom", "Seeing missiles at every zoom" and
"The Grey Team air group's formation", with its "The wings, and flying in formation". **The outline is the source of
truth; a demo shows one way to build it.** Reuse its ideas and code where they fit the game, but don't copy its
stand-in values into the game (see below).

## `air-and-missile-zoom-demo.html`

One self-contained page: open it in a browser. A Grey CL-1201 strike group south of Guam, a Grey ship group and a Grey
EA-6B pair, and small Blue and Red groups, on a Marianas map.

What it shows:

- **Two zoom levels:** true-size drawings close in (×2.8 bigger than life), and below 10 px one shape per flight for
  its kind of aircraft, hollow for drones, with a count and a heading line. Nothing merges: crowded shapes step apart,
  with a line back to where each flight really is.
- **Intel cards:** tap any shape or drawing for its card, built from the pack's record for that type. Your own units'
  cards hold their orders; an enemy's card has none.
- **The shape key,** bottom left, including the unknown shape.
- **The air group's formation:** every slot from the outline's table, kept through turns, with the 1.4× spread.
- **Wings aboard their motherships:** the fighters and drones start aboard; any of the group's cards has
  **Fly in formation** and **Recover wings**.
- **Missiles at every zoom:** true-size drawings, marks by type, 30-second trails, merged salvos with counts, dashed
  lines with time to impact for your own salvos, and the inbound ring and announcer line for salvos at you.
- **Orders:** tap one of your units, then tap the sea to send its group there; Follow; time at ×1 to ×60.

Where to look (search for the names; the page's own script is the one after the pack's):

| What | Names |
| --- | --- |
| Zoom level, threshold and drawing size | `st.thr`, `st.size`, `tinfo`, `sprite`, `drawAir`, `render` |
| Shapes | `KINDS`, `KIND_OF`, `DRONE`, `UNKNOWN`, `shapeR`, `shapePath`, `drawShape`, `shapeCanvas` |
| Shapes stepping apart, counts and heading lines | `spread`, `drawMark` |
| Intel cards and the shape key | `showCard`, `RCS`, `wname`, the `keyGrid` block |
| Formation slots | `FINGER`, `VIC`, `at`, `flip`, `FORM`, `layout`, and the slot loop in `step` |
| Wings and their motherships | `DRONES`, `CL`, `stow`, `unstow`, `QUEUE`, `formUp`, `recoverWings`, `newHome`, `wingState` |
| Missiles | `MSLS`, `MDEF`, `launch`, `stepMissiles`, `drawMissiles`, `glyph`, `salvo`; Falcon Sweep's `MSL` and `drawMsl`, copied in |
| Orders | `order`, `steer`, `fly`, `ordersHtml`, `tap` |

Stand-ins that are **not** game rules:

- Fog of war is off, so every aircraft and missile shows, every card is complete, and the unknown shape appears only in
  the key. In the game, what your sensors haven't identified shows as unknown (the outline says how).
- Every ship shows one plain hull, and there are no land units or sites. The outline's "Ship, land and site markers" gives each ship type, land unit and site its own marker.
- `KIND_OF` and `DRONE` are written out by hand for the demo's types. In the game, take each type's kind from its role
  in `TYPE` and the pack, as the outline's shape table says.
- Ships shoot down missiles within 90 km and lasers within 20 km, and missiles fly straight: placeholders for the game's
  own `SHIP_AD`, `WPN` and missile flight.
- Joining speeds (`WING_V`), hit counts (`HITS`) and the 450-knot group speed: use the game's `TYPE` and pack values.
- The pack code inlined in the page is a snapshot of five pack files. Don't edit it here; the pack lives in `src/pack/`.
