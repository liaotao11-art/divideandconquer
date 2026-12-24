// Phase 3, step 6: playing as the Grey Team. The plot shows the Grey picture and nothing else; the buttons are the Grey
// Team's own (no Supercruise or Tanker); taps give Red-doctrine orders to its jets and move its ships; a hostile ship tapped
// with ships selected gets their missiles; Blue's own business is not announced; the strip, the objectives and the debrief
// work; at both test viewports.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t25 playing as the Grey Team');
const browser = await launch();

for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = vp.width + '×' + vp.height;
  const { page, errors } = await openGame(browser, { seed: 21, viewport: vp });
  // Grey's six Mirage 4000s and a Yak-44E over an arsenal ship; Red's J-16s 70 nm west, 420 nm west a second pair;
  // Blue's F-15EXs 70 nm east and two Burkes, 60 and 100 nm east
  await page.evaluate(() => {
    for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
    LEVELS.X = { id: 'X', name: 'Grey player test', theatre: 'philsea', player: 'grey', sides: ['grey', 'blue', 'red'],
      points: { g: [5320, 1800], w: [5250, 1800], far: [4900, 1800], e: [5390, 1800], d1: [5380, 1806], d2: [5420, 1806] }, zones: {}, home: { blue: 'east', red: 'west' },
      start: { grey: [{ group: 'g-habakkuk', take: { M4000: 6 }, at: 'g', order: { at: 'g' } }, { group: 'g-uly1', take: { YAK44: 1, AS01: 1 }, at: 'g', order: { at: 'g' } }],
               red: [{ group: 'r-plaaf', take: { FLK: 4 }, at: 'w', order: { at: 'w' } }, { group: 'r-plaaf', take: { FLK: 2 }, at: 'far', order: { at: 'far' } }],
               blue: [{ group: 'b-kadena', take: { F15EX: 4 }, at: 'e', order: { at: 'e' } }, { group: 'b-csg5', take: { DDG: 1 }, at: 'd1', order: { at: 'd1' } }, { group: 'b-csg5', take: { DDG: 1 }, at: 'd2', order: { at: 'd2' } }] },
      win: [{ type: 'killCount', side: 'grey', n: 99, cls: 'fighter', by: 999 }], lose: [] };
    levelStart('X'); S.speed = 1;
    S.units.find(u => u.type === 'AS01').ssmNext = 1e9;          // (her own salvoes held, so the ordered one can be told apart)
    for (const u of S.units) if (u.side !== 'grey') { u.bvr = 0; u.wvr = 0; u.asm = 0; }   // (nobody else shoots, so the picture stays put)
  });
  await run(page, 0.5);

  // the plot: the Grey picture only
  const fog = await page.evaluate(() => {
    const bad = S.units.filter(u => u.alive && u.side !== 'grey' && plotted(u) !== seenBy('grey', u)).map(u => u.type);
    const far = S.units.filter(u => u.side === 'red' && u.x < 5000);
    return { bad, mineAll: S.units.filter(u => u.alive && u.side === 'grey').every(plotted), farHidden: far.every(u => !plotted(u)), farN: far.length,
      blueSeen: S.units.filter(u => u.side === 'blue' && plotted(u)).length };
  });
  T.ok(!fog.bad.length && fog.mineAll && fog.farHidden && fog.farN === 2 && fog.blueSeen > 0,
    `${tag}: the plot holds all of Grey's own, and of Blue's and Red's only what the Grey picture holds (Red's far pair hidden)`, fog);

  // the buttons
  const btn = await page.evaluate(() => {
    hud(); const t = id => { const b = el(id); return b.style.display === 'none' ? '' : b.firstChild.textContent; };
    const none = t('a-dash') + t('a-def') + t('a-tank') + t('a-launch');
    S.sel = [S.units.find(u => u.type === 'AS01').id]; hud();
    return { none, dash: t('a-dash'), def: t('a-def'), tank: t('a-tank'), launch: t('a-launch'), launchDis: el('a-launch').disabled, wd: t('a-withdraw') + t('a-withdraw-sel'),
      mag: el('st-mag').textContent };
  });
  T.ok(!/Supercruise|Tanker|YJ-18/.test(btn.none + btn.launch) && btn.dash === 'Own judgement' && btn.def === 'Hold position' && btn.tank === 'Home' && /s$/.test(btn.launch) && !btn.launchDis && !btn.wd,
    `${tag}: the Grey Team's own buttons — own judgement, hold here, home, and the arsenal ship's missiles by name`, btn);
  T.ok(/fighters up/.test(btn.mag) && /^6/.test(btn.mag), `${tag}: the status strip counts Grey's fighters (6 up)`, btn.mag);

  // taps: pick up a Mirage, send it, then set it on a Blue fighter the Grey picture holds
  const tp = await page.evaluate(() => {
    S.sel = []; const m = S.units.find(u => u.type === 'M4000'); m.x -= 15; m.wp = null; const [sx, sy] = w2s(m.x, m.y);   // (one out of the bunch: a tap on a tangle takes them all)
   
    tap(sx, sy); const picked = S.sel.slice();
    const [qx, qy] = w2s(m.x, m.y + 30); tap(qx, qy); const mv = m.pOrder && { ...m.pOrder };
    const f = S.units.find(u => u.side === 'blue' && u.type === 'F15EX' && plotted(u)), [fx, fy] = w2s(f.x, f.y);
    tap(fx, fy); const at = m.pOrder && { ...m.pOrder };
    return { picked: picked.length === 1 && picked[0] === m.id, mv, at, f: f.id };
  });
  T.ok(tp.picked && tp.mv && tp.mv.kind === 'move' && tp.at && tp.at.kind === 'attack' && tp.at.tgt === tp.f,
    `${tag}: a tap picks up a Mirage; the sea sends it; a Blue fighter on the picture sets it on her`, tp);

  // Home: it turns for home; Own judgement lifts the order
  const hm = await page.evaluate(() => { const m = S.units.find(u => u.type === 'M4000'); S.sel = [m.id]; el('a-tank').onclick(); const r = { rtb: !!m.rtb };
    const n = S.units.filter(u => u.type === 'M4000')[1]; S.sel = [n.id]; n.pOrder = { kind: 'move', x: n.x, y: n.y }; el('a-dash').onclick(); r.lifted = !n.pOrder; return r; });
  T.ok(hm.rtb && hm.lifted, `${tag}: Home sends a Mirage home; Own judgement lifts another's order`, hm);

  // the arsenal ship: sent across the sea, then set on the farther Burke
  const sh0 = await page.evaluate(() => { const a = S.units.find(u => u.type === 'AS01'); S.sel = []; const [sx, sy] = w2s(a.x, a.y); tap(sx, sy);
    const sel = S.sel.slice(); const [qx, qy] = w2s(a.x, a.y - 20); tap(qx, qy); return { sel: sel[0] === a.id, y0: a.y, orbit: a.orbit && a.orbit.slice() }; });
  await run(page, 10);
  const sh1 = await page.evaluate(() => S.units.find(u => u.type === 'AS01').y);
  T.ok(sh0.sel && sh0.orbit && sh1 < sh0.y0 - 2, `${tag}: a tap picks up the arsenal ship and the sea sends her (moved ${Math.round(sh0.y0 - sh1)} nm)`, { sh0, sh1 });

  const sv = await page.evaluate(() => {
    const a = S.units.find(u => u.type === 'AS01'), d2 = S.units.filter(u => u.type === 'DDG').sort((p, q) => q.x - p.x)[0];
    const seen = seenBy('grey', d2), asm0 = a.asm; a.ssmNext = 1e9; S.sel = [a.id];
    const [dx, dy] = w2s(d2.x, d2.y); tap(dx, dy);
    return { seen, fired: asm0 - a.asm, at: [...new Set(S.missiles.filter(m => m.from === a.id && m.ssm).map(m => m.tgt))], d2: d2.id, set: a.ssmTgt };
  });
  T.ok(sv.seen && sv.fired > 0 && sv.at.length === 1 && sv.at[0] === sv.d2, `${tag}: a Burke tapped with the arsenal ship selected gets her salvo (${sv.fired}), the farther of the two, as ordered`, sv);

  // Blue's own business is not said to the Grey Team; Grey's is
  const sy = await page.evaluate(() => { const n = S.log.length; sayBlue('Blue business test'); sayMine('Grey business test'); return S.log.slice(n).map(l => l.text); });
  T.ok(sy.length === 1 && sy[0] === 'Grey business test', `${tag}: Blue's own lines are not said to the Grey Team`, sy);

  // the objectives card, and the debrief at the end
  const ob = await page.evaluate(() => levelIntroHtml());
  T.ok(!/undefined/.test(ob), `${tag}: the objectives card has no "undefined" in it when the level has no brief`);
  const db = await page.evaluate(() => { levelEnd(true, 'test'); return el('debriefbody').textContent; });
  T.ok(/Level won/.test(db) && /by Blue and Red|by Red and Blue/.test(db), `${tag}: the debrief counts against Blue and Red`, db.slice(0, 200));

  const se = await stepErrors(page);
  T.ok(!errors.length && !se.length, `${tag}: no page or step errors`, { errors: errors.slice(0, 3), se: se.slice(0, 3) });
  await page.close();
}
await browser.close();
T.done();
