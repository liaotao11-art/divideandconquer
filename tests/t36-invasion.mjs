// Phase 5 Step 10: invasion levels (B11, R11, G11) and the landTroops/denyTroops objectives.
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t36 invasion');
const browser = await launch();

// 1. all three Level 11s load cleanly
{
  const { page, errors } = await openGame(browser, { seed: 80 });
  const r = await page.evaluate(() => {
    const out = {};
    for (const id of ['B11', 'R11', 'G11']) {
      try { levelStart(id); out[id] = { ok: true, units: S.units.length, obj: S.lv.obj.length }; }
      catch (e) { out[id] = { ok: false, err: e.message }; }
    }
    return out;
  });
  T.ok(r.B11.ok && r.B11.units > 0, 'B11 loads', r.B11);
  T.ok(r.R11.ok && r.R11.units > 0, 'R11 loads', r.R11);
  T.ok(r.G11.ok && r.G11.units > 0, 'G11 loads', r.G11);
  T.ok(errors.length === 0, 'no page errors', errors);
  await page.context().close();
}

// 2. B11 and R11 spawn the landing force (S.land populated); G11 spawns the Grey ferry (S.greyFerry)
{
  const { page } = await openGame(browser, { seed: 81 });
  const r = await page.evaluate(() => {
    levelStart('B11');
    const b11 = { landOn: !!S.land, lanGroups: S.land ? S.land.groups.length : 0, ashore: S.ashore };
    levelStart('R11');
    const r11 = { landOn: !!S.land, lanGroups: S.land ? S.land.groups.length : 0, ashore: S.ashore };
    levelStart('G11');
    const g11 = { landOn: !!S.land, ferry: !!S.greyFerry, ka29s: S.units.filter(u=>u.alive && u.type === 'KA29' && u.ferry).length, ashore: S.ashore };
    return { b11, r11, g11 };
  });
  T.ok(r.b11.landOn && r.b11.lanGroups > 0, 'B11 spawned PLA landing force', r.b11);
  T.ok(r.r11.landOn && r.r11.lanGroups > 0, 'R11 spawned PLA landing force', r.r11);
  T.ok(r.g11.ferry && r.g11.ka29s === 10, 'G11 spawned 10 Ka-29s and the Grey ferry state', r.g11);
  await page.context().close();
}

// 3. landTroops objective fires when S.ashore reaches the threshold
{
  const { page } = await openGame(browser, { seed: 82 });
  const r = await page.evaluate(() => {
    levelStart('R11');
    const o = { type: 'landTroops', side: 'red', n: 100, role: 'win', state: 'open', held: 0 };
    S.lv.obj = [o];
    S.ashore = { red: 50 };
    stepObjectives(0.02); const mid = o.state;
    S.ashore = { red: 150 };
    stepObjectives(0.02); const after = o.state;
    return { mid, after };
  });
  T.ok(r.mid === 'open', 'landTroops open below threshold', r);
  T.ok(r.after === 'met', 'landTroops met at threshold', r);
  await page.context().close();
}

// 4. denyTroops objective fires when the landing has failed to meet its threshold and no lift is coming in
{
  const { page } = await openGame(browser, { seed: 83 });
  const r = await page.evaluate(() => {
    levelStart('R11');
    const o = { type: 'denyTroops', side: 'red', n: 1000, role: 'lose', state: 'open', by: 360 };
    S.lv.obj = [o];
    // kill every landing ship so landingPending() is false
    for (const g of S.land.groups) for (const u of g.us) u.alive = false;
    S.ashore = { red: 50 };
    stepObjectives(0.02);
    return { state: o.state };
  });
  T.ok(r.state === 'met', 'denyTroops fires when landing force is done and short', r);
  await page.context().close();
}

