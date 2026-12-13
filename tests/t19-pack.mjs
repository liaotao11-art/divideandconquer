// Phase 3, step 1: the unit pack's units as game types. Every pack unit the game did not have is a TYPE, built from its pack
// values; every weapon in its load is a WPN entry, and the missiles Falcon Sweep already had are its own entries, so the three
// sides share one set of numbers. Each new type can be put on the map, drawn and stepped for 10 minutes without errors.
import { launch, openGame, run, stepErrors, suite, ROOT } from './lib.mjs';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const T = suite('t19 unit pack types');
const SHOTS = resolve(ROOT, 'tests/shots'); mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 7, viewport: { width: 1366, height: 1024 } });

const reg = await page.evaluate(() => {
  const ids = Object.keys(PACK_TID), missing = ids.filter(id => FORCES.byId(id) && !TYPE[PACK_TID[id]]);
  const bad = [];
  for (const t of PACK_TYPES) {
    const P = TYPE[t];
    for (const k of ['bvrW', 'wvrW', 'asmW']) if (P[k] && !WPN[P[k]]) bad.push(t + '.' + k + '=' + P[k]);
    for (const [w] of P.packLoad) if (!WPN[packWpn(w)]) bad.push(t + ' load ' + w);
    if (!(P.cruise > 0) || !P.s || !P.placeholder) bad.push(t + ': no speed, side or placeholder mark');
  }
  return { n: PACK_TYPES.length, types: PACK_TYPES, missing, bad,
    shared: { yf23: TYPE.YF23.bvrW, yf23w: TYPE.YF23.wvrW, su47: TYPE.SU47.bvrW, x47b: TYPE.X47B.asmW, t093: TYPE.T093.asmW, anchar: TYPE.ANCHAR.asmW },
    fs: { amraam: WPN.AMRAAM.rng, pl15: WPN.PL15.rng, yj18: WPN.YJ18.rng, jsm: WPN.JSM.rng, sm6: WPN.SM6.rng },
    sides: Object.fromEntries(PACK_TYPES.map(t => [t, TYPE[t].s])),
    oob: { x32: OOB_TYPE.x32, uly: OOB_TYPE.uly, k278: OOB_TYPE.k278, habakkuk: oobCounts('g-habakkuk') },
    kinds: { flycv: PACK_TYPES.filter(t => TYPE[t].flycv), sub: PACK_TYPES.filter(t => TYPE[t].sub), carrier: PACK_TYPES.filter(t => TYPE[t].carrier),
      fighter: PACK_TYPES.filter(t => TYPE[t].fighter).length, helo: PACK_TYPES.filter(t => TYPE[t].helo) } };
});
T.ok(reg.n === 31 && !reg.missing.length, `all ${reg.n} new pack units are game types`, reg.types);
T.ok(!reg.bad.length, 'every new type has a speed, a side, a placeholder mark and weapons that resolve', reg.bad);
T.ok(reg.shared.yf23 === 'AMRAAM' && reg.shared.yf23w === 'AIM9' && reg.shared.su47 === 'PL15' && reg.shared.x47b === 'JSM' && reg.shared.t093 === 'YJ18' && reg.shared.anchar === 'YJ18',
  "the pack's AIM-120D, AIM-9X, PL-15, JSM and YJ-18 are Falcon Sweep's own entries", reg.shared);
T.ok(reg.fs.amraam === 80 && reg.fs.pl15 === 100 && reg.fs.yj18 === 290 && reg.fs.jsm === 150 && reg.fs.sm6 === 130, "Falcon Sweep's numbers for them are unchanged", reg.fs);
T.ok(reg.sides.YF23 === 'grey' && reg.sides.T093 === 'red' && reg.sides.P8A === 'blue' && reg.sides.ARKTIKA === 'red', 'each type keeps its side from the pack', reg.sides);
T.ok(reg.oob.x32 === 'X32' && reg.oob.uly === 'ULY' && reg.oob.k278 === 'K278' && reg.oob.habakkuk && reg.oob.habakkuk.X32 === 48 && reg.oob.habakkuk.AS01 === 6,
  "the Grey Team's order-of-battle rows count as game types (Habakkuk's group: 48 X-32s, 6 arsenal ships)", reg.oob);
T.ok(reg.kinds.flycv.join() === 'AN225,A380,CL1201' && reg.kinds.sub.sort().join() === 'K278,T039A,T093' && reg.kinds.carrier.sort().join() === 'HABAKKUK,ULY' && reg.kinds.fighter >= 13,
  'flying carriers, submarines, carriers and fighters are told apart', reg.kinds);

// every new type on the map at once, east of Taiwan, in the war: drawn, then stepped for 10 minutes
const live = await page.evaluate(() => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' })); S.speed = 1; resize();
  const made = [];
  PACK_TYPES.forEach((t, i) => { const u = addUnit(t, 470 + (i % 6) * 14, 160 + Math.floor(i / 6) * 14, { cs: TYPE[t].n }); u.side = TYPE[t].s; made.push(u.id); });
  let drawErr = null; try { draw(); } catch (e) { drawErr = String(e); }
  return { made: made.length, drawErr, sides: [...new Set(S.units.filter(u => made.includes(u.id)).map(u => u.side))].sort() };
});
T.ok(live.made === reg.n && !live.drawErr, `all ${live.made} new types are put on the map and drawn`, live);
await page.evaluate(() => { const g = S.units.find(u => u.type === 'HABAKKUK'); cam.k *= 6; cam.x = cw / 2 - g.x * cam.k; cam.y = ch / 2 - g.y * cam.k; draw(); });
await page.screenshot({ path: resolve(SHOTS, 't19-pack-units.png') });
await run(page, 10);
const after = await page.evaluate(() => {
  const P = S.units.filter(u => PACK_TYPES.includes(u.type));
  let drawErr = null; try { draw(); } catch (e) { drawErr = String(e); }
  return { bad: P.filter(u => !Number.isFinite(u.x) || !Number.isFinite(u.y)).map(u => u.type), drawErr, t: S.t };
});
T.ok(!after.bad.length && !after.drawErr && after.t >= 9.9, '10 minutes later every one has a real position and still draws', after);
T.ok(!errors.length && !(await stepErrors(page)).length, 'no page or step errors', errors.slice(0, 3));
await browser.close();
T.done();
