// Phase 5 Step 4: unit tests for the salvo wave kind.
// Tests that salvo waves fire missiles at the right time, set the stock, choose targets,
// and that in-flight missiles process in levels.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t33 salvos');
const browser = await launch();

// helper: start B1 and clear all units for a custom scenario
async function sandbox(browser, seed = 60) {
  const { page, errors } = await openGame(browser, { seed });
  await page.evaluate(() => {
    levelStart('B1');
    S.units = []; S.byId = new Map(); S.cvns = []; S.cvrs = []; S.cvgs = [];
    S.lv.obj = []; S.lv.triggers = null;
    levelAdd('CVN', 200, 400, { side: 'blue' });
    // a dummy win objective so the level doesn't auto-end
    S.lv.obj = [{ role: 'win', state: 'open', held: 0, type: 'killCount', n: 999, by: 999 }];
  });
  return { page, errors };
}

// 1. wavePlan builds a salvo entry with the right fields
{
  const { page, errors } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const L = lvDef();
    L.waves = { red: [{ kind: 'salvo', missile: 'DF21D', n: 4, at: 90 }] };
    const plan = wavePlan(L);
    const w = plan[0];
    return { kind: w.kind, missile: w.missile, salvoN: w.salvoN, due: w.due, hasUnits: w.units != null, state: w.state };
  });
  T.ok(r.kind === 'salvo', 'wavePlan: salvo kind preserved', r);
  T.ok(r.missile === 'DF21D', 'wavePlan: missile type preserved', r);
  T.ok(r.salvoN === 4, 'wavePlan: salvo count preserved', r);
  T.ok(r.due === 90, 'wavePlan: due time correct', r);
  T.ok(!r.hasUnits, 'wavePlan: salvo wave has no units field', r);
  await page.context().close();
}

// 2. a salvo wave fires at the right time and sets the DF-21D stock
{
  const { page, errors } = await sandbox(browser, 61);
  const r = await page.evaluate(() => {
    S.asbmLeft = 0; S.df26Left = 0; S.asbm = [];
    S.lv.waves = [{ k: 'red0-0', kind: 'salvo', missile: 'DF21D', salvoN: 4, side: 'red', due: 2.0, state: 'due' }];
    // advance to t=1.5, before the wave is due
    for (let i = 0; i < 75; i++) step(0.02);
    const beforeState = S.lv.waves[0].state;
    const beforeAsbm = S.asbm.length;
    // advance past t=2.0
    for (let i = 0; i < 50; i++) step(0.02);
    const afterState = S.lv.waves[0].state;
    const afterAsbm = S.asbm.length;
    return { beforeState, beforeAsbm, afterState, afterAsbm };
  });
  T.ok(r.beforeState !== 'arrived', 'salvo: not fired before due time', r);
  T.ok(r.beforeAsbm === 0, 'salvo: no missiles in flight before due', r);
  T.ok(r.afterState === 'arrived', 'salvo: state is arrived after due', r);
  T.ok(r.afterAsbm >= 1, 'salvo: missiles in flight after firing', r);
  await page.context().close();
}

// 3. a DF-26B salvo sets the DF-26 stock
{
  const { page, errors } = await sandbox(browser, 62);
  const r = await page.evaluate(() => {
    S.asbmLeft = 0; S.df26Left = 0; S.asbm = [];
    S.lv.waves = [{ k: 'red0-0', kind: 'salvo', missile: 'DF26B', salvoN: 3, side: 'red', due: 1.0, state: 'due' }];
    for (let i = 0; i < 100; i++) step(0.02);
    const sv = S.asbm[0];
    return { k: sv ? sv.k : null, rvLen: sv ? sv.rv.length : 0 };
  });
  T.ok(r.k === 'DF26', 'DF-26B salvo: missile kind is DF26', r);
  T.ok(r.rvLen === 3, 'DF-26B salvo: 3 reentry vehicles', r);
  await page.context().close();
}

// 4. salvo targets enemy carrier when no explicit target
{
  const { page, errors } = await sandbox(browser, 63);
  const r = await page.evaluate(() => {
    const cv = S.units.find(u => u.type === 'CVN');
    cv.x = 300; cv.y = 200;
    S.asbm = [];
    S.lv.waves = [{ k: 'red0-0', kind: 'salvo', missile: 'DF21D', salvoN: 4, side: 'red', due: 1.0, state: 'due' }];
    for (let i = 0; i < 100; i++) step(0.02);
    const sv = S.asbm[0];
    // the carrier may drift; check the aim is at the carrier's actual position when the salvo fired
    const dX = Math.abs((sv ? sv.aim.x : 999) - cv.x);
    const dY = Math.abs((sv ? sv.aim.y : 999) - cv.y);
    return { dX, dY, hasSv: !!sv };
  });
  T.ok(r.hasSv && r.dX < 5 && r.dY < 5, 'salvo targets carrier: aim matches carrier position', r);
  await page.context().close();
}

