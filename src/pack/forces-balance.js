/* forces-balance.js: the three orders of battle at equal strength, for the next game (Divide And Conquer).
 * Added 3 Dec 2026. Load after forces-grey-team.js: it rebuilds FORCES.oob from the one that file sets.
 *
 * Grey Team, as Ted set it on 3 Dec. Nothing returns to its country of origin; every never-built design stays Grey.
 *   Three Ulyanovsk carrier strike groups, each 1 Ulyanovsk, 2 arsenal ships and 4 Anchars (a Ka-29 on each).
 *   One Habakkuk super carrier group: Habakkuk, 6 arsenal ships, 12 Anchars and the Komsomolets. The two
 *   Ulyanovsks that used to sail with her now lead two of the three carrier strike groups.
 *   Three CL-1201 strike groups, each 1 CL-1201 (11 YF-23, 11 Su-47), 4 An-225s and 8 A380s.
 * Blue Team. Taiwan and Japan count toward its strength, all commanded by the Blue player. Scaled up to the Grey Team:
 *   two more carrier strike groups, CSG 3 (USS Abraham Lincoln, Carrier Air Wing 9) and CSG 9 (USS Theodore
 *   Roosevelt, Carrier Air Wing 11); Andersen Air Base on Guam with 24 F-22A (the drone wingmen stay Kadena-only);
 *   Taiwan's air force at 120 (100 F-16V and 20 F-CK-1); Japan's F-15Js at 54.
 * Red Team. Scaled up to match Blue: the PLA Air Force at 96 J-20 (with 288 GJ-11), 96 J-16 and 96 J-10C, 12 J-16D;
 *   two surface action groups, each 2 Type 055, 6 Type 052D, 2 Type 054A and a Type 093; 18 Type 039A.
 *
 * FORCES.strength: strength points per unit, by row id (pack units) or name (Falcon Sweep's own). These are the
 *   equal-budget ratings, starting values to tune with AI-only test battles. Fighters: stealth 3, advanced 2,
 *   light 1.5. Support: radar planes 3, jammers 2, sub-hunting planes and strike jets 1.5, combat drones 1,
 *   helicopters 0.5. Ships: Habakkuk 20, CL-1201 15, arsenal ship 12, supercarrier 10, Shandong-size carrier 8,
 *   cruiser-size 6, destroyer and nuclear submarine 5, Izumo-class 4, frigate, An-225 and diesel submarine 3,
 *   A380 2, corvette 1. Landing ships, supply ships and ground forces are set by each level and not rated.
 *   A row may carry pts, the average for a mixed row (Taiwan's F-16Vs and F-CK-1s).
 * FORCES.oobStrength(side): {fighters, support, ships, total} in strength points; rows with n null are not counted.
 * At full strength: Blue 450 fighters and 1,447 points, Red 360 and 1,443, Grey 392 and 1,447.
 * Before these changes: Blue 846 points, Red 803, Grey 999.
 */
