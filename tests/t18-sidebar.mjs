// Phase 2: the level's orders and control groups, at tablet (1366x1024) and computer (1920x1080) size. Groups 1 to 9 from
// the keys and the buttons, a double press to go to the group; all of a type with T and with a double tap; the next idle
// jet with X; Sweep fights on the way and holds at its point; Escort keeps station on its charge and turns on what comes
// near her; Return sends jets home to turn round; and an order of the player's own ends a sweep or an escort.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t18 orders and groups');
const browser = await launch();
const visible = (page, sel) => page.locator(sel).isVisible();
const fits = async (page, sel, vp) => { const b = await page.locator(sel).boundingBox(); return !!b && b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width + 1 && b.y + b.height <= vp.height + 1; };
const key = async (page, k) => { await page.keyboard.press(k); await page.evaluate(() => hud()); };

for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  const { page, errors } = await openGame(browser, { seed: 18, viewport: vp });
  // in the war, none of the level's buttons; in a level, all of them, on the screen
  await page.evaluate(() => { CAMP = null; begin(false); hud(); });
  T.ok(!(await visible(page, '#t-f4')) && !(await visible(page, '#t-sweep')), `${tag}: the war's tools strip is as it was`);
  await page.evaluate(() => { levelGo('R1'); objGateClose(); S.speed = 1; hud(); });
  let ok = true; for (const id of ['t-f9', 't-sweep', 't-escort', 't-ret', 't-type', 't-idle']) ok = ok && await visible(page, '#' + id) && await fits(page, '#' + id, vp);
  T.ok(ok, `${tag}: in a level, groups 4 to 9, Sweep, Escort, Return, All of type and Next idle are on the screen`);

  // groups: Shift+5 puts the selection in group 5, 5 picks it up again, 5 twice goes to it
  const g = await page.evaluate(() => { const js = S.units.filter(u => u.side === 'red' && u.type === 'J10').slice(0, 2); S.sel = js.map(u => u.id); hud(); return S.sel.slice(); });
  await key(page, 'Shift+Digit5'); await key(page, 'Escape');
  T.ok((await page.evaluate(() => S.sel.length)) === 0, `${tag}: Escape lets the selection go`);
  await key(page, '5');
  T.ok(JSON.stringify(await page.evaluate(() => S.sel)) === JSON.stringify(g) && /2 up/.test(await page.textContent('#t-f5')), `${tag}: Shift+5 puts two J-10Cs in group 5; 5 picks them up again`);
  await page.evaluate(() => { center({ x: 0, y: 0 }); });
  const c0 = await page.evaluate(() => cam.x);
  await page.keyboard.press('5'); await page.keyboard.press('5');
  T.ok((await page.evaluate(() => cam.x)) !== c0, `${tag}: 5 pressed twice goes to the group`);
  await page.click('#t-f5'); await page.evaluate(() => { S.sel = []; hud(); }); await page.click('#t-f5');
  T.ok((await page.evaluate(() => S.sel.length)) === 2, `${tag}: the group 5 button picks it up too`);
  // a group can hold anything of yours in a level: the KJ-500 too
  await page.evaluate(() => { S.sel = [S.units.find(u => u.type === 'KJ500').id]; hud(); });
  await key(page, 'Shift+Digit9');
  T.ok((await page.evaluate(() => flightMembers(9).map(u => u.type).join())) === 'KJ500', `${tag}: in a level a group can hold a support aircraft`);

  // all of a type: T, and a double tap
  await page.evaluate(() => { S.sel = [S.units.find(u => u.type === 'FLK').id]; hud(); });
  await key(page, 't');
  T.ok((await page.evaluate(() => S.sel.length + ':' + S.sel.every(id => byId(id).type === 'FLK'))) === '6:true', `${tag}: T selects all six J-16s`);
  const dbl = await page.evaluate(() => { S.sel = []; S.lastTap = null; const u = S.units.find(z => z.type === 'J10'); center(u); const q = w2s(u.x, u.y); tap(q[0], q[1]); tap(q[0], q[1]); return S.sel.length + ':' + S.sel.every(id => byId(id).type === 'J10'); });
  T.ok(dbl === '12:true', `${tag}: a double tap on a J-10C selects all twelve`, dbl);

  // next idle: a jet holding where she is
  const idle = await page.evaluate(() => { const js = S.units.filter(u => u.side === 'red' && u.T.fighter); for (const u of js) u.pOrder = { kind: 'move', x: u.x + 100, y: u.y }; const a = js[3], b = js[7]; a.pOrder = { kind: 'move', x: a.x, y: a.y }; b.pOrder = null; S.sel = []; S.lv.idleId = 0; return [a.id, b.id].sort((x, y) => x - y); });
  await key(page, 'x'); const x1 = await page.evaluate(() => S.sel.slice());
  await key(page, 'x'); const x2 = await page.evaluate(() => S.sel.slice());
  T.ok(x1[0] === idle[0] && x2[0] === idle[1] && /2 idle/.test(await page.textContent('#t-idle')), `${tag}: X picks the idle jets in turn`, { idle, x1, x2 });
  T.ok(!errors.length && !(await stepErrors(page)).length, `${tag}: no page or step errors`, errors.slice(0, 3));
  await page.context().close();
}

