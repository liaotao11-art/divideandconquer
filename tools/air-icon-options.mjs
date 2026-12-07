// Mock-ups of four ways to size aircraft on the map, for the designer to choose from (8 December). Each image shows Grey
// Air group 1 with its whole wing up (as in tools/air-group-screen.mjs) at the whole-map zoom, 2x and 4x, each panel cut
// from the game's screen at its real size. Nothing in the game changes: the size is set here, per aircraft, for the picture.
//   today    the game as it is: kept at the whole-map size to 2x, then shrinking
//   option1  readable (fighters at least 32 px at the whole map), growing with the square root of the zoom; the flying
//            carriers stop growing when they would reach their neighbour in the V
//   option2  readable, then growing exactly with the map
//   option3  every aircraft the same size (32 px at the whole map), growing with the square root of the zoom
//   option4  option 1 with type name tags (on the selected aircraft at the whole map, on all of them zoomed in)
// Run: node tools/air-icon-options.mjs   (writes docs/air-icons-<option>.png)
import { launch, run, ROOT, GAME_FILE } from '../tests/lib.mjs';
import { resolve } from 'node:path';
const browser = await launch();
const ctxB = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
const page = await ctxB.newPage();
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
await page.evaluate(() => {
  // the wing up, in the protective screen
  const fc = S.units.filter(u => u.side === 'grey' && u.T.flycv && u.alive), L = fc.find(u => u.type === 'CL1201');
  const cx = fc.reduce((a, u) => a + u.x, 0) / fc.length, cy = fc.reduce((a, u) => a + u.y, 0) / fc.length;
  const f = Math.atan2(L.y - cy, L.x - cx), rad = Math.max(...fc.map(u => Math.hypot(u.x - cx, u.y - cy))), wing = {};
  for (const c of fc) for (const k in c.aboard){ wing[k] = (wing[k] || 0) + c.aboard[k]; c.aboard[k] = 0; }
  const put = (t, a, r) => levelAdd(t, cx + Math.cos(f + a) * r, cy + Math.sin(f + a) * r, { side: 'grey', hdg: L.hdg });
  const ring = (t, n, r, a0, a1, all) => { for (let i = 0; i < n; i++) put(t, a0 + (a1 - a0) * (all ? i / n : n === 1 ? 0.5 : i / (n - 1)), r); };
  const R = Math.PI;
  ring('X47B', wing.X47B, rad + 4, 0, 2 * R, 1); ring('F20', wing.F20, rad + 9, R / 24, 2 * R + R / 24, 1);
  ring('YF23', wing.YF23, rad + 18, -R * 0.42, R * 0.42); ring('SU47', Math.ceil(wing.SU47 / 2), rad + 17, R * 0.5, R * 0.95);
  ring('SU47', Math.floor(wing.SU47 / 2), rad + 17, -R * 0.95, -R * 0.5);
  window.__c = { cx, cy };
  // an aircraft's span on the screen at a given scale (some drawings grow faster than the scale), and the scale that gives a span
  const airSc0 = airSc, SPAN = {};
  const span = (t, sc) => {
    const N = 900, c = document.createElement('canvas'); c.width = c.height = N; const keep = ctx; ctx = c.getContext('2d');
    const kk = cam.k, cx0 = cam.x, cy0 = cam.y; cam.k = 1; cam.x = 0; cam.y = 0; airSc = () => sc;
    const u = { id: -1, type: t, T: TYPE[t], side: 'grey', x: N / 2, y: N / 2, hdg: -Math.PI / 2, alive: true, hp: 1, aboard: {} };
    const lb = UI.labels, sp = UI.spr; UI.labels = 'off'; UI.spr = 0; S.range = 1;
    try { drawUnit(u); } catch (e) {}
    UI.labels = lb; UI.spr = sp; S.range = 0; airSc = airSc0; cam.k = kk; cam.x = cx0; cam.y = cy0; ctx = keep;
    const d = c.getContext('2d').getImageData(0, 0, N, N).data; let x0 = N, x1 = -1;
    for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40){ if (x < x0) x0 = x; if (x > x1) x1 = x; }
    return x1 - x0 + 1;
  };
  window.__scFor = (t, w) => {
    const key = t + ':' + Math.round(w); if (SPAN[key]) return SPAN[key];
    let lo = 0.01, hi = 40; for (let i = 0; i < 18; i++){ const m = Math.sqrt(lo * hi); if (span(t, m) < w) lo = m; else hi = m; }
    return SPAN[key] = Math.sqrt(lo * hi);
  };
  const W0 = {}; for (const t of new Set(S.units.filter(u => u.side === 'grey').map(u => u.type))) W0[t] = span(t, airSc0.call ? 0.43 * fitK() * AIR_K : 1);
  window.__W0 = W0;
  // the size each option gives an aircraft, in pixels across on the screen
  const orig = drawUnit, fk = fitK(), MIN = 32;
  window.__mode = 'today';
  window.__width = u => {
    const k = cam.k, m = window.__mode, nat = W0[u.type];                            // its width on the whole map today
    if (m === 'option3') return MIN * Math.sqrt(Math.max(1, k / fk));
    const base = Math.max(MIN, nat);
    if (m === 'option2') return base * Math.max(1, k / fk);
    let w = base * Math.sqrt(Math.max(1, k / fk));
    if (u.T.flycv) w = Math.min(w, Math.max(base, 2.5 * FORM_STEP * k * 0.95 * (u.type === 'CL1201' ? 1.4 : 1)));   // a carrier: no wider than the gap to the next in the V
    return w;
  };
  drawUnit = function (u, dim) {
    if (window.__mode === 'today' || u.T.ship || u.T.sub || groundUnit(u)) return orig(u, dim);
    const keep = airSc; const sc = window.__scFor(u.type, window.__width(u)); airSc = () => sc; const sp = UI.spr; UI.spr = 0;
    try { return orig(u, dim); } finally { airSc = keep; UI.spr = sp; }
  };
});
const ZOOMS = [1, 2, 4];
const shot = async (mode) => {
  const panels = [];
  for (const z of ZOOMS){
    const box = await page.evaluate(([mode, z]) => {
      window.__mode = mode === 'option4' ? 'option1' : mode;
      const C = window.__c, k = fitK() * z; cam.k = k; cam.x = cw / 2 - C.cx * k; cam.y = ch / 2 - C.cy * k; cam.user = true; zoomTo = null;
      const g = S.units.filter(u => u.side === 'grey' && u.alive);
      S.sel = mode === 'option4' && z === 1 ? [g.find(u => u.type === 'YF23').id] : [];
      hud(); draw();
      if (mode === 'option4'){                                        // name tags under each aircraft
        ctx.save(); ctx.font = '600 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(214,200,245,0.92)';
        for (const u of g){ if (z === 1 && !S.sel.includes(u.id)) continue; const [x, y] = w2s(u.x, u.y); ctx.fillText(TYPE[u.type].n, x, y + window.__width(u) * 0.55 + 11); }
        ctx.restore();
      }
      const r = cv.getBoundingClientRect(), W = 900, H = 720;
      return { x: r.left + cw / 2 - W / 2, y: r.top + ch / 2 - H / 2, width: W, height: H };
    }, [mode, z]);
    panels.push(await page.screenshot({ clip: box, type: 'png' }));
  }
  // the three panels side by side, with a caption over each
  const out = await page.evaluate(async ([imgs, zooms, mode]) => {
    const ims = await Promise.all(imgs.map(b => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b; })));
    const gap = 24, top = 64, W = ims[0].width, H = ims[0].height, c = document.createElement('canvas');
    c.width = W * 3 + gap * 4; c.height = H + top + gap; const g = c.getContext('2d');
    g.fillStyle = '#05070b'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#d6dde6'; g.font = '600 30px Inter, system-ui, sans-serif';
    const name = { today: 'Today', option1: 'Option 1', option2: 'Option 2', option3: 'Option 3', option4: 'Option 4' }[mode];
    ims.forEach((im, i) => { const x = gap + i * (W + gap); g.drawImage(im, x, top); g.fillText(name + ' · ' + (zooms[i] === 1 ? 'whole map' : zooms[i] + '× zoom'), x, 44); });
    return c.toDataURL('image/png').split(',')[1];
  }, [panels.map(p => p.toString('base64')), ZOOMS, mode]);
  const { writeFileSync } = await import('node:fs');
  writeFileSync(resolve(ROOT, `docs/air-icons-${mode}.png`), Buffer.from(out, 'base64'));
};
for (const m of ['today', 'option1', 'option2', 'option3', 'option4']) await shot(m);
console.log(await page.evaluate(() => window.__W0));
await browser.close();
