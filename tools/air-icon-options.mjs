// Mock-ups of ways to size aircraft on the map, for the designer to choose from (8 December). Each image has two rows: a
// normal battle (Blue 1, 20 minutes in, centred on the carrier) and Grey Air group 1 with its whole wing up in a protective
// screen. Each row shows the whole-map zoom, 2x and 4x, each panel cut from the game's screen at its real size. Nothing in the
// game changes: the size is set here, per aircraft, for the picture.
//   today    the game as it is: kept at the whole-map size to 2x, then shrinking
//   option1  readable (fighters at least 32 px at the whole map), growing with the square root of the zoom; the flying
//            carriers stop growing when they would reach their neighbour in the V
//   option2  readable, then growing exactly with the map
//   option3  every aircraft the same size (32 px at the whole map), growing with the square root of the zoom
//   option4  option 1 with type name tags (on the selected aircraft at the whole map, on all of them zoomed in)
//   option5  option 1, but aircraft of one type flying close enough to overlap are drawn as one marker with a count until
//            the zoom leaves room to draw them apart
// Run: node tools/air-icon-options.mjs   (writes docs/air-icons-<option>.png)
import { launch, run, ROOT, GAME_FILE } from '../tests/lib.mjs';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const browser = await launch();
const seedRaf = () => { let s = 5; Math.random = () => { let t = s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; window.requestAnimationFrame = () => 0; };
const newPage = async () => { const c = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 }); const p = await c.newPage(); await p.addInitScript(seedRaf); await p.goto('file://' + GAME_FILE); await p.waitForFunction(() => typeof newGame === 'function'); return p; };

// scene 1: Blue 1, twenty minutes in
const battle = await newPage();
await battle.evaluate(() => { for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden'); levelStart('B1'); el('objstart') && el('objstart').classList.add('hidden'); S.gate = null; S.speed = 1; });
await run(battle, 20);
await battle.evaluate(() => { const cv0 = S.units.find(u => u.type === 'CVN' && u.alive); window.__c = { cx: cv0.x - 25, cy: cv0.y }; window.__side = null; });
// scene 2: Air group 1 with its wing up
const group = await newPage();
await group.evaluate(() => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  LEVELS.X = { id: 'X', name: 'Air group 1', theatre: 'philsea', player: 'grey', sides: ['grey', 'blue', 'red'],
    points: { c: [5350, 1900] }, zones: {}, home: { blue: 'east', red: 'west' },
    start: { grey: [{ group: 'g-cl1201-1', form: 'group', at: 'c', order: { at: 'c' } }] },
    win: [{ type: 'killCount', side: 'grey', n: 99, cls: 'fighter', by: 999 }], lose: [] };
  levelStart('X'); el('objstart') && el('objstart').classList.add('hidden'); S.gate = null; S.speed = 1;
});
await run(group, 0.3);
await group.evaluate(() => {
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
});

// the sizing rules, the same on both pages
for (const page of [battle, group]) await page.evaluate(() => {
  const air = u => !(u.T.ship || u.T.sub || groundUnit(u));
  const raw = drawUnit, airSc0 = airSc, W1 = {};
  const span = t => {                                             // a type's span on the screen when drawn at scale 1
    if (W1[t]) return W1[t];
    const N = 900, c = document.createElement('canvas'); c.width = c.height = N; const keep = ctx; ctx = c.getContext('2d');
    const kk = cam.k, cx0 = cam.x, cy0 = cam.y; cam.k = 1; cam.x = 0; cam.y = 0; airSc = () => 1;
    const u = { id: -1, type: t, T: TYPE[t], side: 'grey', x: N / 2, y: N / 2, hdg: -Math.PI / 2, alive: true, hp: 1, aboard: {} };
    const lb = UI.labels, sp = UI.spr, rg = S.range; UI.labels = 'off'; UI.spr = 0; S.range = 1;
    try { raw(u); } catch (e) {}
    UI.labels = lb; UI.spr = sp; S.range = rg; airSc = airSc0; cam.k = kk; cam.x = cx0; cam.y = cy0; ctx = keep;
    const d = c.getContext('2d').getImageData(0, 0, N, N).data; let x0 = N, x1 = -1;
    for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40){ if (x < x0) x0 = x; if (x > x1) x1 = x; }
    return W1[t] = Math.max(4, x1 - x0 + 1);
  };
  const fk = fitK(), MIN = 32;
  window.__mode = 'today';
  window.__width = u => {
    const k = cam.k, m = window.__mode, nat = span(u.type) * 0.43 * fk * AIR_K;   // its width on the whole map today
    if (m === 'option3') return MIN * Math.sqrt(Math.max(1, k / fk));
    const base = Math.max(MIN, nat);
    if (m === 'option2') return base * Math.max(1, k / fk);
    let w = base * Math.sqrt(Math.max(1, k / fk));
    if (u.T.flycv) w = Math.min(w, Math.max(MIN * 1.5, FORM_STEP * k * 0.95 * (u.type === 'CL1201' ? 1.4 : 1)));   // a carrier: no wider than the gap to the next in the V
    return w;
  };
  window.__hidden = new Set();
  drawUnit = function (u, dim) {
    if (window.__mode === 'today' || !air(u)) return raw(u, dim);
    if (window.__hidden.has(u.id)) return;
    const keep = airSc, sc = window.__width(u) / span(u.type); airSc = () => sc; const sp = UI.spr; UI.spr = 0;
    try { return raw(u, dim); } finally { airSc = keep; UI.spr = sp; }
  };
  // option 5: aircraft of a side that would overlap are gathered into clusters, each drawn as its biggest member with a count
  window.__clusters = () => {
    window.__hidden = new Set(); const out = [];
    const A = S.units.filter(u => u.alive && air(u) && !u.landed && (u.side === S.cfg.side || seenBy(S.cfg.side, u)));
    const P = A.map((u, i) => i), root = i => P[i] === i ? i : (P[i] = root(P[i]));
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++){      // same side and type, overlapping: one cluster
      const a = A[i], b = A[j]; if (a.side !== b.side || a.type !== b.type) continue;
      if (Math.hypot(a.x - b.x, a.y - b.y) * cam.k < (window.__width(a) + window.__width(b)) * 0.55) P[root(i)] = root(j);
    }
    const C = {}; A.forEach((u, i) => (C[root(i)] = C[root(i)] || []).push(u));
    for (const g of Object.values(C)){
      if (g.length < 2) continue;
      const mx = g.reduce((a, u) => a + u.x, 0) / g.length, my = g.reduce((a, u) => a + u.y, 0) / g.length;
      const lead = g.reduce((a, u) => Math.hypot(u.x - mx, u.y - my) < Math.hypot(a.x - mx, a.y - my) ? u : a);
      g.forEach(v => { if (v !== lead) window.__hidden.add(v.id); });
      out.push({ lead, n: g.length });
    }
    return out;
  };
});

