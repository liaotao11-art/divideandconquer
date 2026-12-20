// Phase 5 Step 3: unit tests for the new objective types and modifiers.
// reach, destroyTarget, damage threshold, mid-level triggers, either-or, compound all, time windows, side-specific shootDownN,
// loseNone with ty:'ship'.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t32 objectives');
const browser = await launch();

// helper: start B1 (a minimal level with strict fog) and clear all units, so we can build our own scenario.
// A Blue carrier stays so the "nothing left" check never triggers.
async function sandbox(browser, seed = 50) {
  const { page, errors } = await openGame(browser, { seed });
  await page.evaluate(() => {
    levelStart('B1');
    S.units = []; S.byId = new Map(); S.lv.obj = []; S.lv.triggers = null;
    levelAdd('CVN', 200, 400, { side: 'blue' });
  });
  return { page, errors };
}

// 1. reach: tagged units reach a zone
{
  const { page, errors } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const zone = { name: 'Target', x0: 450, y0: 400, x1: 500, y1: 440 };
    const L = lvDef(); L.zones = { tgt: zone };
    const a = levelAdd('F18', 300, 420, { side: 'blue' }); a.lvTag = 'esc';
    const b = levelAdd('F18', 300, 420, { side: 'blue' }); b.lvTag = 'esc';
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'reach', tag: 'esc', zone: 'tgt', n: 2, what: 'escorts', by: 60 }
    ];
    // neither in zone yet
    step(0.02);
    const got0 = S.lv.obj[0].got;
    // move one into zone
    a.x = 470; a.y = 420;
    step(0.02);
    const got1 = S.lv.obj[0].got;
    // move second into zone
    b.x = 480; b.y = 430;
    step(0.02);
    const got2 = S.lv.obj[0].got;
    const met = S.lv.obj[0].state;
    return { got0, got1, got2, met };
  });
  T.ok(r.got0 === 0 && r.got1 === 1 && r.got2 === 2 && r.met === 'met', 'reach: two tagged escorts reach the zone, objective met', r);
  await page.context().close();
}

// 2. reach with edge departure
{
  const { page, errors } = await sandbox(browser, 51);
  const r = await page.evaluate(() => {
    const a = levelAdd('F18', 300, 420, { side: 'blue' }); a.lvTag = 'run';
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'reach', tag: 'run', n: 1, what: 'jets' }
    ];
    step(0.02);
    const got0 = S.lv.obj[0].got;
    // simulate departure
    a.alive = false; a.departed = 1;
    step(0.02);
    const got1 = S.lv.obj[0].got;
    const met = S.lv.obj[0].state;
    return { got0, got1, met };
  });
  T.ok(r.got0 === 0 && r.got1 === 1 && r.met === 'met', 'reach: a departed unit counts as having reached the edge', r);
  await page.context().close();
}

// 3. reach fails when time runs out
{
  const { page, errors } = await sandbox(browser, 52);
  const r = await page.evaluate(() => {
    const a = levelAdd('F18', 300, 420, { side: 'blue' }); a.lvTag = 'late';
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'reach', tag: 'late', n: 1, what: 'jets', by: 1 }
    ];
    // advance past the deadline
    S.t = 2;
    step(0.02);
    return { state: S.lv.obj[0].state, got: S.lv.obj[0].got };
  });
  T.ok(r.state === 'failed' && r.got === 0, 'reach: fails when deadline passes with no arrival', r);
  await page.context().close();
}

