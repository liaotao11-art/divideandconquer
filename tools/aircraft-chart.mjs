// Draws every aircraft in the game, each with the game's own drawing, at one scale, nose up, in its team's colour, and saves
// the chart as docs/aircraft-chart.png. Run: node tools/aircraft-chart.mjs
import { launch, openGame, ROOT } from '../tests/lib.mjs';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const PX = +(process.env.PX || 4);                   // pixels a metre on the chart
const browser = await launch();
const { page } = await openGame(browser, { seed: 1, viewport: { width: 1600, height: 1000 } });
const out = await page.evaluate(PX => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' }));
  const ground = T => T.ship || T.sub || T.sam || T.cdb || T.mlrs || T.owal || T.rdr || T.gpd;
  const types = Object.keys(TYPE).filter(t => !ground(TYPE[t]) && t !== 'LMU');
  // the game draws an aircraft at 1.178 drawing units a metre, times its icon scale; here that scale is fixed
  const K = PX/1.178, keepSc = airSc, keepCtx = ctx, keepSpr = UI.spr;
  airSc = () => K; UI.spr = 0; cam.k = 1; cam.x = 0; cam.y = 0; S.sel = [];
  const side = t => TYPE[t].s === 'grey' ? 'grey' : TYPE[t].s === 'red' ? 'red' : 'blue';
  const art = t => TYPE[t].pack && FORCES.art[TYPE[t].pack];
  const shots = [];
  for (const t of types) {
    const N = 1400, c = document.createElement('canvas'); c.width = c.height = N;
    ctx = c.getContext('2d');
    const u = { id: -1, type: t, T: TYPE[t], side: side(t), x: N/2, y: N/2, hdg: -Math.PI/2, alive: true, hp: TYPE[t].hp || 1, bvr: 0, wvr: 0, asm: 0, load: 'aam' };
    let err = null; try { drawUnit(u); } catch (e) { err = String(e); }
    const d = ctx.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y*N + x)*4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { shots.push({ t, err: err || 'nothing drawn' }); continue; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, cut = document.createElement('canvas'); cut.width = w; cut.height = h;
    cut.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
    const A = art(t);
    shots.push({ t, n: TYPE[t].n, side: side(t), w, h, url: cut.toDataURL(), span: A && A.span, len: A && A.L, k: TYPE[t].drawK || 1, err });
  }
  ctx = keepCtx; airSc = keepSc; UI.spr = keepSpr;
  return shots;
}, PX);
const bad = out.filter(s => !s.url); if (bad.length) console.log('not drawn:', JSON.stringify(bad));
// the chart: a row a team, largest first, on the game's dark background
const html = await page.evaluate(({ out, PX }) => {
  const TEAMS = [['blue', 'BLUE TEAM'], ['red', 'RED TEAM'], ['grey', 'GREY TEAM']], W = 2400, pad = 26, gap = 34;
  const imgs = Object.fromEntries(out.filter(s => s.url).map(s => [s.t, s]));
  const rows = []; let y = 120;
  for (const [side, name] of TEAMS) {
    const list = out.filter(s => s.url && s.side === side).sort((a, b) => b.w - a.w);
    rows.push({ head: name, side, y }); y += 44;
    let x = pad, rowH = 0, line = [];
    const flush = () => { for (const s of line) rows.push({ s, x: s.x, y: y + (rowH - s.h)/2 }); y += rowH + 58; x = pad; rowH = 0; line = []; };
    for (const s of list) { const cw = Math.max(s.w, 150); if (x + cw > W - pad) flush(); line.push(Object.assign({}, s, { x: x + (cw - s.w)/2, cw })); x += cw + gap; rowH = Math.max(rowH, s.h); }
    flush(); y += 20;
  }
  return { rows, H: y + 20, W };
}, { out, PX });
const shot = await page.evaluate(async ({ L, out, PX }) => {
  const c = document.createElement('canvas'); c.width = L.W; c.height = L.H; const g = c.getContext('2d');
  g.fillStyle = '#0B1117'; g.fillRect(0, 0, L.W, L.H);
  g.fillStyle = '#E6EDF2'; g.font = '600 38px system-ui, sans-serif'; g.fillText('Divide & Conquer: Indo-Pacific: every aircraft, to one scale', 26, 56);
  g.font = '20px system-ui, sans-serif'; g.fillStyle = '#9FB0BC';
  g.fillText(`Each drawn by the game itself, nose up, ${PX} pixels a metre (the scale bar is 20 m). The three flying carriers are drawn at 80% of their size, as on the map; the CL-1201 (171 m long, 341 m across) keeps its shape, 20% longer than the An-225.`, 26, 90);
  g.fillStyle = '#9FB0BC'; g.fillRect(L.W - 26 - 20*PX, 70, 20*PX, 4);
  const col = { blue: FORCES.TEAMS.blue.color, red: FORCES.TEAMS.red.color, grey: FORCES.TEAMS.grey.color };
  for (const r of L.rows) {
    if (r.head) { g.fillStyle = col[r.side]; g.font = '600 26px system-ui, sans-serif'; g.fillText(r.head, 26, r.y + 26); continue; }
    const s = r.s, im = new Image(); im.src = s.url; await im.decode(); g.drawImage(im, Math.round(r.x), Math.round(r.y));
    g.fillStyle = '#E6EDF2'; g.font = '17px system-ui, sans-serif'; g.textAlign = 'center';
    const cx = s.x + s.w/2, by = r.y + s.h + 22; g.fillText(s.n, cx, by);
    if (s.span) { g.fillStyle = '#8A9AA6'; g.font = '14px system-ui, sans-serif'; g.fillText(s.span.toFixed(1) + ' m span' + (s.k !== 1 ? ' (drawn ' + (s.span*s.k).toFixed(0) + ' m)' : '') + (s.len ? ', ' + (s.len*s.k).toFixed(0) + ' m long' : ''), cx, by + 18); }
    g.textAlign = 'left';
  }
  return c.toDataURL('image/png');
}, { L: html, out, PX });
const file = resolve(ROOT, 'docs/aircraft-chart.png');
writeFileSync(file, Buffer.from(shot.split(',')[1], 'base64'));
console.log('wrote', file, html.W + 'x' + html.H, out.filter(s => s.url).length, 'aircraft');
console.log(out.filter(s => s.url).map(s => `${s.t} ${s.w}px${s.span ? ' / ' + (s.span*s.k*PX).toFixed(0) + ' expected' : ''}`).join('\n'));
await browser.close();
