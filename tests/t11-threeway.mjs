// Phase 0 gate: a three-way skirmish of existing units (skirmish3: the whole war plus a Grey force of Red's types flying
// Red's AI) soaked for 120 game minutes with the player as Blue and as Red. No errors; all three sides in it; every side
// fires on both of the others; no Grey unit ever changes side; and what a step costs, against a two-sided battle.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const MINUTES = +(process.env.SOAK3_MIN || 120);
const T = suite(`t11 three-way skirmish, ${MINUTES}-minute soak`);
const browser = await launch();
for (const [side, seed] of [['blue', 31], ['red', 37]]) {
  const { page, errors } = await openGame(browser, { seed });
  // what a step costs in an ordinary two-sided battle, for comparison
  const ms2 = await page.evaluate(() => { CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' })); for (let i = 0; i < 250; i++) step(0.02); const t0 = performance.now(); for (let i = 0; i < 500; i++) step(0.02); return (performance.now() - t0) / 500; });
  await page.evaluate(side => {
    window.SH = {}; const tally = (k) => { SH[k] = (SH[k] || 0) + 1; };
    const f0 = fire; fire = function (sh, tg) { if (sh && tg) tally(sh.side + '>' + tg.side); return f0.apply(this, arguments); };
    const a0 = fireAsm; fireAsm = function (sh, tg) { if (sh && tg) tally(sh.side + '>' + tg.side); return a0.apply(this, arguments); };
    window.LOST = {}; const k0 = kill; kill = function (u) { if (u && u.alive) LOST[u.side] = (LOST[u.side] || 0) + 1; return k0.apply(this, arguments); };
    window.GREY = new Set(); const g0 = greySend; greySend = function () { const u = g0.apply(this, arguments); GREY.add(u); return u; };
    skirmish3({ side }); S.speed = 1;
    for (const u of S.units) if (u.side === 'grey') GREY.add(u);
  }, side);
  const start = await page.evaluate(() => ({ sides: S.sides.slice(), grey: S.units.filter(u => u.side === 'grey').length }));
  T.ok(JSON.stringify(start.sides) === JSON.stringify(['blue', 'red', 'grey']) && start.grey > 20, `${side}: the skirmish has all three sides (${start.grey} Grey units at the start)`, start);
  let t0 = Date.now(), steps = 0;
  for (let m = 0; m < MINUTES; m += 20) { steps += await run(page, 20); if (await page.evaluate(() => S.over)) break; }
  const wall = Date.now() - t0;
  const r = await page.evaluate(() => {
    const alive = S.units.filter(u => u.alive);
    return {
      t: S.t, over: !!S.over, shots: SH, lost: LOST, greySent: GREY.size,
      turned: [...GREY].filter(u => u.side !== 'grey').length,
      bad: alive.filter(u => !Number.isFinite(u.x) || !Number.isFinite(u.y) || (u.fuel != null && !Number.isFinite(u.fuel))).length,
      alive: { blue: alive.filter(u => u.side === 'blue').length, red: alive.filter(u => u.side === 'red').length, grey: alive.filter(u => u.side === 'grey').length },
      pics: Object.keys(S.pic || {}),
      ms3: (() => { const t0 = performance.now(); for (let i = 0; i < 100; i++) step(0.02); return (performance.now() - t0) / 100; })(),
    };
  });
  const errs = await stepErrors(page);
  T.note(`${side}: T+${r.t.toFixed(0)}, ${r.greySent} Grey units sent in all, alive now B${r.alive.blue} R${r.alive.red} G${r.alive.grey}; lost B${r.lost.blue || 0} R${r.lost.red || 0} G${r.lost.grey || 0}; shots ${JSON.stringify(r.shots)}`);
  T.note(`${side}: a step costs ${r.ms3.toFixed(2)} ms in the three-way battle (late, with its waves spent) against ${ms2.toFixed(2)} ms two-sided; ${steps} steps took ${(wall / 1000).toFixed(0)} s`);
  T.ok(!errs.length, `${side}: no errors in any step`, errs.slice(0, 3));
  T.ok(!errors.length, `${side}: no page errors (a unit's step that throws is reported here)`, errors.slice(0, 3));
  T.ok(r.over ? r.t > 30 : r.t >= MINUTES - 0.5, `${side}: ran ${r.over ? 'to a result' : 'the full ' + MINUTES + ' minutes'}`, r.t);
  T.ok(r.bad === 0, `${side}: every unit has a real position and fuel`, r.bad);
  for (const pair of ['blue>red', 'red>blue', 'blue>grey', 'grey>blue', 'red>grey', 'grey>red'])
    T.ok((r.shots[pair] || 0) > 0, `${side}: ${pair.replace('>', ' fired on ')} (${r.shots[pair] || 0} rounds)`);
  T.ok((r.lost.grey || 0) > 0 && (r.lost.red || 0) > 0 && (r.lost.blue || 0) > 0, `${side}: every side lost units`, r.lost);
  T.ok(r.turned === 0, `${side}: no Grey unit ever changed side`, r.turned);
  T.ok(JSON.stringify(r.pics) === JSON.stringify(['blue', 'red', 'grey']), `${side}: three sensor pictures`, r.pics);
  await page.context().close();
}
await browser.close(); T.done();
