// Phase 5 Step 9: Arctic pack ice and icebreaker lanes.
// Builds a bare level on the arctic theatre and tests:
//   - onIce() and the ice polygon data load
//   - a surface ship stops at the ice edge
//   - an icebreaker slows to iceSpd on ice
//   - an icebreaker leaves lane segments behind it
//   - a DDG follows the icebreaker through its lane
//   - lane segments expire after LANE_LIFE and a ship caught on a refrozen segment is nudged out
//   - a submarine under the ice is missed by surface sonar
//   - a submarine under the ice is held by another submarine
//   - a submarine that fired in the last minute is held by surface sensors even under the ice
//   - antimeridian: thPt('arctic', -165.41, 64.50) and thPt('arctic', 177.5, 64.73) both land inside the box
//   - the draw code runs without error on the arctic theatre
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t35 ice');
const browser = await launch();

// sandbox: start a bare arctic level, clear everything, so we can place exactly what the test needs
async function sandbox(browser, seed = 70) {
  const { page, errors } = await openGame(browser, { seed });
  await page.evaluate(() => {
    // the simplest arctic level: just Blue vs Red on the arctic theatre, 1 hour time limit, no auto-end
    LEVELS.T35 = { id: 'T35', name: 'Arctic test', player: 'blue', act: 3, theatre: 'arctic', sides: ['blue', 'red'],
      brief: 'Arctic ice test', start: { blue: [], red: [] }, waves: { blue: [], red: [] },
      win: [{ type: 'killCount', n: 999, by: 999 }], lose: [], bonus: [] };
    levelStart('T35');
    S.units = []; S.byId = new Map(); S.cvns = []; S.cvrs = []; S.cvgs = [];
    S.lv.obj = [{ role: 'win', state: 'open', held: 0, type: 'killCount', n: 999, by: 999 }];
    S.lv.triggers = null;
    S.iceLanes = [];
  });
  return { page, errors };
}

// 1. ice polygon data load and onIce() works
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [ix, iy] = thPt('arctic', 186.5, 68.4);           // middle of the ice band
    const [ox, oy] = thPt('arctic', 186.5, 65.0);           // open water south
    const ice = typeof icePolys === 'function' ? icePolys() : [];
    return { nPoly: ice.length, inIce: onIce(ix, iy), inOpen: onIce(ox, oy), hasOnIce: typeof onIce === 'function', hasOnIcePoly: typeof onIcePoly === 'function' };
  });
  T.ok(r.hasOnIce && r.hasOnIcePoly, 'onIce and onIcePoly defined', r);
  T.ok(r.nPoly >= 1, 'ice polygons loaded', r);
  T.ok(r.inIce === true, 'onIce true in the ice band', r);
  T.ok(r.inOpen === false, 'onIce false in open water', r);
  await page.context().close();
}

// 2. antimeridian: thPt unwraps negative longitudes so Nome and Anadyr both land inside the box
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [nx, ny] = thPt('arctic', -165.41, 64.50);         // Nome
    const [ax, ay] = thPt('arctic', 177.5, 64.73);           // Anadyr
    const [x0, y0, x1, y1] = THEATRE_LAND.arctic.box;
    return { nome: [nx, ny], anadyr: [ax, ay], box: [x0, y0, x1, y1],
             nomeIn: nx >= x0 && nx <= x1 && ny >= y0 && ny <= y1,
             anadyrIn: ax >= x0 && ax <= x1 && ay >= y0 && ay <= y1 };
  });
  T.ok(r.nomeIn, 'Nome falls inside the arctic box after unwrap', r);
  T.ok(r.anadyrIn, 'Anadyr falls inside the arctic box', r);
  await page.context().close();
}

// 3. a surface ship ordered into ice stops at the edge
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [sx, sy] = thPt('arctic', 186.5, 66.5);            // south of the ice, open water
    const [tx, ty] = thPt('arctic', 186.5, 68.5);            // deep in the ice
    const u = levelAdd('DDG', sx, sy, { side: 'blue', hdg: -Math.PI/2 });
    u.orbit = [tx, ty]; u.ordered = 1;
    const x0 = u.x, y0 = u.y;
    for (let i = 0; i < 50 * 30; i++) step(0.02);              // 30 min
    return { x0, y0, x: u.x, y: u.y, onIce: onIce(u.x, u.y), onIcePoly: onIcePoly(u.x, u.y) };
  });
  T.ok(!r.onIce, 'surface ship did not enter ice', r);
  T.ok(r.y < r.y0, 'surface ship made way towards the ice (y decreased)', r);
  await page.context().close();
}

// 4. an icebreaker slows on ice and leaves lane segments
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [sx, sy] = thPt('arctic', 186.5, 68.0);              // inside the ice band to start
    const [tx, ty] = thPt('arctic', 186.5, 69.1);              // deeper into the ice
    const u = levelAdd('ARKTIKA', sx, sy, { side: 'red', hdg: -Math.PI/2 });
    u.orbit = [tx, ty]; u.ordered = 1;
    const startOnIce = onIcePoly(u.x, u.y);
    for (let i = 0; i < 50 * 30; i++) step(0.02);              // 30 min
    const onIceNow = onIcePoly(u.x, u.y);
    return { startOnIce, onIceNow, x: u.x, y: u.y, sy, lanes: S.iceLanes.length, iceSpd: u.T.iceSpd, cruise: u.T.cruise };
  });
  T.ok(r.startOnIce, 'icebreaker started on ice', r);
  T.ok(r.onIceNow, 'icebreaker still on ice after cutting', r);
  T.ok(r.iceSpd > 0 && r.iceSpd < r.cruise, 'iceSpd exists and is slower than cruise', r);
  T.ok(r.lanes >= 1, 'icebreaker left lane segments', r);
  await page.context().close();
}

