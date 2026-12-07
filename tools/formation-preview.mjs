// Draws the Grey Team's air group in V formations, each aircraft with the game's own drawing, to one scale, in the Grey
// Team's colour, for the designer to check before the formation goes into the game. Two readings side by side.
// Run: node tools/formation-preview.mjs   (writes docs/air-group-formation.png)
import { launch, openGame, ROOT } from '../tests/lib.mjs';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
// slots in steps: x across (negative is left), y back from the CL-1201 at the point
const MAIN = [['CL1201', 0, 0], ['AN225', -1, 1], ['AN225', 1, 1], ['AN225', -2, 2], ['AN225', 2, 2]];
const LAYOUTS = [
  { name: 'A: flanking Vs of 3, the last 2 A380s in a V behind', slots: MAIN.concat([
    ['A380', -4.5, 1.5], ['A380', -5.5, 2.5], ['A380', -3.5, 2.5],      // left flanking V
    ['A380', 4.5, 1.5], ['A380', 3.5, 2.5], ['A380', 5.5, 2.5],         // right flanking V
    ['A380', -1, 4], ['A380', 1, 4]]) },                                 // behind the main V
  { name: 'B: flanking Vs of 4, nothing behind', slots: MAIN.concat([
    ['A380', -4.5, 1.5], ['A380', -3.5, 2.5], ['A380', -5.5, 2.5], ['A380', -6.5, 3.5],
    ['A380', 4.5, 1.5], ['A380', 3.5, 2.5], ['A380', 5.5, 2.5], ['A380', 6.5, 3.5]]) },
];
const browser = await launch();
const { page } = await openGame(browser, { seed: 1, viewport: { width: 1600, height: 1000 } });
const png = await page.evaluate(LAYOUTS => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' }));
  const PX = 0.8, STEP = 104, PW = 1600, PH = 860, W = PW, H = 120 + PH*LAYOUTS.length;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#0B1117'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#E6EDF2'; g.font = '600 34px system-ui, sans-serif'; g.fillText('Grey Team air group in V formation: two readings', 30, 52);
  g.font = '19px system-ui, sans-serif'; g.fillStyle = '#9FB0BC';
  g.fillText('1 CL-1201, 4 An-225s and 8 A380s, as the order of battle gives them. Drawn by the game, to one scale; flying up the page. Slots shown about 4 nm apart.', 30, 86);
  const keepSc = airSc, keepCtx = ctx, keepSpr = UI.spr; airSc = () => PX/1.178; UI.spr = 0; cam.k = 1; cam.x = 0; cam.y = 0; S.sel = [];
  const grey = FORCES.TEAMS.grey.color;
  LAYOUTS.forEach((L, li) => {
    const oy = 120 + li*PH, cx = W/2, top = oy + 150;
    g.strokeStyle = '#22303B'; g.strokeRect(14, oy, W - 28, PH - 16);
    g.fillStyle = grey; g.font = '600 26px system-ui, sans-serif'; g.fillText(L.name, 34, oy + 40);
    // the direction of flight
    g.strokeStyle = '#9FB0BC'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, oy + 300); g.lineTo(80, oy + 140); g.stroke();
    g.beginPath(); g.moveTo(68, oy + 158); g.lineTo(80, oy + 138); g.lineTo(92, oy + 158); g.stroke();
    g.fillStyle = '#9FB0BC'; g.font = '16px system-ui, sans-serif'; g.fillText('heading', 52, oy + 322);
    // the V lines, faint, so each V reads as one
    const P = s => [cx + s[1]*STEP, top + s[2]*STEP];
    const vee = (a, b, d) => { g.strokeStyle = '#3A3050'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P(b)); g.lineTo(...P(d)); g.stroke(); g.setLineDash([]); };
    const sl = L.slots;
    vee(sl[3], sl[0], sl[4]);
    if (li === 0) { vee(sl[6], sl[5], sl[7]); vee(sl[9], sl[8], sl[10]); g.strokeStyle = '#3A3050'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(...P(sl[11])); g.lineTo(...P(sl[12])); g.stroke(); g.setLineDash([]); }
    else { vee(sl[6], sl[5], sl[8]); vee(sl[10], sl[9], sl[12]); }
    ctx = g;
    for (const [t, x, y] of sl) {
      const [px, py] = P([t, x, y]);
      const u = { id: -1, type: t, T: TYPE[t], side: 'grey', x: px, y: py, hdg: -Math.PI/2, alive: true, hp: TYPE[t].hp || 1, bvr: 0, wvr: 0, asm: 0, load: 'aam', aboard: {} };
      try { drawUnit(u); } catch (e) { g.fillStyle = 'red'; g.fillText(String(e), px, py); }
      g.fillStyle = '#C9D3DA'; g.font = '15px system-ui, sans-serif'; g.textAlign = 'center';
      g.fillText(TYPE[t].n, px, py + (t === 'CL1201' ? 78 : 46)); g.textAlign = 'left';
    }
    // the widths
    g.fillStyle = '#8A9AA6'; g.font = '16px system-ui, sans-serif';
    const notes = li === 0
      ? ['Main V: CL-1201 at the point, two An-225s on each arm: 5 wide.', 'One V of 3 A380s off each side of the main V.', 'The other 2 A380s behind the main V.']
      : ['Main V: CL-1201 at the point, two An-225s on each arm: 5 wide.', 'One V of 4 A380s off each side: 1 on the inner arm, 2 on the outer.', 'All 8 A380s used in the flanks; nothing behind.'];
    notes.forEach((n, i) => g.fillText(n, 34, oy + PH - 100 + i*24));
  });
  ctx = keepCtx; airSc = keepSc; UI.spr = keepSpr;
  return c.toDataURL('image/png');
}, LAYOUTS);
const file = resolve(ROOT, 'docs/air-group-formation.png');
writeFileSync(file, Buffer.from(png.split(',')[1], 'base64'));
console.log('wrote', file);
await browser.close();