// 4. destroyTarget: destroy tagged sites
{
  const { page, errors } = await sandbox(browser, 53);
  const r = await page.evaluate(() => {
    const a = levelAdd('FUEL', 400, 400, { side: 'red' }); a.lvTag = 'fuel';
    const b = levelAdd('FUEL', 420, 400, { side: 'red' }); b.lvTag = 'fuel';
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'destroyTarget', tag: 'fuel', n: 2, what: 'fuel farms' }
    ];
    step(0.02);
    const got0 = S.lv.obj[0].got;
    // destroy one
    kill(a, 'strike');
    step(0.02);
    const got1 = S.lv.obj[0].got;
    const st1 = S.lv.obj[0].state;
    // destroy second
    kill(b, 'strike');
    step(0.02);
    const got2 = S.lv.obj[0].got;
    const st2 = S.lv.obj[0].state;
    return { got0, got1, st1, got2, st2 };
  });
  T.ok(r.got0 === 0 && r.got1 === 1 && r.st1 === 'open' && r.got2 === 2 && r.st2 === 'met', 'destroyTarget: destroying all tagged sites meets the objective', r);
  await page.context().close();
}

// 5. damage: damage a ship to threshold
{
  const { page, errors } = await sandbox(browser, 54);
  const r = await page.evaluate(() => {
    const ship = levelAdd('DDG', 400, 400, { side: 'red' }); ship.lvTag = 'tgt';
    ship.hp = 4; ship.hits = 0;
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'damage', tag: 'tgt', what: 'the destroyer', threshold: 0.5 }
    ];
    step(0.02);
    const st0 = S.lv.obj[0].state;
    const pct0 = S.lv.obj[0].pct;
    // hit it once (25%)
    ship.hits = 1;
    step(0.02);
    const st1 = S.lv.obj[0].state;
    const pct1 = S.lv.obj[0].pct;
    // hit it again (50%)
    ship.hits = 2;
    step(0.02);
    const st2 = S.lv.obj[0].state;
    const pct2 = S.lv.obj[0].pct;
    return { st0, pct0, st1, pct1, st2, pct2 };
  });
  T.ok(r.st0 === 'open' && r.pct0 === 0 && r.st1 === 'open' && r.pct1 === 0.25 && r.st2 === 'met' && r.pct2 === 0.5,
    'damage: objective met when hits reach 50% of hp', r);
  await page.context().close();
}

// 6. mid-level triggers: hitting an objective adds new ones
{
  const { page, errors } = await sandbox(browser, 55);
  const r = await page.evaluate(() => {
    const a = levelAdd('FUEL', 400, 400, { side: 'red' }); a.lvTag = 'fuelA';
    const b = levelAdd('FUEL', 420, 400, { side: 'red' }); b.lvTag = 'fuelB';
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'destroyTarget', tag: 'fuelA', n: 1, what: 'fuel farm A' }
    ];
    S.lv.triggers = [
      { fired: false, obj: 0, add: [{ type: 'destroyTarget', tag: 'fuelB', n: 1, what: 'fuel farm B' }] }
    ];
    step(0.02);
    const nObj0 = S.lv.obj.length;
    // destroy A: should fire trigger
    kill(a, 'strike');
    step(0.02);
    const nObj1 = S.lv.obj.length;
    const fired = S.lv.triggers[0].fired;
    const addedType = S.lv.obj[1] ? S.lv.obj[1].type : null;
    // the new objective is not met yet
    const newSt = S.lv.obj[1] ? S.lv.obj[1].state : null;
    // destroy B: meets the new objective
    kill(b, 'strike');
    step(0.02);
    const newSt2 = S.lv.obj[1] ? S.lv.obj[1].state : null;
    return { nObj0, nObj1, fired, addedType, newSt, newSt2 };
  });
  T.ok(r.nObj0 === 1 && r.nObj1 === 2 && r.fired && r.addedType === 'destroyTarget' && r.newSt === 'open' && r.newSt2 === 'met',
    'mid-level trigger: destroying the first target adds a second objective, which then tracks', r);
  await page.context().close();
}

