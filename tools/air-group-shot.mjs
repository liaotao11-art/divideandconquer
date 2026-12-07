// Screenshots of Air group 1 flying the shield V in the game, zoomed in on the map: as placed on station, and on its way
// after being sent north-west (the V turns to face the way it flies). Run: node tools/air-group-shot.mjs
// (writes docs/air-group-on-map-station.png and docs/air-group-on-map-sent.png)
// SHRINK=0.09 draws the flying carriers at that share of their map size (a mock-up of drawing them to fit their spacing);
// the files then end in -small.png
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
const look = () => page.evaluate(() => {
  const L = S.units.find(u => u.type === 'CL1201');
  cam.k = zoomRange()[1]*0.75; cam.x = cw/2 - L.x*cam.k; cam.y = ch/2 - L.y*cam.k; cam.user = true; zoomTo = null;
  S.sel = []; hud(); draw();
});
const SHRINK = +(process.env.SHRINK || 0), tag = SHRINK ? '-small' : '';
if (SHRINK) await page.evaluate(f => { const a = airSc; airSc = () => a()*f; }, SHRINK);   // (only the air group is in this scene)
await run(page, 0.3);
await look();
await page.screenshot({ path: resolve(ROOT, `docs/air-group-on-map-station${tag}.png`) });
await page.evaluate(() => { const fc = S.units.filter(u => u.T.flycv); S.sel = fc.map(u => u.id); const L = fc.find(u => u.type === 'CL1201'); const [x, y] = w2s(L.x - 120, L.y - 120); tapGrey(x, y); });
await run(page, 12);
await look();
await page.screenshot({ path: resolve(ROOT, `docs/air-group-on-map-sent${tag}.png`) });
console.log(await page.evaluate(() => { const L = S.units.find(u => u.type === 'CL1201'); return { k: cam.k, hdg: L.hdg, x: L.x, y: L.y }; }));
await browser.close();
