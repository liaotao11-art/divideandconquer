// Draws the Grey Team's air group in the shield V (reading A's A380s): the four An-225s fly the front and the arms of the V,
// the CL-1201 sits inside it, a V of three A380s flanks each side and the last two A380s fly behind. Each aircraft is drawn
// by the game in the Grey Team's colour; the shaded circles are each aircraft's 4 nm laser reach, brighter where they overlap.
// Run: node tools/formation-shield.mjs   (writes docs/air-group-shield-v.png)
import { launch, openGame, ROOT } from '../tests/lib.mjs';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const NM = 2.5;                                        // nautical miles a step
// slots in steps: x across (negative is left), y back from the front pair of An-225s
const SLOTS = [
  ['AN225', -1, 0], ['AN225', 1, 0], ['AN225', -2, 1], ['AN225', 2, 1],    // the shield: the front and both arms
  ['CL1201', 0, 0.8],                                                       // inside the V, behind the front pair
  ['A380', -3.2, 1.6], ['A380', -4.2, 2.4], ['A380', -2.2, 2.4],            // left flanking V
  ['A380', 3.2, 1.6], ['A380', 2.2, 2.4], ['A380', 4.2, 2.4],               // right flanking V
  ['A380', -0.7, 2.0], ['A380', 0.7, 2.0],                                  // behind the main V
];
const browser = await launch();
const { page } = await openGame(browser, { seed: 1, viewport: { width: 1600, height: 1000 } });
const res = await page.evaluate(({ SLOTS, NM }) => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' }));
  const PX = 0.8, STEP = 150, W = 1600, H = 1240, pnm = STEP/NM, cx = W/2, top = 330;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#0B1117'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#E6EDF2'; g.font = '600 34px system-ui, sans-serif'; g.fillText('Grey Team air group: shield V, with flanking Vs of 3 and 2 behind', 30, 52);
  g.font = '19px system-ui, sans-serif'; g.fillStyle = '#9FB0BC';
  g.fillText(`The An-225s fly the front and the arms; the CL-1201 flies inside the V. Flying up the page. Neighbours about ${NM} nm apart.`, 30, 86);
  g.fillText('Shading: each aircraft\'s 4 nm laser reach, brighter where several overlap. Aircraft drawn larger than the distances, to one scale with each other.', 30, 114);
  const grey = FORCES.TEAMS.grey.color, P = s => [cx + s[1]*STEP, top + s[2]*STEP];
  // the laser reach, added up where it overlaps
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const s of SLOTS) { const [x, y] = P(s); g.fillStyle = 'rgba(183,155,234,0.07)'; g.beginPath(); g.arc(x, y, HEL.rng*pnm, 0, Math.PI*2); g.fill(); }
  g.restore();
  // the V lines, faint: the shield's empty point ahead of the front pair, and each flanking V
  const line = pts => { g.strokeStyle = '#4A3E66'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.setLineDash([]); };
  line([P(SLOTS[2]), P(['', 0, -1]), P(SLOTS[3])]);
  line([P(SLOTS[6]), P(SLOTS[5]), P(SLOTS[7])]); line([P(SLOTS[9]), P(SLOTS[8]), P(SLOTS[10])]); line([P(SLOTS[11]), P(SLOTS[12])]);
  // the aircraft
  const keepSc = airSc, keepCtx = ctx, keepSpr = UI.spr; airSc = () => PX/1.178; UI.spr = 0; cam.k = 1; cam.x = 0; cam.y = 0; S.sel = [];
  ctx = g;
  for (const s of SLOTS) {
    const [px, py] = P(s), t = s[0];
    const u = { id: -1, type: t, T: TYPE[t], side: 'grey', x: px, y: py, hdg: -Math.PI/2, alive: true, hp: TYPE[t].hp || 1, bvr: 0, wvr: 0, asm: 0, load: 'aam', aboard: {} };
    drawUnit(u);
    g.fillStyle = '#E6EDF2'; g.font = '15px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText(TYPE[t].n, px, py + (t === 'CL1201' ? 78 : 46)); g.textAlign = 'left';
  }
  ctx = keepCtx; airSc = keepSc; UI.spr = keepSpr;
  // the direction of flight and the scale
  g.strokeStyle = '#9FB0BC'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, 420); g.lineTo(80, 260); g.stroke();
  g.beginPath(); g.moveTo(68, 278); g.lineTo(80, 258); g.lineTo(92, 278); g.stroke();
  g.fillStyle = '#9FB0BC'; g.font = '16px system-ui, sans-serif'; g.fillText('heading', 52, 442);
  g.fillRect(W - 60 - 4*pnm, 170, 4*pnm, 4); g.fillText('4 nm (laser reach)', W - 60 - 4*pnm, 162);
  // how many lasers cover each aircraft: its own and those of every aircraft within 4 nm
  const rows = SLOTS.map((s, i) => {
    let n = 0, by = 0; for (const q of SLOTS) { const d = Math.hypot(q[1] - s[1], q[2] - s[2])*NM; if (d <= HEL.rng) { n += TYPE[q[0]].hel || 0; if (q !== s) by++; } }
    return { n: TYPE[s[0]].n, x: s[1], lasers: n, by };
  });
  const sum = {}; for (const r of rows) { const k = r.n + (r.x < 0 ? ' (left)' : r.x > 0 ? ' (right)' : ''); (sum[k] = sum[k] || []).push(r); }
  g.fillStyle = '#C9D3DA'; g.font = '600 18px system-ui, sans-serif'; g.fillText('Laser cover: turrets that can reach a missile aimed at each aircraft (its own and its neighbours\' within 4 nm)', 30, H - 190);
  g.font = '16px system-ui, sans-serif'; g.fillStyle = '#9FB0BC';
  const lines = [
    `CL-1201: ${rows[4].lasers} turrets (her own 6, the front pair of An-225s' and the rear pair of A380s'); 20 hits.`,
    `Front An-225s: ${rows[0].lasers} turrets each; outer An-225s: ${rows[2].lasers} each; 10 hits each.`,
    `Flanking A380s: point ${rows[5].lasers}, outer ${rows[6].lasers}, inner ${rows[7].lasers}; rear A380s: ${rows[11].lasers} each; 7 hits each.`,
    `In the group: ${SLOTS.reduce((a, s) => a + (TYPE[s[0]].hel || 0), 0)} laser turrets; about ${Math.round((Math.max(...SLOTS.map(s => s[1])) - Math.min(...SLOTS.map(s => s[1])))*NM)} nm across and ${Math.round((Math.max(...SLOTS.map(s => s[2])) - Math.min(...SLOTS.map(s => s[2])))*NM)} nm deep.`,
  ];
  lines.forEach((l, i) => g.fillText(l, 30, H - 156 + i*28));
  return { png: c.toDataURL('image/png'), rows };
}, { SLOTS, NM });
const file = resolve(ROOT, 'docs/air-group-shield-v.png');
writeFileSync(file, Buffer.from(res.png.split(',')[1], 'base64'));
console.log('wrote', file); console.log(res.rows.map(r => `${r.n} ${r.x}: ${r.lasers} turrets, ${r.by} neighbours`).join('\n'));
await browser.close();
