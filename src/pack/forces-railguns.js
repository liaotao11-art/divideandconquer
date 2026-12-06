/* forces-railguns.js: railguns on the Grey Team's ships. Added 5 December 2026. Load it last, after forces-balance.js.
 *
 * Habakkuk mounts 4 heavy railguns. Each arsenal ship's two octagonal mounts, read until now as 155 mm guns, become
 * heavy railguns. The CL-1201 keeps the lighter airborne railgun it already had (FORCES.weapons.Railgun, 60 nm).
 * The heavy ship railgun is the US Navy's 32 MJ goal: guided hypervelocity rounds at about Mach 7, out to about
 * 110 nm (204 km); the game uses 100 nm. The Navy cancelled its railgun in 2021 over barrel life and rate of fire,
 * which makes it a fitting Grey Team weapon.
 *
 * The railguns come with the ships from their first level: they are not part of the missile upgrades, so
 * FORCES.oldLoads gets them too.
 *
 *   FORCES.weapons['Railgun-H']             the heavy ship railgun's data
 *   FORCES.mounts.railgun                   its turret from above, for FORCES.drawMount; the CL-1201's railgun uses it too
 *   FORCES.artOf.Railgun, ['Railgun-H']     both railguns draw with that mount
 */
(function (root) {
  'use strict';
  const F = root.FORCES;
  if (!F || !F.byId || !F.byId('habakkuk') || !F.strength) throw new Error('forces-railguns.js: load forces-grey-team.js and forces-balance.js first');

  F.weapons['Railgun-H'] = {name: 'Heavy electromagnetic railgun (ship)', type: 'gun-EM', rng: 100, side: 'grey',
    note: '32 MJ class: guided hypervelocity rounds at about Mach 7 against ships and land targets; about 10 rounds a minute; 400 a turret'};

  // the arsenal ship's two 155 mm guns become railguns, in its current load and its old one
  function swapGun(load) {
    if (!load) return;
    for (const row of load) if (row[0] === 'Gun155') row[0] = 'Railgun-H';
  }
  const as01 = F.byId('as01');
  swapGun(as01.load);
  if (F.oldLoads && F.oldLoads.as01) swapGun(F.oldLoads.as01.load);
  as01.loadNote = (as01.loadNote || '').replace('the two octagonal mounts as 155 mm guns', 'the two octagonal mounts as railguns (155 mm guns until 5 December 2026)');
  as01.abil.push(['railgun', 'Railguns', 'Two heavy railguns fire guided rounds at about Mach 7 out to 100 nm, at whatever friendly sensors track.']);

  // Habakkuk: four heavy railguns
  const hab = F.byId('habakkuk');
  if (!hab.load.some(r => r[0] === 'Railgun-H')) hab.load.push(['Railgun-H', 4]);
  if (F.oldLoads && F.oldLoads.habakkuk && !F.oldLoads.habakkuk.load.some(r => r[0] === 'Railgun-H')) F.oldLoads.habakkuk.load.push(['Railgun-H', 4]);
  hab.abil.push(['railgun', 'Railguns', 'Four heavy railguns: guided rounds at about Mach 7 out to 100 nm, against ships and land targets.']);

  // the railgun turret from above, firing toward +x: a faceted gunhouse and a long square barrel, its two rails
  // held by clamps along its length
  const sh = (c, f) => {
    const n = parseInt(String(c).slice(1), 16), k = v => Math.min(255, Math.round(v * f));
    return 'rgb(' + k(n >> 16 & 255) + ',' + k(n >> 8 & 255) + ',' + k(n & 255) + ')';
  };
  const RAILGUN_MOUNT = {nm: 'Electromagnetic railgun mount', len: 14.0, w: 4.4, draw(ctx, c, px) {
    ctx.fillStyle = sh(c, 0.5); ctx.fillRect(0.6, -0.55, 10.4, 1.1);                   // the barrel's casing
    ctx.fillStyle = sh(c, 0.32); ctx.fillRect(0.6, -0.12, 10.4, 0.24);                 // the bore between the rails
    ctx.fillStyle = sh(c, 0.66);
    for (const x of [3.2, 5.8, 8.4]) ctx.fillRect(x, -0.75, 0.35, 1.5);               // the clamps
    ctx.fillRect(10.6, -0.7, 0.5, 1.4);                                                // the muzzle
    ctx.fillStyle = sh(c, 0.9); ctx.beginPath();                                       // the gunhouse
    ctx.moveTo(-2.9, -2.2); ctx.lineTo(0.2, -2.2); ctx.lineTo(1.2, -1.2); ctx.lineTo(1.2, 1.2); ctx.lineTo(0.2, 2.2); ctx.lineTo(-2.9, 2.2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = sh(c, 0.7); ctx.fillRect(-2.9, -1.4, 0.8, 2.8);                    // the power trunk at the back
    ctx.strokeStyle = sh(c, 0.5); ctx.lineWidth = px * 0.8;
    ctx.beginPath(); ctx.moveTo(-2.1, 0); ctx.lineTo(1.2, 0); ctx.stroke();
  }};
  if (F.mounts) F.mounts.railgun = RAILGUN_MOUNT;
  if (F.artOf) { F.artOf.Railgun = {mount: 'railgun'}; F.artOf['Railgun-H'] = {mount: 'railgun'}; }
})(typeof window !== 'undefined' ? window : globalThis);
