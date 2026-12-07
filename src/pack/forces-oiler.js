/* Divide & Conquer: Indo-Pacific — the John Lewis-class fleet oiler (johnlewis)
 *
 * Added 6 Dec 2026. Load after forces-icebreaker.js.
 *
 * Blue's supply ship, the US Navy's newest fleet replenishment oiler (T-AO-205), run by Military
 * Sealift Command. One sails with each carrier strike group. It refuels ships and aircraft and carries
 * some dry cargo; it is big, slow and armed only with crew-served guns, so it needs its escorts.
 *
 * Like Red's Type 901, it adds no strength points: its rows carry pts: 0, so the budgets stay at
 * Blue 1,447, Red 1,443, Grey 1,447.
 *
 * THE DRAWING IS A PLACEHOLDER, CONSTRUCTED, NOT TRACED: a tanker hull at the published 227 m by
 * 32.2 m, the replenishment kingposts along the cargo deck, the superstructure aft and a flight deck
 * at the stern. Replace it with a traced plan view; nothing else needs to change.
 *
 * Game values are starting estimates.
 */
(function (root) {
  const F = root.FORCES;
  if (!F || !F.art) throw new Error('forces-oiler.js: load the pack in order; forces-icebreaker.js first');
  if (F.art.johnlewis) return;                                      // already loaded

  const L = 227, H = 16.1;                                          // length, half-beam
  const half = [[113.5, 0], [112, 2.2], [108, 6.2], [101, 10.2], [92, 13.4], [80, 15.4], [66, H],
    [-90, H], [-100, 15.6], [-108, 14.4], [-113.5, 12.6], [-113.5, 0]];
  const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const parts = [
    {k: 'struct', p: [[96, -6], [100, -4], [100, 4], [96, 6], [90, 6], [90, -6]]},          // forecastle deckhouse
    {k: 'deck2', p: rect(-58, -96, -13, 13)},                                                 // the superstructure's base
    {k: 'struct', p: rect(-64, -92, -11, 11)},
    {k: 'island', p: rect(-66, -78, -12.5, 12.5)},                                            // the bridge, full width
    {k: 'bridge', p: rect(-65.4, -66, -11.5, 11.5)},
    {k: 'dark', p: rect(-84, -89, -2.2, 2.2)},                                                // the funnel
    {k: 'pad', p: [[-96, -11], [-96, 11], [-108, 11], [-112, 7], [-112, -7], [-108, -11]]}    // the flight deck
  ];
  // replenishment kingposts and their crossbars down the cargo deck
  for (const x of [52, 26, 0, -26]) {
    parts.push({k: 'bar', p: rect(x + 0.8, x - 0.8, -12, 12)});
    parts.push({k: 'hatch', p: rect(x + 1.6, x - 1.6, -13.4, -10.6)}, {k: 'hatch', p: rect(x + 1.6, x - 1.6, 10.6, 13.4)});
  }
  const lines = [[[80, 0], [-58, 0]], [[66, 9], [-58, 9]]];          // the cargo-deck pipe runs
  F.art.johnlewis = {kind: 'ship', L, len: L, beam: 2 * H, half, parts, lines, spots: [{c: [-103.5, 0], r: 5}],
    traced: 'Constructed placeholder at the published 227 m by 32.2 m; not traced'};

  const unit = {
    id: 'johnlewis', book: 'new_johnlewis', name: 'John Lewis class', full: 'John Lewis-class fleet replenishment oiler (T-AO-205)',
    side: 'blue', nation: 'United States', kind: 'ship',
    cls: 'Fleet replenishment oiler',
    role: 'Refuels the carrier strike group at sea, so its ships and aircraft stay in the fight',
    status: 'In service since 2022; six delivered by June 2026, 20 planned',
    dims: {len: 227, beam: 32.2},
    game: {spd: 20, cruise: 15, range: 'Long', radar: 25, hits: 6},
    load: [], gun: null,
    abil: [
      ['replenish', 'Underway replenishment', 'Ships of its strike group that come alongside refuel at sea instead of leaving the battle.'],
      ['unarmed', 'Crew-served guns only', 'It cannot defend itself against missiles or aircraft: keep it inside the escorts’ cover.'],
      ['helo', 'Flight deck', 'A helicopter can land on it to move stores around the group.']
    ]
  };
  F.units.push(unit);
  const byId = F.byId;
  F.byId = id => byId(id) || (id === 'johnlewis' ? unit : undefined);

  // one with each carrier strike group, outside the strength budget
  const blue = F.oob.teams.find(t => t.side === 'blue');
  (blue ? blue.groups : []).filter(g => /^b-csg/.test(g.id)).forEach(g => {
    if (!g.rows.some(r => r.id === 'johnlewis'))
      g.rows.push({id: 'johnlewis', name: 'John Lewis-class oiler', n: 1, cat: 'support', book: 'new_johnlewis', pts: 0,
        note: 'its supply ship; adds no strength points'});
  });
})(typeof window !== 'undefined' ? window : globalThis);