(function (root) {
  'use strict';
  const F = root.FORCES;
  if (!F || !F.oob) throw new Error('forces-balance.js: load forces-grey-team.js first');
  const clone = o => JSON.parse(JSON.stringify(o));
  const team = side => F.oob.teams.find(t => t.side === side);
  const group = (t, id) => t.groups.find(g => g.id === id);
  const key = r => r.id || r.name;
  const row = (rows, k) => rows.find(r => key(r) === k);
  const wing = (g, name) => g.wings.find(w => w.name === name);
  const set = (rows, k, n, note) => { const r = row(rows, k); if (!r) throw new Error('forces-balance.js: no row ' + k); r.n = n; if (note) r.note = note; return r; };

  // ---- Grey Team: three Ulyanovsk carrier strike groups, Habakkuk's group, three CL-1201 strike groups
  const grey = team('grey');
  const hab = group(grey, 'g-habakkuk'), uly = group(grey, 'g-uly'), cl = group(grey, 'g-cl1201');
  hab.rows = hab.rows.filter(r => r.id !== 'uly');
  hab.wings = hab.wings.filter(w => !/Ulyanovsk/.test(w.name));
  hab.note = 'At about 7 knots Habakkuk sets the group’s pace. The arsenal ships fire on what the Yak-44Es and the CL-1201s track.';
  const ulyGroups = [1, 2, 3].map(i => Object.assign(clone(uly), {id: 'g-uly' + i, name: 'Ulyanovsk carrier strike group ' + i}));
  const clGroups = [1, 2, 3].map(i => Object.assign(clone(cl), {id: 'g-cl1201-' + i, name: 'CL-1201 strike group ' + i}));
  grey.groups = [hab].concat(ulyGroups, clGroups);
  grey.who = 'A stateless force of designs that were never fully developed, at war with both sides from the open ocean. ' +
    'Habakkuk’s super carrier group, three Ulyanovsk carrier strike groups and three CL-1201 strike groups. ' +
    'It has no land bases: its fighters fly from ships, and from carriers that never land.';

  // ---- Blue Team: two more carrier strike groups, Andersen, Taiwan and Japan at strength
  const blue = team('blue');
  const csg5 = group(blue, 'b-csg5');
  const csg = (id, name, carrier, hull, wingName) => {
    const g = clone(csg5);
    Object.assign(g, {id, name, flag: carrier + ' (' + hull + ')'});
    g.rows[0].note = carrier;
    g.wings[0].name = wingName;
    return g;
  };
  const kadena = group(blue, 'b-kadena');
  kadena.note = 'The drone wingmen fly only while Kadena is open.';
  const andersen = {id: 'b-andersen', name: 'Andersen Air Base', kind: 'Air base', flag: 'Guam',
    note: 'Added 3 Dec to match the Grey Team. No drone wingmen: they fly only from Kadena.',
    rows: [Object.assign(clone(row(kadena.rows, 'F-22A Raptor')), {n: 24, note: '2 squadrons of 12'})], wings: []};
  const at = blue.groups.indexOf(kadena);
  blue.groups.splice(at, 0, csg('b-csg3', 'Carrier Strike Group 3', 'USS Abraham Lincoln', 'CVN-72', 'Carrier Air Wing 9'),
    csg('b-csg9', 'Carrier Strike Group 9', 'USS Theodore Roosevelt', 'CVN-71', 'Carrier Air Wing 11'));
  blue.groups.splice(blue.groups.indexOf(kadena) + 1, 0, andersen);
  const tw = set(wing(group(blue, 'b-taiwan'), 'Air force').rows, 'F-16V (Block 70)', 120, '100 F-16V and 20 F-CK-1');
  tw.pts = (100 * 2 + 20 * 1.5) / 120;
  set(wing(group(blue, 'b-japan'), 'Air Self-Defense Force').rows, 'F-15J', 54);
  blue.who = 'The US Navy and Air Force, Taiwan’s forces and Japan’s Self-Defense Forces, all commanded by the Blue player. ' +
    'Four carrier strike groups, Kadena and Andersen are the US core.';

  // ---- Red Team: the PLA Air Force at strength, two surface action groups, more submarines
  const red = team('red');
  const plaaf = group(red, 'r-plaaf');
  const ftr = wing(plaaf, 'Fighter squadrons').rows;
  set(ftr, 'J-20', 96, '8 squadrons of 12'); set(ftr, 'J-16', 96, '8 squadrons of 12'); set(ftr, 'J-10C', 96, '8 squadrons of 12');
  set(wing(plaaf, 'Strike and jamming').rows, 'J-16D', 12, '2 squadrons');
  set(wing(plaaf, 'Drones').rows, 'GJ-11', 288, '3 with each J-20');
  const shandong = group(red, 'r-shandong');
  const sag = i => ({id: 'r-sag' + i, name: 'Surface action group ' + i, kind: 'Surface action group',
    note: 'Added 3 Dec to match the Grey Team.',
    rows: [Object.assign(clone(row(shandong.rows, 'Type 055 destroyer')), {n: 2}),
      Object.assign(clone(row(shandong.rows, 'Type 052D destroyer')), {n: 6}),
      Object.assign(clone(row(shandong.rows, 'Type 054A frigate')), {n: 2}),
      Object.assign(clone(row(shandong.rows, 'type093')), {n: 1, note: 'screens the group'})], wings: []});
  red.groups.splice(red.groups.indexOf(plaaf), 0, sag(1), sag(2));
  set(group(red, 'r-subs').rows, 'type039a', 18);
  red.who = 'The PLA: three carrier groups, two surface action groups, 288 land-based fighters, the submarine force, ' +
    'the Rocket Force and the landing force.';

  // ---- the units' own notes, for the new counts
  const note = (id, text) => { const u = F.byId && F.byId(id); if (u) u.note = text; };
  note('uly', 'Grey Team carrier. Her air wing is 12 MiG 1.44, 12 F-16XL, 12 Yak-141 and 4 Yak-44E (40); the game assumes the MiG 1.44 and F-16XL take hooks and catapult gear. Three serve, each leading her own carrier strike group.');
  note('anchar', 'Grey Team escort; 24 serve, 4 with each Ulyanovsk carrier strike group and 12 around Habakkuk. Each carries a Ka-29 assault helicopter in place of the Ka-27PL the design had.');
  note('as01', 'She has no long-range sensor of her own: she fires only at what the Yak-44Es, the CL-1201s or other Grey Team units track. Twelve serve, two with each Ulyanovsk carrier strike group and six around Habakkuk.');
  note('ka29', 'Grey Team: one rides on each of the 24 Anchars.');
  note('cl1201', 'Three serve, each leading a CL-1201 strike group of 4 An-225s and 8 A380s.');
  note('an225', 'Twelve serve, four in each CL-1201 strike group.');
  note('a380', 'Twenty-four serve, eight in each CL-1201 strike group.');

  // ---- strength ratings and totals
  F.strength = {
    // fighters: stealth 3, advanced 2, light 1.5
    'F-22A Raptor': 3, 'F-35A': 3, 'F-35B': 3, 'F-35C': 3, 'J-20': 3, 'J-35': 3, yf23: 3, x32: 3,
    'F/A-18E/F Super Hornet': 2, 'F-15EX Eagle II': 2, 'F-15J': 2, 'F-16V (Block 70)': 2, 'J-16': 2, 'J-10C': 2,
    'J-15T': 2, 'J-15': 2, su47: 2, mig144: 2, mig29k: 2, m4000: 2, f16xl: 2,
    yak141: 1.5, lavi: 1.5, novi: 1.5, f20: 1.5,
    // support aircraft and drones
    'E-2D Advanced Hawkeye': 3, e2d_jasdf: 3, 'E-3 Sentry': 3, e767: 3, kj600: 3, 'KJ-500': 3, yak44: 3,
    'EA-18G Growler': 2, 'J-16D': 2, ea6b: 2, 'JH-7A': 1.5, p8a: 1.5, 'KQ-200': 1.5,
    'FQ-42A drone': 1, 'FQ-44A drone': 1, 'GJ-11': 1, x47b: 1, 'WZ-7': 0.5, 'ASN-301': 0.5,
    'KC-135 Stratotanker': 1, 'B-1B Lancer': 4, 'H-6K / H-6J': 4, mh60r: 0.5, ka29: 0.5,
    // ships and flying carriers
    habakkuk: 20, cl1201: 15, as01: 12, 'Nimitz-class carrier': 10, 'Fujian (Type 003)': 10, uly: 10,
    'Shandong (Type 002)': 8, 'Liaoning (Type 001)': 8, 'Ticonderoga-class cruiser': 6, 'Type 055 destroyer': 6, anchar: 6,
    'Arleigh Burke-class destroyer': 5, 'Type 052D destroyer': 5, 'Aegis destroyer': 5, 'Kee Lung-class destroyer': 5,
    'Virginia-class submarine': 5, type093: 5, k278: 5, 'Izumo-class carrier': 4,
    'Type 054A frigate': 3, 'Cheng Kung-class frigate': 3, an225: 3, type039a: 3, a380: 2,
    'Tuo Chiang-class corvette': 1, 'Kuang Hua VI missile boat': 1
  };
  const BUCKET = {fighter: 'fighters', ew: 'support', strike: 'support', bomber: 'support', aew: 'support', tanker: 'support',
    asw: 'support', helo: 'support', drone: 'support', carrier: 'ships', flyingcarrier: 'ships', warship: 'ships', sub: 'ships'};
  F.oobStrength = side => {
    const t = team(side), out = {fighters: 0, support: 0, ships: 0, total: 0, count: {fighters: 0}};
    if (!t) return out;
    const add = (r, per) => {
      const b = BUCKET[r.cat]; if (!b || r.n == null) return;
      const p = r.pts != null ? r.pts : (F.strength[key(r)] || 0);
      out[b] += r.n * per * p;
      if (b === 'fighters') out.count.fighters += r.n * per;
    };
    t.groups.forEach(g => { g.rows.forEach(r => add(r, 1)); g.wings.forEach(w => w.rows.forEach(r => add(r, w.per || 1))); });
    out.total = out.fighters + out.support + out.ships;
    for (const k of ['fighters', 'support', 'ships', 'total']) out[k] = Math.round(out[k] * 10) / 10;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