// 5. salvo targets land defences when target:'land'
{
  const { page, errors } = await sandbox(browser, 64);
  const r = await page.evaluate(() => {
    // move the Blue carrier far away so the salvo picks the SAM
    const cv = S.units.find(u => u.type === 'CVN'); cv.x = 50; cv.y = 50; cv.spd = 0;
    // add a Blue SAM battery the salvo should target
    const sam = levelAdd('SAM', 400, 300, { side: 'blue' }); sam.mag = 10;
    S.asbm = [];
    S.lv.waves = [{ k: 'red0-0', kind: 'salvo', missile: 'DF26', salvoN: 4, side: 'red', due: 1.0, target: 'land', state: 'due' }];
    for (let i = 0; i < 100; i++) step(0.02);
    const sv = S.asbm[0];
    return { aimX: sv ? sv.aim.x : null, aimY: sv ? sv.aim.y : null };
  });
  T.ok(r.aimX === 400 && r.aimY === 300, 'salvo target:land aims at enemy SAM battery', r);
  await page.context().close();
}

// 6. salvo targets explicit coordinates
{
  const { page, errors } = await sandbox(browser, 65);
  const r = await page.evaluate(() => {
    S.asbm = [];
    S.lv.waves = [{ k: 'red0-0', kind: 'salvo', missile: 'DF21D', salvoN: 2, side: 'red', due: 1.0, target: [150, 250], state: 'due' }];
    for (let i = 0; i < 100; i++) step(0.02);
    const sv = S.asbm[0];
    return { aimX: sv ? sv.aim.x : null, aimY: sv ? sv.aim.y : null };
  });
  T.ok(r.aimX === 150 && r.aimY === 250, 'salvo target:[x,y] aims at explicit coordinates', r);
  await page.context().close();
}

// 7. in-flight missiles process in levels (the stepAsbm fix)
{
  const { page, errors } = await sandbox(browser, 66);
  const r = await page.evaluate(() => {
    S.asbm = [];
    // manually launch a salvo at an empty spot and step until it impacts
    S.asbmLeft = 4; S.asbmNext = 0;
    asbmLaunch(300, 300, 4, null);
    const sv0 = S.asbm[0];
    const tof = sv0.t1 - sv0.t0;
    // step halfway through — midcourse should be done
    const halfSteps = Math.ceil(tof * 0.6 / 0.02);
    for (let i = 0; i < halfSteps; i++) step(0.02);
    const mid = sv0.midDone ? true : false;
    // step past impact
    const restSteps = Math.ceil((tof + 2) / 0.02);
    for (let i = 0; i < restSteps; i++) step(0.02);
    const done = sv0.done ? true : false;
    return { mid, done, tof: Math.round(tof) };
  });
  T.ok(r.done, 'in-flight missiles process in levels: salvo reached impact', r);
  await page.context().close();
}

// 8. repeated salvo waves at different times
{
  const { page, errors } = await sandbox(browser, 67);
  const r = await page.evaluate(() => {
    S.asbm = [];
    S.lv.waves = [
      { k: 'red0-0', kind: 'salvo', missile: 'DF21D', salvoN: 2, side: 'red', due: 1.0, target: [100, 100], state: 'due' },
      { k: 'red1-0', kind: 'salvo', missile: 'DF26', salvoN: 3, side: 'red', due: 3.0, target: [400, 400], state: 'due' }
    ];
    // advance to t=2 — first salvo should have fired
    for (let i = 0; i < 100; i++) step(0.02);
    const after1 = S.asbm.length;
    const w0state = S.lv.waves[0].state;
    const w1state = S.lv.waves[1].state;
    // advance to t=4 — second salvo should have fired
    for (let i = 0; i < 100; i++) step(0.02);
    const after2 = S.asbm.filter(sv => !sv.done).length;
    const w1final = S.lv.waves[1].state;
    return { after1, w0state, w1state, w1final, after2 };
  });
  T.ok(r.w0state === 'arrived', 'repeated salvos: first salvo arrived', r);
  T.ok(r.w1state !== 'arrived', 'repeated salvos: second salvo not yet arrived at t=2', r);
  T.ok(r.w1final === 'arrived', 'repeated salvos: second salvo arrived by t=4', r);
  await page.context().close();
}

// 9. salvo wave does not block normal waves behind it
{
  const { page, errors } = await sandbox(browser, 68);
  const r = await page.evaluate(() => {
    S.asbm = [];
    S.lv.waves = [
      { k: 'red0-0', kind: 'salvo', missile: 'DF21D', salvoN: 4, side: 'red', due: 1.0, target: [200, 200], state: 'due' },
      { k: 'red1-0', side: 'red', n: 1, due: 1.5, units: { J15: 2 }, to: 'east', state: 'due' }
    ];
    // advance to t=2 — both should have fired
    for (let i = 0; i < 100; i++) step(0.02);
    return { salvoState: S.lv.waves[0].state, waveState: S.lv.waves[1].state };
  });
  T.ok(r.salvoState === 'arrived', 'salvo does not block: salvo arrived', r);
  T.ok(r.waveState === 'arrived' || r.waveState === 'lost', 'salvo does not block: normal wave processed', r);
  await page.context().close();
}

await browser.close();
T.done();
