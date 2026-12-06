/* Divide And Conquer — the WZ-7 Xianglong (wz7)
 *
 * Added 6 Dec 2026. Load after forces-alaska.js.
 *
 * Red's high-altitude reconnaissance drone. The order of battle already listed it under the PLA Air
 * Force's drones with "no drawing yet"; this file gives it a unit record and a drawing, and fills in
 * that row.
 *
 * THE DRAWING IS CONSTRUCTED, NOT TRACED. Every other drawing in the pack is traced from a photo or
 * a plan. This one is built from the published dimensions (14.33 m long, 24.86 m span) and the shape
 * in CCTV's footage: the joined wing, the dorsal intake behind it and the twin canted fins. Replace
 * it with a traced outline when you have a plan to trace, and nothing else here needs to change.
 *
 * The planform is the point: the forward wing sweeps back from mid-fuselage, the rear wing sweeps
 * forward from the tail fins, and the two meet at the tip, leaving a diamond of open air between
 * them. The outline traces around that opening so it reads as a hole at any zoom.
 */
(function (root) {
  const F = root.FORCES;
  if (!F || !F.art) throw new Error('forces-wz7.js: load the pack in order; forces-balance.js first');
  if (F.art.wz7) return;                                            // already loaded

  const TIP = 12.43;            // half span
  F.art.wz7 = {
    kind: 'air', L: 14.33, len: 14.33, span: 24.86,
    half: [
      [7.165, 0.0], [7.05, 0.30], [6.78, 0.52], [6.30, 0.66], [5.40, 0.74], [4.20, 0.78],
      [2.30, 0.78],                                                 // forward wing root, leading edge
      [-3.20, TIP], [-3.95, TIP],                                   // out to the tip, across the joint
      [-1.55, 0.80],                                                // back along the forward wing's trailing edge
      [-3.40, 0.80], [-4.60, 0.86],                                 // along the fuselage to the rear wing
      [-4.35, TIP - 0.08], [-5.05, TIP - 0.08],                     // out along the rear wing, round its tip
      [-6.25, 1.02],                                                // back along the rear wing's trailing edge
      [-6.62, 0.98], [-6.95, 0.80], [-7.165, 0.46], [-7.165, 0.0]
    ],
    lines: [
      [[6.30, 0.0], [6.30, 0.60]],                                  // the nose sensor bay
      [[2.30, 0.62], [-1.55, 0.62]],                                // the forward wing's carry-through
      [[-4.60, 0.70], [-6.25, 0.70]]                                // the rear wing's carry-through
    ],
    parts: [
      // the dorsal intake and the engine behind the forward wing
      {k: 'nac', p: [[-0.30, 0.95], [-0.90, 1.08], [-3.10, 1.08], [-3.70, 0.95],
                     [-3.70, -0.95], [-3.10, -1.08], [-0.90, -1.08], [-0.30, -0.95]]},
      {k: 'dark', p: [[-0.42, 0.72], [-0.80, 0.82], [-1.90, 0.82], [-2.20, 0.72],
                      [-2.20, -0.72], [-1.90, -0.82], [-0.80, -0.82], [-0.42, -0.72]]},
      // the exhaust
      {k: 'dark', p: [[-6.62, 0.52], [-6.95, 0.42], [-7.10, 0.22], [-7.10, -0.22],
                      [-6.95, -0.42], [-6.62, -0.52]]},
      // the twin canted fins at the tail
      {k: 'fin', p: [[-4.95, 1.05], [-6.60, 1.95], [-6.95, 1.95], [-5.35, 1.05]]},
      {k: 'fin', p: [[-4.95, -1.05], [-6.60, -1.95], [-6.95, -1.95], [-5.35, -1.05]]},
      // the endplates where the two wings meet
      {k: 'fin', p: [[-3.20, TIP], [-5.05, TIP - 0.08], [-5.05, TIP + 0.22], [-3.20, TIP + 0.30]]},
      {k: 'fin', p: [[-3.20, -TIP], [-5.05, -TIP + 0.08], [-5.05, -TIP - 0.22], [-3.20, -TIP - 0.30]]},
      // the satellite link on the spine
      {k: 'dome', p: (() => {
        const p = [], cx = 4.60, r = 0.62;
        for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; p.push([cx + r * Math.cos(a), r * Math.sin(a) * 0.95]); }
        return p;
      })()}
    ],
    traced: 'Constructed for the game from the published dimensions (14.33 m long, 24.86 m span) and ' +
      'CCTV footage of the joined wing; not traced from a plan'
  };

  // ---- the unit (byId closes over a map built when the pack loaded, so wrap it, as forces-grey-team.js does)
  const unit = {
    id: 'wz7', book: 'new_wz7', name: 'WZ-7', full: 'Guizhou WZ-7 Xianglong (Soaring Dragon)',
    side: 'red', nation: 'China', kind: 'air',
    cls: 'High-altitude reconnaissance drone',
    role: 'Watches the sea from above the weather and passes what it finds to the Rocket Force and the bombers',
    status: 'In service; seen over the East China Sea and the Bashi Channel',
    dims: {len: 14.33, span: 24.86, h: 5.41},
    game: {spd: 400, cruise: 390, sc: 0, radius: 1300, ceil: 59000, rcs: 'large', radar: 170, agility: 0.4},
    load: [], gun: null,
    abil: [
      ['scout', 'Over-the-horizon eyes', 'What it sees, the DF-21D, the YJ-21 and the H-6Js can fire at.'],
      ['endurance', 'Ten hours up', 'It stays on station all level, as long as nothing shoots it down.'],
      ['fragile', 'Slow and seen', 'No weapons, no speed and a large return: a fighter that reaches it kills it.']
    ]
  };
  F.units.push(unit);
  const byId = F.byId;
  F.byId = id => byId(id) || (id === 'wz7' ? unit : undefined);

  // ---- fill in the row the order of battle already had
  const red = F.oob.teams.find(t => t.side === 'red');
  const plaaf = red && red.groups.find(g => g.id === 'r-plaaf');
  const drones = plaaf && plaaf.wings.find(w => w.name === 'Drones');
  const row = drones && drones.rows.find(r => r.name === 'WZ-7');
  if (row) {
    row.id = 'wz7';
    row.book = 'new_wz7';
    row.note = 'finds ships for the Rocket Force and the bombers';
  }
})(typeof window !== 'undefined' ? window : globalThis);
