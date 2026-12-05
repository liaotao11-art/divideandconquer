// Soaks: a full battle left to itself for 150 game minutes as Blue and as Red (with Blue's second seed too), no orders given.
// Checks: no errors thrown in a step or on the page, every unit has a real position and fuel, the missile list does not run away,
// and the battle either ends with a result or is still running at the end.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const MINUTES = +(process.env.SOAK_MIN || 150);
const T = suite(`t04 ${MINUTES}-minute soaks`);
const browser = await launch();
for (const [side, seed] of [['blue', 3], ['red', 5]]) {
  const { page, errors } = await openGame(browser, { seed });
  await page.evaluate(side => { CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side })); S.speed = 1; }, side);
  let t = 0, maxMsl = 0, worstFrame = 0;
  for (let m = 0; m < MINUTES; m += 10) {
    const t0 = Date.now(); await run(page, 10); worstFrame = Math.max(worstFrame, Date.now() - t0);
    const info = await page.evaluate(() => ({ t: S.t, over: S.over, msl: S.missiles.length }));
    t = info.t; maxMsl = Math.max(maxMsl, info.msl); if (info.over) break;
  }
  const r = await page.evaluate(() => {
    const alive = S.units.filter(u => u.alive);
    return {
      t: S.t, over: !!S.over, alive: alive.length, redAir: alive.filter(u => u.side === 'red' && u.T.fighter).length, blueAir: alive.filter(u => u.side === 'blue' && u.T.fighter).length,
      badPos: alive.filter(u => !Number.isFinite(u.x) || !Number.isFinite(u.y)).length,
      badFuel: alive.filter(u => u.fuel != null && !Number.isFinite(u.fuel)).length,
      result: battleResult(), log: S.log.length,
    };
  });
  const errs = await stepErrors(page);
  T.note(`${side}: reached T+${r.t.toFixed(0)} min, over=${r.over}, ${r.alive} units alive, ${r.blueAir} Blue and ${r.redAir} Red fighters, ${r.result.troops} troops ashore, air share ${(r.result.air * 100).toFixed(0)}%, peak ${maxMsl} missiles in the air`);
  T.ok(!errs.length, `${side}: no errors in any step`, errs.slice(0, 3));
  T.ok(!errors.length, `${side}: no page errors`, errors.slice(0, 3));
  T.ok(r.badPos === 0 && r.badFuel === 0, `${side}: every unit has a real position and fuel`, r);
  T.ok(r.over ? r.t > 20 : r.t >= MINUTES - 0.5, `${side}: ran ${r.over ? 'to a result' : 'the full ' + MINUTES + ' minutes'}`, r.t);
  T.ok(maxMsl < 3000, `${side}: missile list stays bounded`, maxMsl);
  await page.context().close();
}
await browser.close(); T.done();
