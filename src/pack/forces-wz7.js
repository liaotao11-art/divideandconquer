/* Divide & Conquer: Indo-Pacific — the WZ-7 Xianglong (wz7)
 *
 * Added 6 Dec 2026; drawing traced the same day. Load after forces-alaska.js.
 *
 * Red's high-altitude reconnaissance drone. The order of battle already listed it under the PLA Air
 * Force's drones with "no drawing yet"; this file gives it a unit record and a drawing, and fills in
 * that row.
 *
 * The drawing is traced from Ted's plan view. The forward wing sweeps back from the fuselage to the
 * tip; the rear wing sweeps forward from the tail and meets the forward wing's trailing edge about
 * two-thirds of the way out, where a small vertical fin stands. The outline runs round the opening
 * between the two wings, along the forward wing's trailing edge, so it reads as open air at any zoom.
 */
(function (root) {
  const F = root.FORCES;
  if (!F || !F.art) throw new Error('forces-wz7.js: load the pack in order; forces-balance.js first');
  if (F.art.wz7) return;                                            // already loaded

  F.art.wz7 = {"kind":"air","L":14.33,"len":14.33,"span":24.86,"half":[[7.165,0.0],[6.821,0.364],[5.619,0.711],[2.388,0.78],[1.564,1.37],[-3.729,11.771],[-4.347,12.43],[-4.828,12.43],[-2.388,6.605],[-2.388,6.432],[-1.976,5.53],[-0.258,1.404],[-0.292,0.919],[-0.395,0.78],[-0.945,0.78],[-1.048,0.884],[-1.632,0.884],[-1.735,0.78],[-3.419,0.815],[-2.079,5.426],[-1.976,5.53],[-2.388,6.432],[-3.591,6.432],[-3.935,6.328],[-2.973,6.154],[-4.931,0.745],[-6.065,2.444],[-7.165,2.444],[-6.821,0.0]],"lines":[[[-3.144,0.763],[-4.897,0.763]],[[-4.897,0.364],[-6.615,0.364]],[[-0.395,0.763],[2.079,0.763]]],"parts":[{"k":"panel","p":[[5.103,0.537],[4.657,0.511],[4.255,0.435],[3.935,0.316],[3.73,0.166],[3.66,0.0],[3.73,-0.166],[3.935,-0.316],[4.255,-0.435],[4.657,-0.511],[5.103,-0.537],[5.549,-0.511],[5.951,-0.435],[6.271,-0.316],[6.476,-0.166],[6.546,0.0],[6.476,0.166],[6.271,0.316],[5.951,0.435],[5.549,0.511]]},{"k":"nac","p":[[-0.67,0.503],[-1.357,0.52],[-3.763,0.503],[-5.481,0.416],[-6.718,0.364],[-6.718,-0.364],[-5.481,-0.416],[-3.763,-0.503],[-1.357,-0.52],[-0.67,-0.503]]},{"k":"dark","p":[[-0.773,0.416],[-0.837,0.396],[-0.894,0.337],[-0.94,0.245],[-0.969,0.129],[-0.979,0.0],[-0.969,-0.129],[-0.94,-0.245],[-0.894,-0.337],[-0.837,-0.396],[-0.773,-0.416],[-0.709,-0.396],[-0.652,-0.337],[-0.606,-0.245],[-0.577,-0.129],[-0.567,0.0],[-0.577,0.129],[-0.606,0.245],[-0.652,0.337],[-0.709,0.396]]},{"k":"dark","p":[[-6.615,0.312],[-6.821,0.312],[-6.821,-0.312],[-6.615,-0.312]]},{"k":"pod","p":[[-1.529,6.345],[-2.045,6.418],[-3.351,6.418],[-3.9,6.345],[-3.351,6.272],[-2.045,6.272]]},{"k":"pod","p":[[-1.529,-6.345],[-2.045,-6.418],[-3.351,-6.418],[-3.9,-6.345],[-3.351,-6.272],[-2.045,-6.272]]}],"traced":"Ted's top-down plan view, scaled to its 14.33 m length and the published 24.86 m span (the plan clips the wingtips at its frame); the nose radome checked against CCTV footage"};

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
