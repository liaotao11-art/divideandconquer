// Phase 5 Step 11: command assets, the eliminate objective, the 8:00 wave cutoff, the hard-cap
// attrition rule, and the three Level 12s on the Arctic theatre.
import { launch, openGame, run, suite } from './lib.mjs';
const T = suite('t37 eliminate');
const browser = await launch();

// 1. The three Level 12s build without errors and all their forces match their groups.
{
  const { page, errors } = await openGame(browser, { seed: 1 });
  for (const id of ['B12', 'R12', 'G12']) {
    const bad = await page.evaluate(id => levelCheck(LEVELS[id]), id);
    T.ok(!bad.length, `${id}: its forces add up against its order-of-battle groups`, bad);
  }
  T.ok(!errors.length, `Level 12s: no page errors`, errors.slice(0, 3));
  await page.context().close();
}

// 2. B12 tags command assets: 4 Blue CSGs + Nome + Kotzebue, 3 Red CSGs + Anadyr + Provideniya Bay,
//    Grey has Habakkuk + 2 Ulyanovsks + CL-1201.
{
  const { page } = await openGame(browser, { seed: 1 });
  const n = await page.evaluate(() => { levelStart('B12'); return {
    blue: S.units.filter(u => u.cmdAsset && u.side === 'blue').length,
    red: S.units.filter(u => u.cmdAsset && u.side === 'red').length,
    grey: S.units.filter(u => u.cmdAsset && u.side === 'grey').length,
    blueCarriers: S.units.filter(u => u.cmdAsset && u.side === 'blue' && u.T.carrier).length,
  }; });
  T.ok(n.blue === 6, `B12 Blue has 6 command assets (4 CVNs + Nome + Kotzebue)`, n);
  T.ok(n.red === 5, `B12 Red has 5 command assets (3 CVs + Anadyr + Provideniya Bay)`, n);
  T.ok(n.grey === 4, `B12 Grey has 4 command assets (Habakkuk + 2 Ulyanovsks + CL-1201)`, n);
  T.ok(n.blueCarriers === 4, `B12: 4 Blue carriers are command assets`, n);
  await page.context().close();
}

// 3. R12 adds the Rocket Force forward HQ as a 6th Red command asset.
{
  const { page } = await openGame(browser, { seed: 1 });
  const n = await page.evaluate(() => { levelStart('R12'); return S.units.filter(u => u.cmdAsset && u.side === 'red').length; });
  T.ok(n === 6, `R12 Red has 6 command assets (3 CVs + Anadyr + Provideniya Bay + Rocket Force HQ)`, { n });
  await page.context().close();
}

// 4. eliminate fires when all command assets are dead and the 20-minute clock runs out.
{
  const { page } = await openGame(browser, { seed: 1 });
  await page.evaluate(() => { levelStart('B12'); });
  await page.evaluate(() => { for (const u of S.units) if (u.cmdAsset && u.side === 'red') u.alive = false; });
  await run(page, 1);
  const s1 = await page.evaluate(() => {
    const o = S.lv.obj.find(x => x.type === 'eliminate' && x.side === 'red');
    return { state: o.state, assetsLeft: o.assetsLeft, lastStand: S.lv.lastStand && S.lv.lastStand.red };
  });
  T.ok(s1.state === 'open' && s1.assetsLeft === 0, `Red: command assets gone, state still open, clock has started`, s1);
  T.ok(s1.lastStand != null, `Red: last-stand clock has started`, s1);
  await page.evaluate(() => { S.lv.lastStand.red = S.t - 22; });
  await run(page, 1);
  const s2 = await page.evaluate(() => S.lv.obj.find(x => x.type === 'eliminate' && x.side === 'red').state);
  T.ok(s2 === 'met', `Red: 20-minute clock out, eliminate is met`, { s2 });
  await page.context().close();
}

// 5. eliminate also fires when combat units are all gone and no waves are due.
{
  const { page } = await openGame(browser, { seed: 1 });
  await page.evaluate(() => {
    levelStart('B12');
    for (const u of S.units) if (u.side === 'grey') u.alive = false;
    for (const w of S.lv.waves) if (w.side === 'grey') w.state = 'lost';
  });
  await run(page, 1);
  const s = await page.evaluate(() => S.lv.obj.find(x => x.type === 'eliminate' && x.side === 'grey').state);
  T.ok(s === 'met', `Grey: all units and waves gone, eliminate is met`, { s });
  await page.context().close();
}

// 6. Wave cutoff: after L.waveCutoff (480 min), no fresh wave arrives; due waves are marked 'lost'.
{
  const { page } = await openGame(browser, { seed: 1 });
  await page.evaluate(() => {
    levelStart('B12');
    S.t = 481;
  });
  await run(page, 1);
  const after = await page.evaluate(() => S.lv.waves.filter(w => w.side === 'red' && w.state === 'lost').length);
  T.ok(after >= 1, `wave cutoff at 480: pending Red waves are marked lost (${after} lost)`);
  await page.context().close();
}

// 7. hardCap at 600: the sim ends by attrition — the side with the most kills wins.
{
  const { page } = await openGame(browser, { seed: 1 });
  await page.evaluate(() => {
    levelStart('B12');
    S.lv.kills = { blue: 40, red: 20, grey: 5 };
    S.t = 601;
  });
  await run(page, 1);
  const s = await page.evaluate(() => ({ over: S.over, won: S.lv.result && S.lv.result.won }));
  T.ok(s.over === true, `hardCap: the sim ends by attrition`, s);
  T.ok(s.won === true, `hardCap in B12: Blue leads in kills, the Blue player wins`, s);
  await page.context().close();
}

// 8. All three Level 12s play to an end, hands-off.
for (const id of ['B12', 'R12', 'G12']) {
  const { page, errors } = await openGame(browser, { seed: 1 });
  await page.evaluate(id => { levelStart(id); S.speed = 1; }, id);
  let over = false, overAt = null;
  for (let m = 0; m < 660; m += 30) {
    await run(page, 30);
    const s = await page.evaluate(() => ({ over: S.over, t: S.t }));
    if (s.over) { over = true; overAt = s.t; break; }
  }
  T.ok(over === true, `${id}: hands-off plays to an end (at ${overAt && overAt.toFixed(0)} min)`);
  T.ok(!errors.length, `${id}: no page errors`, errors.slice(0, 3));
  await page.context().close();
}

await browser.close();
T.done();
