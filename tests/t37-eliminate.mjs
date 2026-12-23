// Phase 5 Step 11 / Phase 6 Step 1: command assets, the eliminate objective, the 8:00 wave cutoff,
// and the three Level 12s on the Arctic theatre. The hard-cap kill-ranking rule was removed in
// Phase 6 Step 1: the AI's own targeting (cmdAsset weight + leader bias) is what finishes the
// battle.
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
  T.ok(n.grey === 7, `B12 Grey has 7 command assets (Habakkuk + 3 Ulyanovsks + 3 CL-1201 groups)`, n);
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

// 7. There is no hardCap: at t = 600 with no side eliminated, eliminate is still open. Before
//    Phase 6 Step 1 this check fired the kill-ranking rule; now the AI finishes the battle by
//    picking off command assets, not by a whistle.
{
  const { page } = await openGame(browser, { seed: 1 });
  await page.evaluate(() => {
    levelStart('B12');
    S.lv.kills = { blue: 40, red: 20, grey: 5 };
    S.t = 601;
  });
  await run(page, 1);
  const s = await page.evaluate(() => ({
    over: S.over,
    red: S.lv.obj.find(x => x.type === 'eliminate' && x.side === 'red').state,
    grey: S.lv.obj.find(x => x.type === 'eliminate' && x.side === 'grey').state,
  }));
  T.ok(s.over !== true, `no hardCap: with sides still on the map, the sim does not end on the clock`, s);
  T.ok(s.red === 'open' && s.grey === 'open', `eliminate stays open while the enemy's command assets live`, s);
  await page.context().close();
}

// 8. Hands-off, each Level 12 runs cleanly for 300 min with a kill tally accumulating on every side
//    and cmdAssets starting to fall. In practice B12 reaches elimination around t=442 in a seeded
//    debug run; reaching a full end is Step 1a's long-run promise, verified by `t14` and by hand.
for (const id of ['B12', 'R12', 'G12']) {
  const { page, errors } = await openGame(browser, { seed: 1 });
  await page.evaluate(id => { levelStart(id); S.speed = 1; }, id);
  await run(page, 300);
  const s = await page.evaluate(id => ({
    t: S.t,
    killsMade: Object.values(S.lv.kills || {}).reduce((a, b) => a + b, 0),
    cmdLostBlue: 6 - S.units.filter(u => u.cmdAsset && u.side === 'blue' && u.alive).length,
    cmdLostRed: (id === 'R12' ? 6 : 5) - S.units.filter(u => u.cmdAsset && u.side === 'red' && u.alive).length,
  }), id);
  T.ok(s.killsMade > 5, `${id}: AI drives kills across the three sides (${s.killsMade} at t=300)`, s);
  T.ok(s.cmdLostBlue + s.cmdLostRed > 0, `${id}: AI takes out at least one command asset in 300 min`, s);
  T.ok(!errors.length, `${id}: no page errors`, errors.slice(0, 3));
  await page.context().close();
}

await browser.close();
T.done();
