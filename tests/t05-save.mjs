// Save, export, import and load: a battle is saved to a slot, the war moves on, loading puts back exactly what was saved,
// the saved game is taken out as a file and put back in through the import, and the loaded game plays on without errors.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t05 save, export, import and load');
const browser = await launch();
for (const side of ['blue', 'red']) {
  const { page, errors } = await openGame(browser, { seed: 21 });
  await page.evaluate(side => { localStorage.clear(); CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side })); S.speed = 1; }, side);
  await run(page, 20);
  const snap = () => page.evaluate(() => ({ t: +S.t.toFixed(4), n: S.units.length, alive: S.units.filter(u => u.alive).length, msl: S.missiles.length, sumX: Math.round(S.units.reduce((a, u) => a + (u.x || 0), 0) * 100) / 100, side: S.cfg.side, uid }));
  const a = await snap();
  T.ok(await page.evaluate(() => saveCan()), `${side}: saving is allowed mid-battle`);
  T.ok(await page.evaluate(() => saveGame('1')), `${side}: saved to slot 1`);
  const meta = await page.evaluate(() => saveMetas()['1']);
  T.ok(meta && meta.side === (side === 'red' ? 'Red' : 'Blue'), `${side}: the slot's label names the side`, meta);
  await run(page, 8);
  const moved = await snap();
  T.ok(moved.t > a.t, `${side}: the war moved on after the save`);
  T.ok(await page.evaluate(() => saveLoad('1')), `${side}: loaded from slot 1`);
  const b = await snap();
  T.ok(JSON.stringify(a) === JSON.stringify({ ...b }), `${side}: loading restores the saved state exactly`, { a, b });
  // export as a file, wipe the slot, import, and load the imported one
  const text = await page.evaluate(async () => {
    let blob = null; const real = URL.createObjectURL; URL.createObjectURL = b => (blob = b, 'blob:x');
    const clk = HTMLAnchorElement.prototype.click; let name = null; HTMLAnchorElement.prototype.click = function () { name = this.download; };
    const ok = await saveExport('1'); URL.createObjectURL = real; HTMLAnchorElement.prototype.click = clk;
    return ok ? { name, txt: await blob.text() } : null;
  });
  T.ok(text && /\.fsave$/.test(text.name), `${side}: export makes a .fsave file`, text && text.name);
  await page.evaluate(() => { saveDelete('1'); });
  T.ok(await page.evaluate(() => !saveMetas()['1'] && !localStorage.getItem(SAVE.pre + '1')), `${side}: delete empties the slot`);
  T.ok((await page.evaluate(t => saveImport(t), text.txt)).startsWith('Put in slot'), `${side}: the file imports into a free slot`);
  T.ok(await page.evaluate(() => saveLoad('1')), `${side}: the imported save loads`);
  const c = await snap();
  T.ok(c.t === a.t && c.alive === a.alive && c.n === a.n, `${side}: the imported save is the saved battle`, { a, c });
  await run(page, 15);
  const errs = await stepErrors(page);
  T.ok(!errs.length && !errors.length, `${side}: the loaded battle plays on for 15 minutes with no errors`, errs.concat(errors).slice(0, 3));
  await page.context().close();
}
// a level saved mid-play loads back into the same level, in its own theatre, with its count and its objectives, and plays on
for (const [id, seed] of [['B1', 21], ['R1', 22]]) {
  const { page, errors } = await openGame(browser, { seed });
  await page.evaluate(id => { localStorage.clear(); levelStart(id); S.speed = 1; }, id);
  await run(page, 45);
  const snap = () => page.evaluate(() => ({ t: +S.t.toFixed(4), n: S.units.length, alive: S.units.filter(u => u.alive).length, box: [BX0, BY0, BX1, BY1], lv: S.lv && S.lv.id,
    kills: JSON.stringify(S.lv && S.lv.kills), waves: S.lv && S.lv.waves.map(w => w.state[0]).join(''), obj: S.lv && S.lv.obj.map(o => o.state + ':' + Math.round(o.held || 0)).join(','), turn: S.lv && S.lv.turn.length }));
  const before = await snap();
  T.ok(await page.evaluate(() => saveCan() && saveGame('2')), `${id}: a level mid-play saves`);
  await page.evaluate(() => { CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' })); });
  T.ok(await page.evaluate(() => !S.lv && inWar()), `${id}: (a war started over it)`);
  T.ok(await page.evaluate(() => saveLoad('2')), `${id}: the level loads`);
  const after = await snap();
  T.ok(JSON.stringify(after) === JSON.stringify(before), `${id}: it comes back as it was: the level, its box, its count, its waves and objectives`, { before, after });
  await page.evaluate(() => { S.speed = 1; hud(); draw(); });
  T.ok(/\d+ \/ \d+/.test(await page.textContent('#st-tw')), `${id}: the status strip shows the level's count again`);
  await run(page, 200);
  const end = await page.evaluate(() => ({ over: S.over, r: S.lv.result }));
  T.ok(end.over && end.r, `${id}: the loaded level plays on to its end (${end.r ? (end.r.won ? 'won' : 'lost') : 'none'})`, end);
  T.ok(!errors.length && !(await stepErrors(page)).length, `${id}: no errors`, errors.slice(0, 3));
  await page.context().close();
}
// bad files are refused with a message, not a crash
{
  const { page, errors } = await openGame(browser, { seed: 2 });
  const msgs = await page.evaluate(() => [saveImport('not json'), saveImport('{"x":1}'), saveImport(JSON.stringify({ falconSweep: 1, v: 99, meta: {}, data: 'j:{}' }))]);
  T.ok(msgs.every(m => /not one of this game|different version/.test(m)), 'bad save files are refused with a message', msgs);
  T.ok(!errors.length, 'no page errors on refusals', errors);
}
await browser.close(); T.done();
