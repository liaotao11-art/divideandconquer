// Screenshots of Grey Air group 1 with every aircraft it carries in the air: the thirteen flying carriers in the shield V,
// ringed by their own wings in a protective screen. A picture only: the wings are put in place and the clock is not run.
//   inner ring:  the 40 X-47B drones, close in, a picket line just outside the carriers
//   middle ring: the 24 F-20s, the close escort
//   outer arc:   the 11 YF-23s ahead and the 11 Su-47s on the flanks and behind, the barrier patrol
// Run: node tools/air-group-screen.mjs   (writes docs/air-group-screen-wide.png; docs/air-group-screen-centre.png is a crop of it around the carriers)
import { launch, run, ROOT, GAME_FILE } from '../tests/lib.mjs';
import { resolve } from 'node:path';
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.addInitScript(() => { let s = 5; Math.random = () => { let t = s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; window.requestAnimationFrame = () => 0; });
await page.goto('file://' + GAME_FILE);
await page.waitForFunction(() => typeof newGame === 'function');
await page.evaluate(() => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  LEVELS.X = { id: 'X', name: 'Air group 1', theatre: 'philsea', player: 'grey', sides: ['grey', 'blue', 'red'],
    points: { c: [5350, 1900] }, zones: {}, home: { blue: 'east', red: 'west' },
    start: { grey: [{ group: 'g-cl1201-1', form: 'group', at: 'c', order: { at: 'c' } }] },
    win: [{ type: 'killCount', side: 'grey', n: 99, cls: 'fighter', by: 999 }], lose: [] };
  levelStart('X'); el('objstart') && el('objstart').classList.add('hidden'); S.gate = null; S.speed = 1;
});
await run(page, 0.3);
const info = await page.evaluate(() => {
  const fc = S.units.filter(u => u.side === 'grey' && u.T.flycv && u.alive), L = fc.find(u => u.type === 'CL1201');
  const cx = fc.reduce((a, u) => a + u.x, 0) / fc.length, cy = fc.reduce((a, u) => a + u.y, 0) / fc.length;
  const f = Math.atan2(L.y - cy, L.x - cx);                       // forward: from the middle of the V to its tip
  const rad = Math.max(...fc.map(u => Math.hypot(u.x - cx, u.y - cy)));
  const wing = {};                                                // everything aboard, by type, taken off the carriers
  for (const c of fc){ for (const k in c.aboard){ wing[k] = (wing[k] || 0) + c.aboard[k]; c.aboard[k] = 0; } }
  const put = (t, a, r) => levelAdd(t, cx + Math.cos(f + a) * r, cy + Math.sin(f + a) * r, { side: 'grey', hdg: L.hdg });
  const ring = (t, n, r, from, to) => { for (let i = 0; i < n; i++) put(t, from + (to - from) * (n === 1 ? 0.5 : i / (to - from >= 2 * Math.PI - 1e-6 ? n : n - 1)), r); };
  const R = Math.PI;
  ring('X47B', wing.X47B || 0, rad + 4, 0, 2 * R);                                // the drone picket, all round
  ring('F20', wing.F20 || 0, rad + 9, R / 24, 2 * R + R / 24);                   // the close escort, all round, between the drones
  ring('YF23', wing.YF23 || 0, rad + 18, -R * 0.42, R * 0.42);                   // the barrier ahead
  ring('SU47', Math.ceil((wing.SU47 || 0) / 2), rad + 17, R * 0.5, R * 0.95);    // the flanks and behind
  ring('SU47', Math.floor((wing.SU47 || 0) / 2), rad + 17, -R * 0.95, -R * 0.5);
  S.sel = [];
  const g = S.units.filter(u => u.side === 'grey' && u.alive);
  const cnt = {}; for (const u of g) cnt[u.type] = (cnt[u.type] || 0) + 1;
  window.__fit = { cx, cy, r: Math.max(...g.map(u => Math.hypot(u.x - cx, u.y - cy))) };
  return { cnt, total: g.length, rad: +rad.toFixed(1), outer: +window.__fit.r.toFixed(1) };
});
console.log(info);
const look = k => page.evaluate(k => { const F = window.__fit; cam.k = k || Math.min(cw, ch) / (2 * F.r + 8); cam.x = cw / 2 - F.cx * cam.k; cam.y = ch / 2 - F.cy * cam.k; cam.user = true; zoomTo = null; hud(); draw(); return cam.k; }, k);
console.log('wide k', await look());
await page.screenshot({ path: resolve(ROOT, 'docs/air-group-screen-wide.png') });
await browser.close();
