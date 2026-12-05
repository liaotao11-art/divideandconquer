// Phase 1: the level loader and the objectives. Every level's forces add up against its order-of-battle groups; Blue 1 and
// Red 1 start with what their tables say; waves come on time; the hold-air rule is the designer's; each kind of objective
// is met or failed by a scripted run; and Blue 1 and Red 1 play hands-off from start to finish with no errors.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t14 levels');
const browser = await launch();
const count = () => { const by = {}; for (const u of S.units) if (u.alive) by[u.side + ':' + u.type] = (by[u.side + ':' + u.type] || 0) + 1; return by; };

{
  const { page, errors } = await openGame(browser, { seed: 11 });
  // every level adds up; a level that takes more than its group has is refused
  const chk = await page.evaluate(() => {
    const all = Object.keys(LEVELS).map(id => [id, levelCheck(LEVELS[id])]);
    const bad = levelCheck({ id: 'X', start: { blue: [{ group: 'b-csg5', take: { CVN: 3 } }, { group: 'no-such', take: { F18: 1 } }] }, waves: { red: [{ units: { NOPE: 1 } }] } });
    let threw = false; LEVELS.X = { id: 'X', theatre: 'luzon', start: { blue: [{ group: 'b-csg5', take: { CVN: 3 } }] }, win: [], lose: [] };
    try { levelStart('X'); } catch (e) { threw = /does not add up/.test(e.message); } delete LEVELS.X;
    return { all, bad, threw };
  });
  for (const [id, b] of chk.all) T.ok(!b.length, `${id}: its forces add up against its order-of-battle groups`, b);
  T.ok(chk.bad.length === 3 && chk.threw, 'a level that overdraws a group, names a missing group or an unknown type is refused', chk.bad);

  // Blue 1's start, its first wave, and the screen drawing it
  const b1 = await page.evaluate(count => { levelStart('B1'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), side: S.cfg.side, fog: S.cfg.fog, box: S.box, obj: S.lv.obj.map(o => o.role + ':' + o.type), cv: S.units.filter(u => u.lvTag === 'cv').length }; }, count.toString());
  T.ok(JSON.stringify(b1.by) === JSON.stringify({ 'blue:CVN': 1, 'blue:CG': 1, 'blue:DDG': 2, 'blue:F18': 8, 'blue:E2D': 1 }), 'B1 starts with the carrier group, 8 Super Hornets and a Hawkeye', b1.by);
  T.ok(b1.side === 'blue' && b1.fog === 'strict' && JSON.stringify(b1.box) === JSON.stringify([110, 230, 530, 530]) && b1.cv === 1, 'B1: Blue, strict fog, the Luzon Strait, the carrier tagged', b1);
  T.ok(JSON.stringify(b1.obj) === JSON.stringify(['win:holdAir', 'lose:protect']), 'B1: hold the air over the Bashi Channel; lose if the carrier goes', b1.obj);
  await run(page, 19.5);
  const w0 = await page.evaluate(() => S.units.filter(u => u.side === 'red').length);
  await run(page, 1);
  const w1 = await page.evaluate(() => { hud(); draw(); return S.units.filter(u => u.side === 'red').length; });
  T.ok(w0 === 0 && w1 === 4, 'B1: the first wave of 4 J-10Cs arrives at 0:20, not before', { before: w0, after: w1 });

  // the hold-air rule: at least one of yours, and more than twice all the hostile aircraft together
  const rule = await page.evaluate(() => {
    const z = { x0: 400, y0: 400, x1: 440, y1: 440 }, put = (side, n) => { for (let i = 0; i < n; i++) levelAdd('F18', 410 + i, 420, { side }); };
    const test = (b, r) => { const keep = S.units; S.units = []; put('blue', b); put('red', r); const a = zoneAir(z, 'blue'); S.units = keep; return a.held; };
    return { '0v0': test(0, 0), '1v0': test(1, 0), '2v1': test(2, 1), '3v1': test(3, 1), '4v2': test(4, 2), '5v2': test(5, 2) };
  });
  T.ok(JSON.stringify(rule) === JSON.stringify({ '0v0': false, '1v0': true, '2v1': false, '3v1': true, '4v2': false, '5v2': true }), 'hold-air: 1 v 0 holds, 2 v 1 and 4 v 2 do not, 3 v 1 and 5 v 2 do', rule);

  // protect: lose the carrier and the level is lost, saying why
  const pr = await page.evaluate(() => { kill(S.units.find(u => u.lvTag === 'cv'), 'sunk'); step(0.02); return Object.assign({ over: S.over }, S.lv.result); });
  T.ok(pr && pr.over && pr.won === false && /carrier was lost/.test(pr.why), 'protect: losing the carrier loses Blue 1', pr);

  // holdAir failed: with no Blue aircraft over the channel, the level is lost once 60% of 3 hours can no longer be had
  const ha = await page.evaluate(() => {
    levelStart('B1'); for (const u of S.units) if (!u.T.ship && u.side === 'blue') u.alive = false;
    let t = 0; while (!S.lv.result && t < 200 * 50) { step(0.02); t++; }
    return { r: S.lv.result, held: S.lv.obj[0].held };
  });
  T.ok(ha.r && !ha.r.won && /can no longer be held/.test(ha.r.why) && Math.abs(ha.r.t - 72) < 1.5, 'holdAir: with no air over the channel, Blue 1 is lost at 1:12, when 60% of 3:00 is out of reach', ha);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'B1 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