// 7. either-or: an alt objective meets the parent when it is met
{
  const { page, errors } = await sandbox(browser, 56);
  const r = await page.evaluate(() => {
    const a = levelAdd('FUEL', 400, 400, { side: 'red' }); a.lvTag = 'fuelX';
    const b = levelAdd('DDG', 420, 400, { side: 'red' }); b.lvTag = 'ddgX';
    b.hp = 4; b.hits = 0;
    // set up the win objective with an or-alternative
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'destroyTarget', tag: 'fuelX', n: 1, what: 'fuel farm',
        or: { type: 'damage', tag: 'ddgX', what: 'the destroyer', threshold: 0.5 } }
    ];
    // expand the or-field (mimicking what objective initialization does)
    for (const o of [...S.lv.obj]) if (o.or) {
      const alt = Object.assign({ role: '_alt', state: 'open', held: 0, _altOf: o }, o.or);
      S.lv.obj.push(alt);
    }
    step(0.02);
    const parentSt0 = S.lv.obj[0].state;
    const altSt0 = S.lv.obj[1].state;
    // damage the ship to 50% — meets the alt
    b.hits = 2;
    step(0.02);
    const parentSt1 = S.lv.obj[0].state;
    const altSt1 = S.lv.obj[1].state;
    return { parentSt0, altSt0, parentSt1, altSt1 };
  });
  T.ok(r.parentSt0 === 'open' && r.altSt0 === 'open' && r.altSt1 === 'met' && r.parentSt1 === 'met',
    'either-or: meeting the alt (damage) also meets the parent (destroyTarget)', r);
  await page.context().close();
}

// 8. compound all: a lose condition with an all array
{
  const { page, errors } = await sandbox(browser, 57);
  const r = await page.evaluate(() => {
    const ship = levelAdd('DDG', 400, 400, { side: 'blue' }); ship.lvTag = 'myDdg';
    const jet = levelAdd('F18', 300, 420, { side: 'blue' }); jet.lvTag = 'myJet';
    // lose if BOTH the ship sinks AND the jet is shot down; a dummy win keeps the level alive
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'killCount', side: 'blue', n: 999, by: 999 },
      { role: 'lose', state: 'open', type: '_compound',
        _subs: [
          { role: '_sub', state: 'open', held: 0, type: 'protect', tag: 'myDdg', what: 'your destroyer' },
          { role: '_sub', state: 'open', held: 0, type: 'protect', tag: 'myJet', what: 'your fighter' }
        ]
      }
    ];
    // push subs into the obj array
    for (const sub of S.lv.obj[1]._subs) S.lv.obj.push(sub);
    step(0.02);
    const compSt0 = S.lv.obj[1].state;
    // kill the ship only
    kill(ship, 'sunk');
    step(0.02);
    const compSt1 = S.lv.obj[1].state;
    const sub0met = S.lv.obj[1]._subs[0].state;
    const sub1met = S.lv.obj[1]._subs[1].state;
    // kill the jet too
    kill(jet, 'shot');
    step(0.02);
    const compSt2 = S.lv.obj[1].state;
    return { compSt0, compSt1, sub0met, sub1met, compSt2 };
  });
  T.ok(r.compSt0 === 'open' && r.compSt1 === 'open' && r.sub0met === 'met' && r.sub1met === 'open' && r.compSt2 === 'met',
    'compound all: losing only the ship is not enough; losing both meets the compound lose condition', r);
  await page.context().close();
}

// 9. time windows: after/before filter
{
  const { page, errors } = await sandbox(browser, 58);
  const r = await page.evaluate(() => {
    const site = levelAdd('FUEL', 400, 400, { side: 'red' }); site.lvTag = 'tw';
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'destroyTarget', tag: 'tw', n: 1, what: 'fuel farm', after: 1.0, before: 3.0 }
    ];
    // destroy it immediately (t near 0), before the window opens at t=1.0
    kill(site, 'strike');
    step(0.02);
    const st0 = S.lv.obj[0].state;
    // advance to just past 1.0 (inside the window); use small steps to avoid prune
    S.t = 0.98; S.pruned = S.t;
    step(0.02);
    step(0.02);
    const stIn = S.lv.obj[0].state;
    return { st0, stIn, t: S.t };
  });
  T.ok(r.st0 === 'open' && r.stIn === 'met', 'time window: objective is skipped before t=1.0, evaluated after', r);
  await page.context().close();
}