// 5. Grey Ka-29 ferry delivers 160 troops every 30 minutes, up to 5 waves, while a Ka-29 is alive.
// We test the ferry logic in isolation by keeping the Ka-29s invulnerable throughout: tutHold stops
// their air-combat exposure, and `invulnerable` marks them off the kill table.
{
  const { page } = await openGame(browser, { seed: 84 });
  const r = await page.evaluate(() => {
    levelStart('G11');
    // keep every unit alive by freezing them and clearing enemy AI; the ferry is driven by its own step
    S.units = S.units.filter(u => u.type === 'KA29' && u.ferry);
    S.lv.obj = [{ role: 'win', state: 'open', type: 'killCount', n: 999, by: 999 }];
    for (let i = 0; i < 50 * 14; i++) step(0.02);
    const at14 = S.ashore.grey || 0;
    for (let i = 0; i < 50 * 2; i++) step(0.02);
    const at16 = S.ashore.grey || 0;
    // after 5 waves (15 + 4*30 = 135 min) — run to 140 min total
    for (let i = 0; i < 50 * 124; i++) step(0.02);
    const after5 = S.ashore.grey || 0;
    const done = S.greyFerry.done;
    // one more wave period, should not increase
    for (let i = 0; i < 50 * 40; i++) step(0.02);
    const after6 = S.ashore.grey || 0;
    return { at14, at16, after5, after6, done, waves: S.greyFerry.waves };
  });
  T.ok(r.at14 === 0, 'no troops ashore before the first wave', r);
  T.ok(r.at16 === 160, '160 troops ashore after the first wave at 15 min', r);
  T.ok(r.after5 === 800, 'all 800 troops delivered after 5 waves', r);
  T.ok(r.done === true, 'ferry is done after 5 waves', r);
  T.ok(r.after6 === r.after5, 'no more troops delivered after the ferry closes', r);
  await page.context().close();
}

// 6. Grey ferry stops delivering when all Ka-29s are dead
{
  const { page } = await openGame(browser, { seed: 85 });
  const r = await page.evaluate(() => {
    levelStart('G11');
    for (const u of S.units) if (u.type === 'KA29' && u.ferry) u.alive = false;
    for (let i = 0; i < 50 * 60; i++) step(0.02);
    return { ashore: S.ashore.grey || 0, active: S.greyFerry.active };
  });
  T.ok(r.ashore === 0, 'no troops delivered when all Ka-29s are down', r);
  T.ok(r.active === false, 'ferry marked inactive when Ka-29s are gone', r);
  await page.context().close();
}

// 7. holdAir with a subzone (penghu) responds to additions to that zone (counts change by exactly 1 per add)
{
  const { page } = await openGame(browser, { seed: 86 });
  const r = await page.evaluate(() => {
    levelStart('G11');
    const z = LEVELS.G11.zones.penghu;
    const cx = (z.x0 + z.x1) / 2, cy = (z.y0 + z.y1) / 2;
    const before = zoneAir(z, 'grey');
    levelAdd('X32', cx, cy, { side: 'grey', orbit: [cx, cy] });
    const afterGrey = zoneAir(z, 'grey');
    levelAdd('F35', cx + 1, cy, { side: 'blue', orbit: [cx, cy] });
    const afterBoth = zoneAir(z, 'grey');
    return { before, afterGrey, afterBoth };
  });
  T.ok(r.afterGrey.own === r.before.own + 1, 'adding a Grey fighter in the zone increases own count', r);
  T.ok(r.afterBoth.foe === r.before.foe + 1, 'adding a Blue fighter in the zone increases foe count', r);
  await page.context().close();
}

// 8. B11 lose condition is compound-all: lose only when BOTH subs are met (Red ashore and holdAir)
{
  const { page } = await openGame(browser, { seed: 87 });
  const r = await page.evaluate(() => {
    levelStart('B11');
    const lose = S.lv.obj.find(o=>o.role === 'lose');
    return { type: lose && lose.type, hasSubs: !!(lose && lose._subs), subsN: lose && lose._subs ? lose._subs.length : 0 };
  });
  T.ok(r.type === '_compound', 'B11 lose is compound', r);
  T.ok(r.hasSubs && r.subsN === 2, 'B11 lose has 2 sub-objectives', r);
  await page.context().close();
}

T.done();
await browser.close();
