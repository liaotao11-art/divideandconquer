// Ending a battle: the Objectives card, the End-the-battle button (two taps), and the debrief, as Blue and as Red; plus the
// natural end when the standoff clock runs out. The debrief must name the right side's view and the casualty list must build.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t06 objectives, end of battle and debrief');
const browser = await launch();
for (const side of ['blue', 'red']) {
  const { page, errors } = await openGame(browser, { seed: 9 });
  await page.click(`#bp-side .side[data-side="${side}"]`); await page.evaluate(() => { CAMP = null; begin(false); }); await page.click('#os-go');   // (its menu button is retired)
  await run(page, 25);
  await page.evaluate(() => { popToggle('objp', true); objTick(true); });
  T.ok(await page.locator('#objp').isVisible() && (await page.textContent('#objp')).length > 100, `${side}: the Objectives card opens with content`);
  T.ok(await page.locator('#obj-end').isVisible(), `${side}: it has the End the battle button`);
  await page.click('#obj-end');
  T.ok(/Tap again/.test(await page.textContent('#obj-end')), `${side}: the first tap only arms it`);
  T.ok(await page.evaluate(() => !S.over), `${side}: the battle is still on after one tap`);
  await page.click('#obj-end');
  T.ok(await page.evaluate(() => S.over && S.called), `${side}: the second tap ends the battle`);
  const d = await page.evaluate(() => ({ shown: !el('debrief').classList.contains('hidden'), text: el('debriefbody').textContent, rows: el('debriefbody').querySelectorAll('tr, .row, li').length }));
  T.ok(d.shown && d.text.length > 400, `${side}: the debrief shows`, d.text.length);
  T.ok(/casualt|lost|shot down/i.test(d.text), `${side}: it has the losses`);
  T.ok(side === 'blue' ? /You (win|lose)/.test(d.text) : /(Blue|Red) wins/.test(d.text) && /You lost \d+ aircraft/.test(d.text), `${side}: the debrief is read from the player's own side`);
  T.ok(!errors.length && !(await stepErrors(page)).length, `${side}: no errors`, errors.slice(0, 3));
  await page.context().close();
}
// the natural end: left to itself the battle must reach a result (landing decided, or a quiet 30 minutes, or the end of the day)
{
  const { page, errors } = await openGame(browser, { seed: 13 });
  await page.evaluate(() => { CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' })); S.speed = 1; });
  let t = 0; for (let m = 0; m < 700 && !(await page.evaluate(() => S.over)); m += 20) await run(page, 20);
  const r = await page.evaluate(() => ({ over: S.over, t: S.t, res: battleResult(), deb: el('debriefbody').textContent.length }));
  T.ok(r.over, `blue hands-off: the battle reaches an end by itself (T+${r.t.toFixed(0)} min, ${r.res.troops} ashore, air ${(r.res.air * 100).toFixed(0)}%, red wins: ${r.res.red})`, r);
  T.ok(r.deb > 400, 'its debrief is written', r.deb);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'no errors', errors.slice(0, 3));
}
await browser.close(); T.done();