{
  const { page, errors } = await openGame(browser, { seed: 12 });
  const r1 = await page.evaluate(count => { levelStart('R1'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), side: S.cfg.side, box: S.box, obj: S.lv.obj.map(o => o.role + ':' + o.type) }; }, count.toString());
  T.ok(JSON.stringify(r1.by) === JSON.stringify({ 'red:J10': 12, 'red:FLK': 6, 'red:KJ500': 1 }), 'R1 starts with 12 J-10Cs, 6 J-16s and a KJ-500', r1.by);
  T.ok(r1.side === 'red' && JSON.stringify(r1.box) === JSON.stringify([-450, 300, 60, 600]), 'R1: Red, in the South China Sea', r1);
  // killCount: the 10th Blue fighter shot down by Red ends the level, won; one lost to its own fuel does not count
  const kc = await page.evaluate(() => {
    const shooter = S.units.find(u => u.side === 'red' && u.type === 'J10'), out = [];
    for (let i = 0; i < 11; i++) { const b = levelAdd(i % 2 ? 'F16' : 'FCK1', 0, 400, { side: 'blue' }); b.killFrom = shooter.id; kill(b, i === 0 ? 'flameout' : 'shot'); step(0.02); out.push(S.lv.kills.red || 0); if (S.lv.result) break; }
    return { out, r: S.lv.result };
  });
  T.ok(kc.r && kc.r.won && kc.out[0] === 0 && kc.out[kc.out.length - 1] === 10 && kc.out.length === 11, 'killCount: the 10th kill wins Red 1; a flameout is no kill', kc);
  // unitsLost: the 8th Red fighter lost loses it
  const ul = await page.evaluate(() => {
    levelStart('R1'); const js = S.units.filter(u => u.side === 'red' && u.T.fighter); let n = 0;
    for (const u of js) { kill(u, 'shot'); step(0.02); n++; if (S.lv.result) break; }
    return { n, r: S.lv.result };
  });
  T.ok(ul.r && !ul.r.won && ul.n === 8 && /8 of your jets lost/i.test(ul.r.why), 'unitsLost: the 8th Red jet lost loses Red 1', ul);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'R1 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

// the gate: Blue 1 and Red 1, hands-off, from start to finish
for (const [id, seed] of [['B1', 3], ['R1', 4]]) {
  const { page, errors } = await openGame(browser, { seed });
  await page.evaluate(id => { levelStart(id); S.speed = 1; }, id);
  let r = null, maxTurn = 0, bad = [];
  for (let m = 0; m < 200 && !r; m += 10) {
    await run(page, 10);
    const s = await page.evaluate(() => {
      hud(); draw();
      const alive = S.units.filter(u => u.alive);
      return { r: S.lv.result, turn: S.lv.turn.length,
        bad: alive.filter(u => (u.T.ship && onLand(u.x, u.y)) || (!u.lvHome && (u.x < BX0 - 5 || u.x > BX1 + 5 || u.y < BY0 - 5 || u.y > BY1 + 5))).map(u => u.cs + '@' + u.x.toFixed(0) + ',' + u.y.toFixed(0)) };
    });
    r = s.r; maxTurn = Math.max(maxTurn, s.turn); bad = bad.concat(s.bad);
  }
  const end = await page.evaluate(() => ({ kills: S.lv.kills, lost: S.lv.lost, obj: S.lv.obj.map(o => o.type + ':' + o.state), over: S.over }));
  T.ok(r && end.over, `${id} (seed ${seed}) plays hands-off to an end: ${r ? (r.won ? 'won' : 'lost') + ' at ' + Math.floor(r.t / 60) + ':' + String(Math.round(r.t % 60)).padStart(2, '0') : 'no end'}`, { r, end });
  T.ok(Object.keys(end.kills).length === 2, `${id}: both sides shot something down`, end);
  T.ok(!bad.length, `${id}: no ship on land, nothing outside the box but jets leaving over their home edge`, bad.slice(0, 5));
  if (id === 'R1') T.ok(maxTurn > 0, 'R1: Red\'s jets go home to Hainan to turn round', { maxTurn });
  T.ok(!errors.length && !(await stepErrors(page)).length, `${id}: no page or step errors`, errors.slice(0, 3));
  await page.context().close();
}
await browser.close(); T.done();
