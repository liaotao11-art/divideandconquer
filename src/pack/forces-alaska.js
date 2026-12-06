/* Divide & Conquer: Indo-Pacific — the Alaska group (b-alaska)
 *
 * Added 6 Dec 2026. Load after forces-balance.js.
 *
 * Blue's bases in Alaska, which Blue 2 (the air bridge over the North Pacific) and the final battle
 * in the Bering Strait fly from. The squadrons are approximate, from public sources:
 *
 *   Elmendorf (Joint Base Elmendorf-Richardson)  about 40 F-22A and 2 E-3
 *   Eielson                                      54 F-35A
 *   The 168th Wing, at Eielson                   about 8 KC-135
 *
 * It is a THEATRE GARRISON, not part of the strength budget. The three sides are balanced at about
 * 1,450 points each (Blue 1,447, Red 1,443, Grey 1,447), and those totals already cover the force a
 * side brings to a battle. Alaska is where some of Blue's waves come from in two northern levels, so
 * counting it again would hand Blue about 300 points it never fields at once.
 *
 * The group is therefore marked offBudget, and this file wraps FORCES.oobStrength so that
 * off-budget groups are left out of fighters/support/ships/total. What they would add is reported
 * separately as .offBudget, so nothing is hidden:
 *
 *   FORCES.oobStrength('blue')             -> {fighters: 1010, support: 245, ships: 192, total: 1447,
 *                                              count: {fighters: 450},
 *                                              offBudget: {fighters: 282, support: 18, ships: 0, total: 300,
 *                                                          count: {fighters: 94}, groups: ['b-alaska']}}
 *
 * FORCES.oobTotals and FORCES.oobRoster are rosters, not budgets, so they count Alaska like any other
 * group: ask them what Blue owns, ask oobStrength what Blue spends.
 */
(function (root) {
  const F = root.FORCES;
  if (!F || !F.oob) throw new Error('forces-alaska.js: load the pack in order; forces-balance.js first');

  const blue = F.oob.teams.find(t => t.side === 'blue');
  if (!blue) throw new Error('forces-alaska.js: no Blue team');
  if (blue.groups.some(g => g.id === 'b-alaska')) return;          // already loaded

  blue.groups.push({
    id: 'b-alaska',
    name: 'Alaska',
    kind: 'Air bases',
    flag: 'Elmendorf and Eielson',
    offBudget: true,
    note: 'A theatre garrison for the North Pacific and the Arctic, not part of the strength budget. ' +
      'Blue 2 draws its E-3, tankers and F-22As from here, and in the final battle Blue’s waves ' +
      'fly in from these fields. Squadron numbers are approximate, from public sources.',
    rows: [
      {id: null, name: 'F-22A Raptor', n: 40, cat: 'fighter', book: 'fs_f_22a_raptor', approx: true,
        note: 'the 3rd Wing at Elmendorf, two squadrons'},
      {id: null, name: 'E-3 Sentry', n: 2, cat: 'aew', book: 'fs_e_3_sentry_awacs', approx: true,
        note: 'at Elmendorf'},
      {id: null, name: 'F-35A', n: 54, cat: 'fighter', book: 'fs_f_35a_lightning_ii', approx: true,
        note: 'the 354th Fighter Wing at Eielson, two squadrons'},
      {id: null, name: 'KC-135 Stratotanker', n: 8, cat: 'tanker', book: 'fs_kc_135_stratotanker', approx: true,
        note: 'the 168th Wing at Eielson; they hold the air bridge open'}
    ],
    wings: []
  });

  // ---- keep the strength budget to the groups that are in it
  const inner = F.oobStrength;
  F.oobStrength = side => {
    const t = F.oob.teams.find(x => x.side === side);
    if (!t) return inner(side);
    const off = t.groups.filter(g => g.offBudget);
    if (!off.length) return inner(side);
    const all = t.groups;
    t.groups = all.filter(g => !g.offBudget);
    const out = inner(side);                                        // the budget: on-budget groups only
    t.groups = off;
    const extra = inner(side);                                      // what the garrisons would add
    t.groups = all;
    extra.groups = off.map(g => g.id);
    out.offBudget = extra;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
