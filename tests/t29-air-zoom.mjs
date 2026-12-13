// Phase 4 step 4a: aircraft, ships and the Grey air group at every zoom (the outline's "Seeing aircraft at every zoom", "Ship,
// land and site markers" and "The Grey Team air group's formation"). Drawings are sized by the aircraft's real size; under 10 px
// a flight is one shape, one for each kind, hollow for a drone, with a count and a heading line; shapes step apart; one label
// to a flight; a tap on a shape takes the whole flight, whichever side you play; ships under 10 px are side-on hull markers.
import { launch, openGame, run, suite, ROOT } from './lib.mjs';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const T = suite('t29 aircraft and ships at every zoom');
const browser = await launch();
const SHOTS = resolve(ROOT, 'tests/shots'); mkdirSync(SHOTS, { recursive: true });

const near = (a, b, tol) => Math.abs(a - b) <= tol;
for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  const { page, errors } = await openGame(browser, { seed: 29, viewport: vp });

  // sizes: 2.1 km x sqrt(longest dimension in metres / 18) a side, so a fighter is about 2.2 km, an A380 4.4 and the CL-1201 9.1
  const km = await page.evaluate(() => { const f = t => +(airLenNm(t)*1.852).toFixed(2); return { f22: f('F22'), a380: f('A380'), cl: f('CL1201'), an: f('AN225') }; });
  T.ok(near(km.f22, 2.15, 0.1) && near(km.a380, 4.4, 0.1) && near(km.cl, 9.1, 0.2) && km.an > km.a380, `${tag}: a fighter is about 2.2 km, an A380 4.4 and the CL-1201 9.1`, km);

  // the 10 px line: a fighter is a shape when its drawing would be under 10 px, a drawing above it
  const th = await page.evaluate(() => { const u = { type: 'F22', T: TYPE.F22 }; const k0 = cam.k; cam.k = 9.9/airLenNm('F22'); const lo = airShaped(u); cam.k = 10.1/airLenNm('F22'); const hi = airShaped(u); cam.k = k0; return { lo, hi }; });
  T.ok(th.lo && !th.hi, `${tag}: a fighter turns into a shape under 10 px and is drawn above it`, th);

  // every kind of aircraft has a deliberate shape: in the explicit map, or a plain fighter (not one leaning on the fighter fallback)
  const kinds = await page.evaluate(() => { const bad = [], seen = new Set(); for (const t in TYPE) { const T0 = TYPE[t]; if (!isAirType(T0)) continue; const k = airKind(t); seen.add(k);
      if (!AIR_KINDS[k]) bad.push(t + ':no-shape'); else if (!AIR_KIND[t] && !(T0.fighter && !T0.jammer)) bad.push(t + ':fallback'); }
    return { bad, seen: [...seen].sort(), x47: airHollow(TYPE.X47B), f22: airHollow(TYPE.F22) }; });
  T.ok(!kinds.bad.length && kinds.seen.length >= 8 && kinds.x47 && !kinds.f22, `${tag}: every air type has a deliberate shape and a drone is hollow`, kinds);

  // Blue 1 zoomed out: the 8 Hornets are one triangle with a count, the shape key is on the map
  await page.evaluate(() => { for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden'); levelStart('B1'); el('objstart') && el('objstart').classList.add('hidden'); S.gate = null; S.speed = 1; });
  await run(page, 1);
  const fl = await page.evaluate(() => { const me = S.units.filter(u => u.side === 'blue' && u.alive && u.type === 'F18'), cx = me.reduce((a, u) => a + u.x, 0)/me.length, cy = me.reduce((a, u) => a + u.y, 0)/me.length;
    const k = 1.2; cam.k = k; cam.x = cw/2 - cx*k; cam.y = ch/2 - cy*k; cam.user = true; zoomTo = null; S.sel = []; hud(); draw();
    const mk = AIR_MARKS.filter(m => m.us.some(u => u.type === 'F18')); return { n: me.length, marks: mk.length, counts: mk.map(m => m.us.length), px: airPx('F18'), key: !el('shapekey').classList.contains('hidden') && getComputedStyle(el('shapekey')).display !== 'none' }; });
  T.ok(fl.px < 10 && fl.marks >= 1 && fl.counts.reduce((a, b) => a + b, 0) === fl.n && fl.key, `${tag}: zoomed out, the ${fl.n} Hornets are drawn as ${fl.marks} shape(s) and the key is shown`, fl);

  // shapes never hide each other: two flights on one spot step at least a shape's width apart
  const step = await page.evaluate(() => { const made = [];
    for (let i = 0; i < 8; i++) made.push(addUnit('F18', 5300, 1850, { side: 'blue', hdg: 0 }));
    for (let i = 0; i < 8; i++) made.push(addUnit('F16', 5300, 1850, { side: 'blue', hdg: 0 }));   // a second flight, same spot, different type
    for (const u of made) u.hide = false; buildCaches();
    cam.k = 1.2; cam.x = cw / 2 - 5300 * 1.2; cam.y = ch / 2 - 1850 * 1.2; S.sel = []; draw();
    const ms = AIR_MARKS.filter(m => m.us.some(u => made.includes(u))); let apart = 1e9;
    for (const a of ms) for (const b of ms) if (a !== b) apart = Math.min(apart, Math.hypot(a.px - b.px, a.py - b.py));
    for (const u of made) u.alive = false;
    return { marks: ms.length, apart: +apart.toFixed(1), r: ms[0] ? ms[0].r : 0 }; });
  T.ok(step.marks >= 2 && step.apart >= step.r, `${tag}: overlapping shapes step apart`, step);

  // one label to a flight: drawn close in, every jet of a flight but one has its tag off
  const lab = await page.evaluate(() => { const me = S.units.filter(u => u.side === 'blue' && u.alive && u.type === 'F18'), g = airFlights(me).sort((a, b) => b.length - a.length)[0], k = 14/airLenNm('F18'), cx = g[0].x, cy = g[0].y;
    cam.k = k; cam.x = cw/2 - cx*k; cam.y = ch/2 - cy*k; draw(); const r = { n: g.length, off: g.filter(u => u.tagOff).length, shaped: airShaped(g[0]) };
    cam.k = 1.2; cam.x = cw/2 - cx*1.2; cam.y = ch/2 - cy*1.2; draw(); return r; });
  T.ok(!lab.shaped && lab.n > 1 && lab.off >= lab.n - 1, `${tag}: a flight drawn close in carries one label, not one a jet`, lab);

  // a tap on the shape takes the whole flight (Blue)
  const tp = await page.evaluate(() => { const m = AIR_MARKS.find(m => m.us.length > 1 && m.us[0].side === 'blue'); if (!m) return null; tap(m.px, m.py); return { n: m.us.length, sel: S.sel.length }; });
  T.ok(tp && tp.sel === tp.n, `${tag}: a tap on a Blue shape selects the whole flight`, tp);

  // Red and Grey too
  for (const [lv, side, ty] of [['R1', 'red', 'J10'], ['G1', 'grey', null]]) {
    const r = await page.evaluate(([lv, side]) => { levelStart(lv); el('objstart') && el('objstart').classList.add('hidden'); S.gate = null; S.speed = 1; return S.cfg.side === side; }, [lv, side]);
    await run(page, 1);
    const q = await page.evaluate(() => { const me = S.units.filter(u => u.side === S.cfg.side && u.alive && isAirType(u.T) && !u.T.flycv), cx = me.reduce((a, u) => a + u.x, 0)/Math.max(1, me.length), cy = me.reduce((a, u) => a + u.y, 0)/Math.max(1, me.length);
      cam.k = 0.9; cam.x = cw/2 - cx*0.9; cam.y = ch/2 - cy*0.9; cam.user = true; zoomTo = null; S.sel = []; hud(); draw();
      const m = AIR_MARKS.filter(m => m.us[0].side === S.cfg.side).sort((a, b) => b.us.length - a.us.length)[0]; if(!m) return { none: 1 }; tap(m.px, m.py); return { n: m.us.length, sel: S.sel.length }; });
    T.ok(r && (q.none || q.sel === q.n), `${tag}: a tap on a ${side} shape selects its flight`, q);
  }

  // ships under 10 px are upright side-on hulls, one kind to a type, and a tap on one takes the ship
  await page.evaluate(() => { levelStart('B1'); el('objstart') && el('objstart').classList.add('hidden'); S.gate = null; });
  const sh = await page.evaluate(() => { const ds = S.units.find(u => u.type === 'DDG' && u.alive), cv = S.units.find(u => u.type === 'CVN');
    cam.k = 0.5; cam.x = cw/2 - ds.x*0.5; cam.y = ch/2 - ds.y*0.5; cam.user = true; zoomTo = null; S.sel = []; draw();
    const kinds = {}; for (const t of ['CG', 'DDG', 'CVN', 'LHD', 'T54A', 'KH6', 'AS01', 'OILER', 'ARKTIKA', 'SSN']) kinds[t] = shipKind({ type: t, T: TYPE[t] });
    const [sx, sy] = w2s(ds.x, ds.y); const hit = pickAt(sx + 2, sy - 2);
    cam.k = 3; const big = shipMarked(ds); cam.k = 0.5;
    return { marked: shipMarked(ds), cvMarked: shipMarked(cv), up: shipBox(ds).up, kinds, hit: hit && hit.id === ds.id, big }; });
  T.ok(sh.marked && sh.up && sh.hit && !sh.big, `${tag}: a destroyer is an upright marker zoomed out, a drawing zoomed in, and a tap on it picks her`, sh);
  T.ok(new Set(Object.values(sh.kinds)).size === 10 && sh.kinds.CG === 'cruiser' && sh.kinds.SSN === 'sub' && sh.kinds.AS01 === 'arsenal' && sh.kinds.ARKTIKA === 'icebreaker', `${tag}: the hull markers tell the types apart`, sh.kinds);
  await page.screenshot({ path: resolve(SHOTS, `t29-ships-${vp.width}.png`) });

  // the Grey air group's slots from the outline's table, spread 1.4 times
  const fm = await page.evaluate(() => { LEVELS.X = { id: 'X', name: 'x', theatre: 'philsea', player: 'grey', sides: ['grey', 'blue', 'red'], points: { c: [5350, 1900] }, zones: {}, home: { blue: 'east', red: 'west' },
      start: { grey: [{ group: 'g-cl1201-1', form: 'group', at: 'c', order: { at: 'c' } }] }, win: [{ type: 'killCount', side: 'grey', n: 99, cls: 'fighter', by: 999 }], lose: [] };
    levelStart('X'); const fc = S.units.filter(u => u.T.flycv), F = S.lv.form[fc[0].formG], L = formLead(F);
    const at = id => F.slots[id].join(','), has = (t, s) => fc.some(u => u.type === t && at(u.id) === s);
    return { step: F.step, n: fc.length, cl: at(L.id), an: has('AN225', '-4,4') && has('AN225', '8,8'), a380: has('A380', '-18,6') && has('A380', '22,10') && has('A380', '-14,10') && has('A380', '4,16') }; });
  T.ok(fm.step === 1.4 && fm.n === 13 && fm.cl === '0,0' && fm.an && fm.a380, `${tag}: the CL-1201 group flies the outline's slots at 1.4 times`, fm);
  T.ok(!errors.length, `${tag}: no page errors`, errors.slice(0, 3));
}
await browser.close();
T.done();