const ZOOMS = [1, 2, 4];
const NAME = { today: 'Today', option1: 'Option 1', option2: 'Option 2', option3: 'Option 3', option4: 'Option 4', option5: 'Option 5' };
const panel = async (page, mode, z) => {
  const box = await page.evaluate(([mode, z]) => {
    window.__mode = mode === 'option4' || mode === 'option5' ? 'option1' : mode;
    const C = window.__c, k = fitK() * z; cam.k = k; cam.x = cw / 2 - C.cx * k; cam.y = ch / 2 - C.cy * k; cam.user = true; zoomTo = null;
    const mine = S.units.filter(u => u.alive && u.side === S.cfg.side && !(u.T.ship || u.T.sub || groundUnit(u)));
    S.sel = mode === 'option4' && z === 1 ? [mine.find(u => !u.T.flycv && !u.T.cv).id] : [];
    window.__hidden = new Set(); const cl = mode === 'option5' ? window.__clusters() : [];
    hud(); draw();
    ctx.save(); ctx.font = '600 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'center';
    if (mode === 'option4') for (const u of S.units){
      if (!u.alive || u.landed || u.T.ship || u.T.sub || groundUnit(u) || (u.side !== S.cfg.side && !seenBy(S.cfg.side, u))) continue;
      if (z === 1 && !S.sel.includes(u.id)) continue;
      const [x, y] = w2s(u.x, u.y); ctx.fillStyle = teamColor(u.side); ctx.fillText(TYPE[u.type].n, x, y + window.__width(u) * 0.55 + 11);
    }
    for (const c of cl){                                              // the group marker: a count in a ring
      const [x, y] = w2s(c.lead.x, c.lead.y), r = window.__width(c.lead) * 0.62;
      ctx.strokeStyle = teamColor(c.lead.side); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.fillStyle = '#05070b'; ctx.fillRect(x + r * 0.7 - 2, y - r * 0.7 - 11, 30, 15); ctx.fillStyle = teamColor(c.lead.side); ctx.textAlign = 'left';
      ctx.fillText('×' + c.n, x + r * 0.7, y - r * 0.7); ctx.textAlign = 'center';
    }
    ctx.restore();
    const r = cv.getBoundingClientRect(), W = 900, H = 640;
    return { x: r.left + cw / 2 - W / 2, y: r.top + ch / 2 - H / 2, width: W, height: H };
  }, [mode, z]);
  return (await page.screenshot({ clip: box, type: 'png' })).toString('base64');
};
for (const mode of Object.keys(NAME)){
  const rows = [];
  for (const page of [battle, group]){ const r = []; for (const z of ZOOMS) r.push(await panel(page, mode, z)); rows.push(r); }
  const out = await group.evaluate(async ([rows, zooms, title]) => {
    const load = b => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.src = 'data:image/png;base64,' + b; });
    const ims = await Promise.all(rows.flat().map(load));
    const gap = 24, top = 64, W = ims[0].width, H = ims[0].height, c = document.createElement('canvas');
    c.width = W * 3 + gap * 4; c.height = (H + top) * 2 + gap; const g = c.getContext('2d');
    g.fillStyle = '#05070b'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#d6dde6'; g.font = '600 30px Inter, system-ui, sans-serif';
    const scene = ['Blue 1, twenty minutes in', 'Grey Air group 1, its whole wing up'];
    ims.forEach((im, i) => { const row = Math.floor(i / 3), col = i % 3, x = gap + col * (W + gap), y = row * (H + top);
      g.drawImage(im, x, y + top); g.fillText(title + ' · ' + scene[row] + ' · ' + (zooms[col] === 1 ? 'whole map' : zooms[col] + '× zoom'), x, y + 44); });
    return c.toDataURL('image/png').split(',')[1];
  }, [rows, ZOOMS, NAME[mode]]);
  writeFileSync(resolve(ROOT, `docs/air-icons-${mode}.png`), Buffer.from(out, 'base64'));
  console.log('wrote', mode);
}
await browser.close();