// 5. a DDG following an icebreaker can follow it through the lane
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [sx, sy] = thPt('arctic', 186.5, 68.0);              // both start inside the ice band
    const [tx, ty] = thPt('arctic', 186.5, 69.1);
    const ib = levelAdd('ARKTIKA', sx, sy, { side: 'red', hdg: -Math.PI/2 });
    ib.orbit = [tx, ty]; ib.ordered = 1;
    // the DDG starts a little astern of the icebreaker, inside its lane
    const ddg = levelAdd('DDG', sx, sy + 3, { side: 'red', hdg: -Math.PI/2 });
    ddg.orbit = [tx, ty]; ddg.ordered = 1;
    const ddgY0 = ddg.y;
    for (let i = 0; i < 50 * 60; i++) step(0.02);              // 60 min
    return { ddgIcePoly: onIcePoly(ddg.x, ddg.y), ddgInLane: inLane(ddg.x, ddg.y), ddgY: ddg.y, ddgY0, lanes: S.iceLanes.length };
  });
  T.ok(r.lanes >= 2, 'multiple lane segments cut', r);
  T.ok(r.ddgY < r.ddgY0 - 2, 'DDG made real progress following the icebreaker', r);
  T.ok(r.ddgIcePoly && r.ddgInLane, 'DDG is inside the ice band and inside a live lane', r);
  await page.context().close();
}

// 6. lane segments expire after LANE_LIFE; a ship caught on a refrozen segment is nudged out
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [mx, my] = thPt('arctic', 186.5, 68.4);              // middle of the ice band
    // a hand-crafted lane segment, close to expiry
    S.iceLanes = [{ x0: mx - 20, y0: my, x1: mx + 20, y1: my, t0: S.t - 59, until: S.t + 0.5 }];
    const ddg = levelAdd('DDG', mx, my, { side: 'blue', hdg: 0 });
    ddg.orbit = null;                                           // just sitting there
    const wasInLane = inLane(ddg.x, ddg.y), wasOnIce = onIce(ddg.x, ddg.y);
    for (let i = 0; i < 100; i++) step(0.02);                   // 2 min — segment expires at ~0.5 min
    return { wasInLane, wasOnIce, x: ddg.x, y: ddg.y, onIceNow: onIce(ddg.x, ddg.y), lanes: S.iceLanes.length };
  });
  T.ok(r.wasInLane === true, 'ship started inside a live lane', r);
  T.ok(r.wasOnIce === false, 'onIce returns false for a point inside a live lane', r);
  T.ok(r.lanes === 0, 'the lane segment expired', r);
  T.ok(r.onIceNow === false, 'ship was pushed out of ice after refreeze', r);
  await page.context().close();
}

// 7. a submarine under the ice is missed by surface sonar
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [sx, sy] = thPt('arctic', 186.5, 68.4);              // deep in the ice
    const sub = levelAdd('SSN', sx, sy, { side: 'red' });
    // a Burke right beside the sub — well inside sonar range but she is under ice
    levelAdd('DDG', sx + 3, sy, { side: 'blue' });
    stepSonarPic();
    const blueSees = S.sonar && S.sonar.blue && S.sonar.blue.has(sub.id);
    return { blueSees: !!blueSees, subOnIce: onIcePoly(sub.x, sub.y) };
  });
  T.ok(r.subOnIce === true, 'submarine is under ice', r);
  T.ok(r.blueSees === false, 'surface sonar misses the submarine under ice', r);
  await page.context().close();
}

// 8. a submarine under the ice IS held by another submarine
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [sx, sy] = thPt('arctic', 186.5, 68.4);
    const redSub = levelAdd('SSN', sx, sy, { side: 'red' });
    levelAdd('SSN', sx + 3, sy, { side: 'blue' });
    stepSonarPic();
    const blueSees = S.sonar && S.sonar.blue && S.sonar.blue.has(redSub.id);
    return { blueSees: !!blueSees };
  });
  T.ok(r.blueSees === true, 'submarine holds the other submarine under the ice', r);
  await page.context().close();
}

// 9. a submarine that just fired is briefly visible even under the ice
{
  const { page } = await sandbox(browser);
  const r = await page.evaluate(() => {
    const [sx, sy] = thPt('arctic', 186.5, 68.4);
    const sub = levelAdd('SSN', sx, sy, { side: 'red' });
    levelAdd('DDG', sx + 3, sy, { side: 'blue' });
    sub.subFired = S.t;                                        // fired right now
    stepSonarPic();
    const sawOnFire = S.sonar && S.sonar.blue && S.sonar.blue.has(sub.id);
    // 3 min later, no fresh fire, she should disappear again
    sub.subFired = S.t - 3;
    stepSonarPic();
    const sawLater = S.sonar && S.sonar.blue && S.sonar.blue.has(sub.id);
    return { sawOnFire: !!sawOnFire, sawLater: !!sawLater };
  });
  T.ok(r.sawOnFire === true, 'surface sonar holds the submarine right after she fires', r);
  T.ok(r.sawLater === false, 'surface sonar loses her again after the reveal window', r);
  await page.context().close();
}

// 10. draw: calling the frame's draw shouldn't throw with the arctic theatre loaded
{
  const { page, errors } = await sandbox(browser);
  const r = await page.evaluate(() => {
    try { draw(); return { ok: true }; } catch (e) { return { ok: false, err: e.message }; }
  });
  T.ok(r.ok, 'draw() runs without error on the arctic theatre', r);
  T.ok(errors.length === 0, 'no page errors', errors);
  await page.context().close();
}

T.done();
await browser.close();