// 10. side-specific shootDownN with victimSide
{
  const { page, errors } = await sandbox(browser, 59);
  const r = await page.evaluate(() => {
    // place some tagged aircraft from two sides
    const a = levelAdd('F18', 300, 420, { side: 'blue' }); a.lvTag = 'tgts';
    const b = levelAdd('J10', 300, 430, { side: 'red' }); b.lvTag = 'tgts';
    const c = levelAdd('J10', 310, 430, { side: 'red' }); c.lvTag = 'tgts';
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'shootDownN', tag: 'tgts', victimSide: 'red', n: 2, what: 'Red fighters' }
    ];
    step(0.02);
    // shoot down the Blue one — should not count
    kill(a, 'shot');
    step(0.02);
    const got1 = S.lv.obj[0].got;
    // shoot down both Red ones
    kill(b, 'shot');
    step(0.02);
    const got2 = S.lv.obj[0].got;
    kill(c, 'shot');
    step(0.02);
    const got3 = S.lv.obj[0].got;
    const st = S.lv.obj[0].state;
    return { got1, got2, got3, st };
  });
  T.ok(r.got1 === 0 && r.got2 === 1 && r.got3 === 2 && r.st === 'met',
    'shootDownN with victimSide: only Red aircraft count toward the goal', r);
  await page.context().close();
}

// 11. loseNone with ty:'ship': sinking a ship fails the win, but losing a jet does not
{
  const { page, errors } = await sandbox(browser, 60);
  const r = await page.evaluate(() => {
    const ship = levelAdd('DDG', 400, 400, { side: 'blue' }); ship.lvTag = 'myShip';
    const jet = levelAdd('F18', 300, 420, { side: 'blue' }); jet.lvTag = 'myJet';
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'killCount', side: 'blue', n: 999, by: 999 },
      { role: 'win', state: 'open', held: 0, type: 'loseNone', side: 'blue', ty: 'ship', what: 'no ships lost' }
    ];
    // lose the jet: loseNone(ty:'ship') should stay open
    kill(jet, 'shot');
    step(0.02);
    const st1 = S.lv.obj[1].state;
    const got1 = S.lv.obj[1].got;
    // lose the ship: loseNone fails
    kill(ship, 'sunk');
    step(0.02);
    const st2 = S.lv.obj[1].state;
    const got2 = S.lv.obj[1].got;
    return { st1, got1, st2, got2 };
  });
  T.ok(r.st1 === 'open' && r.got1 === 0 && r.st2 === 'failed' && r.got2 === 1,
    'loseNone with ty:ship: a downed jet is ignored; a sunk ship fails the win condition', r);
  await page.context().close();
}