// the orders, on a test level in the Luzon Strait, as Blue and as Red
const { page, errors } = await openGame(browser, { seed: 19 });
const setup = (player) => page.evaluate(player => {
  LEVELS.TO = { id: 'TO', name: 'Orders test', player, act: 1, theatre: 'luzon', sides: ['blue', 'red'], brief: 'Test.',
    points: {}, zones: { z: { x0: 190, y0: 312, x1: 310, y1: 378, name: 'the test zone' } },
    fields: { blue: [{ name: 'Basco', x: 268, y: 398 }], red: [{ name: 'Hainan', x: 150, y: 420 }] },
    start: {}, waves: {}, home: { blue: 'field', red: 'field' }, win: [{ type: 'killCount', side: player, n: 999, by: 999 }], lose: [] };
  levelGo('TO'); objGateClose(); S.speed = 1;
  window.TOLD = []; if (!window.SAYW) { window.SAYW = 1; const s0 = say; say = function (t) { TOLD.push(t); return s0.apply(this, arguments); }; }
}, player);
for (const me of ['blue', 'red']) {
  const foe = me === 'blue' ? 'red' : 'blue', jet = me === 'blue' ? 'F18' : 'J10', bad = me === 'blue' ? 'J10' : 'F16';
  // Sweep: two jets east along the strait; a pair of theirs 37 nm off the line, seen by an AEW aircraft overhead
  await setup(me);
  const ids = await page.evaluate(([me, foe, jet, bad]) => {
    const a = levelAdd(jet, 200, 340, { side: me }), b = levelAdd(jet, 200, 346, { side: me });
    levelAdd(me === 'blue' ? 'E2D' : 'KJ500', 260, 330, { side: me });
    levelAdd(bad, 300, 306, { side: foe }); levelAdd(bad, 302, 306, { side: foe });
    for (const u of S.units) if (u.side === foe) { u.pOrder = { kind: 'move', x: u.x, y: u.y }; u.station = [u.x, u.y]; }
    S.sel = [a.id, b.id]; hud(); return [a.id, b.id];
  }, [me, foe, jet, bad]);
  await page.click('#t-sweep').catch(() => page.evaluate(() => el('t-sweep').click()));
  const armed = await page.evaluate(() => S.lvArm);
  await page.evaluate(() => { const q = w2s(420, 343); tap(q[0], q[1]); });
  const c0 = await page.evaluate(ids => ids.map(id => byId(id).lvCmd && byId(id).lvCmd.kind), ids);
  T.ok(armed === 'sweep' && c0.join() === 'sweep,sweep' && (await page.evaluate(() => TOLD.some(t => /sweeping to there/.test(t)))), `${me}: Sweep, then a tap on the sea, sends the pair sweeping`, { armed, c0 });
  let fought = false;
  for (let m = 0; m < 70 && !fought; m++) { await run(page, 0.25); fought = await page.evaluate(ids => ids.some(id => byId(id) && byId(id).lvCmd && byId(id).lvCmd.fight), ids); }
  T.ok(fought, `${me}: on the way, the sweep turns on the pair it sees 37 nm off its line`);
  await run(page, 10);
  const shot = await page.evaluate(foe => S.units.filter(u => u.side === foe && !u.T.hva && !u.T.aew && !u.alive && !u.landed).length + (S.missiles.length ? 0 : 0), foe);
  T.ok(shot >= 1 || (await page.evaluate(me => (S.lv.kills[me] || 0) > 0, me)), `${me}: and fights it: at least one of theirs down`, { shot });
  // to the end of the sweep: it holds at its point (or goes home dry)
  await page.evaluate(foe => { for (const u of S.units) if (u.side === foe) u.alive = false; }, foe);
  let done = false;
  for (let m = 0; m < 40 && !done; m++) { await run(page, 1); done = await page.evaluate(ids => ids.every(id => { const u = byId(id); return !u || !u.alive || !u.lvCmd; }), ids); }
  const end = await page.evaluate(ids => ids.map(id => { const u = byId(id); return u && u.alive ? (u.lvHome || u.lvBack ? 'home' : Math.round(Math.hypot(u.x - 420, u.y - 343))) : 'gone'; }), ids);
  T.ok(done && end.every(e => e === 'home' || e === 'gone' || e < 15), `${me}: with the sky clear, the sweep ends at its point (nm from it, or home)`, end);

  // Escort: a pair keeps station on the AEW aircraft, then turns on one of theirs coming near her
  await setup(me);
  const es = await page.evaluate(([me, jet]) => {
    const a = levelAdd(jet, 160, 340, { side: me }), b = levelAdd(jet, 160, 346, { side: me });
    const e = levelAdd(me === 'blue' ? 'E2D' : 'KJ500', 220, 340, { side: me }); e.station = [260, 360]; e.orbit = [260, 360];
    S.sel = [a.id, b.id]; hud(); return { ids: [a.id, b.id], e: e.id };
  }, [me, jet]);
  await page.evaluate(() => el('t-escort').click());
  await page.evaluate(e => { const u = byId(e); const q = w2s(u.x, u.y); tap(q[0], q[1]); }, es.e);
  T.ok((await page.evaluate(ids => ids.map(id => byId(id).lvCmd && byId(id).lvCmd.kind).join(), es.ids)) === 'escort,escort', `${me}: Escort, then a tap on the AEW aircraft, sets the pair escorting her`);
  await run(page, 15);
  const near = await page.evaluate(s => s.ids.map(id => Math.round(dist(byId(id), byId(s.e)))), es);
  T.ok(near.every(d => d <= 20), `${me}: after 15 minutes the escort is on station round her (nm: ${near.join(', ')})`, near);
  await page.evaluate(([e, foe, bad]) => { const c = byId(e); const z = levelAdd(bad, c.x + 22, c.y, { side: foe }); z.pOrder = { kind: 'move', x: z.x, y: z.y }; z.station = [z.x, z.y]; }, [es.e, foe, bad]);
  let turned = false;
  for (let m = 0; m < 8 && !turned; m++) { await run(page, 0.5); turned = await page.evaluate(ids => ids.some(id => byId(id) && byId(id).lvCmd && byId(id).lvCmd.fight), es.ids); }
  T.ok(turned, `${me}: the escort turns on one of theirs 22 nm from her`);
  // an order of the player's own ends it
  await page.evaluate(ids => { const us = ids.map(byId).filter(u => u && u.alive); if (doctrineOf(us[0]) === 'red') us.forEach(u => { u.pOrder = { kind: 'move', x: 300, y: 380 }; }); else orderMove(us, 300, 380); }, es.ids);
  await run(page, 0.5);
  T.ok((await page.evaluate(ids => ids.every(id => { const u = byId(id); return !u || !u.alive || !u.lvCmd; }), es.ids)), `${me}: a Move of the player's own ends the escort`);

  // Return: home to turn round, though armed and fuelled
  await page.evaluate(ids => { S.sel = ids.filter(id => byId(id) && byId(id).alive); hud(); }, es.ids);
  await page.keyboard.press('r');
  const back = await page.evaluate(ids => ids.map(id => byId(id)).filter(u => u && u.alive).map(u => !!u.lvBack), es.ids);
  await run(page, 30);
  const turnd = await page.evaluate(() => S.lv.turn.length + S.units.filter(u => u.alive && u.lvBack).length);
  T.ok(back.length && back.every(Boolean) && turnd >= back.length, `${me}: R sends the jets home to turn round`, { back, turnd });
}
T.ok(!errors.length && !(await stepErrors(page)).length, 'orders: no page or step errors', errors.slice(0, 3));
await browser.close(); T.done();