// 12. _alt and _sub objectives are hidden from objective cards
{
  const { page, errors } = await sandbox(browser, 61);
  const r = await page.evaluate(() => {
    S.lv.obj = [
      { role: 'win', state: 'open', held: 0, type: 'destroyTarget', tag: 'x', n: 1, what: 'thing', or: { type: 'damage', tag: 'y', what: 'it', threshold: 0.5 } },
      { role: 'lose', state: 'open', type: '_compound', _subs: [
        { role: '_sub', state: 'open', held: 0, type: 'protect', tag: 'a', what: 'ship' },
        { role: '_sub', state: 'open', held: 0, type: 'protect', tag: 'b', what: 'jet' }
      ] }
    ];
    // expand or and subs
    for (const o of [...S.lv.obj]) if (o.or) {
      const alt = Object.assign({ role: '_alt', state: 'open', held: 0, _altOf: o }, o.or);
      S.lv.obj.push(alt);
    }
    for (const o of [...S.lv.obj]) if (o._subs) for (const sub of o._subs) S.lv.obj.push(sub);
    const total = S.lv.obj.length;
    const html = levelObjCards(false);
    // count how many oc divs (one per visible objective)
    const cards = (html.match(/class="oc/g) || []).length;
    return { total, cards };
  });
  T.ok(r.total === 5 && r.cards === 2, '_alt and _sub objectives are hidden from the player cards (5 in array, 2 shown)', r);
  await page.context().close();
}

// 13. objWords returns text for new types
{
  const { page, errors } = await sandbox(browser, 62);
  const r = await page.evaluate(() => {
    const L = lvDef(); L.zones = { z: { name: 'the Port', x0: 0, y0: 0, x1: 10, y1: 10 } };
    const reach = { type: 'reach', zone: 'z', n: 3, what: 'transports', by: 60 };
    const destroy = { type: 'destroyTarget', n: 2, of: 2, what: 'radar sites' };
    const damage = { type: 'damage', what: 'the carrier', threshold: 0.8 };
    return {
      reach: objWords(reach),
      reachLost: objWords(reach, true),
      destroy: objWords(destroy),
      destroyLost: objWords(Object.assign({}, destroy, { got: 1 }), true),
      damage: objWords(damage),
      damageLost: objWords(damage, true)
    };
  });
  T.ok(/3.*transports.*the Port.*1:00/.test(r.reach), 'objWords: reach describes the zone, count and deadline', r.reach);
  T.ok(/reached/.test(r.reachLost), 'objWords: reach (lost) mentions failure', r.reachLost);
  T.ok(/all.*radar sites/.test(r.destroy), 'objWords: destroyTarget says Destroy all', r.destroy);
  T.ok(/1 of 2/.test(r.destroyLost), 'objWords: destroyTarget (lost) shows got/need', r.destroyLost);
  T.ok(/80%/.test(r.damage), 'objWords: damage shows the threshold percentage', r.damage);
  T.ok(/not damaged enough/.test(r.damageLost), 'objWords: damage (lost) explains failure', r.damageLost);
  await page.context().close();
}

// 14. objNow returns progress strings for new types
{
  const { page, errors } = await sandbox(browser, 63);
  const r = await page.evaluate(() => {
    S.t = 20;
    const reachNow = objNow({ type: 'reach', got: 1, n: 3, by: 60 });
    const destroyNow = objNow({ type: 'destroyTarget', got: 1, n: 2, by: 60 });
    const damageOpen = objNow({ type: 'damage', state: 'open', pct: 0.3 });
    const damageMet = objNow({ type: 'damage', state: 'met', pct: 0.8 });
    return { reachNow, destroyNow, damageOpen, damageMet };
  });
  T.ok(/1.*of.*3.*arrived/.test(r.reachNow), 'objNow: reach shows got/need and time left', r.reachNow);
  T.ok(/1.*of.*2.*destroyed/.test(r.destroyNow), 'objNow: destroyTarget shows progress', r.destroyNow);
  T.ok(/30%/.test(r.damageOpen), 'objNow: damage shows percentage hit so far', r.damageOpen);
  T.ok(/Damaged/.test(r.damageMet), 'objNow: damage shows Damaged when met', r.damageMet);
  await page.context().close();
}

// 15. new site types FUEL, PORT, LOCK, PARK exist in TYPE
{
  const { page, errors } = await sandbox(browser, 64);
  const r = await page.evaluate(() => ({
    fuel: TYPE.FUEL && TYPE.FUEL.site === 1 && TYPE.FUEL.hp === 2,
    port: TYPE.PORT && TYPE.PORT.site === 1 && TYPE.PORT.hp === 3,
    lock: TYPE.LOCK && TYPE.LOCK.site === 1 && TYPE.LOCK.hp === 3,
    park: TYPE.PARK && TYPE.PARK.site === 1 && TYPE.PARK.hp === 1 && TYPE.PARK.park === 1
  }));
  T.ok(r.fuel && r.port && r.lock && r.park, 'site types FUEL, PORT, LOCK, PARK exist with correct hp values', r);
  await page.context().close();
}

await browser.close();
T.done();
