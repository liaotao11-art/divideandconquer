// The start screen, through the real buttons, at tablet (1366x1024) and computer (1920x1080) size: the side choice, both
// briefings, the way into the battle (objectives card, then play; started from code since Phase 1 retired its buttons), the quick tour, the guided tutorial and the training range.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t01 start screen');
const browser = await launch();
const visible = (page, sel) => page.locator(sel).isVisible();
for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  // Blue: side choice -> briefing -> start the battle -> objectives card -> play
  for (const side of ['blue', 'red']) {
    const { page, errors } = await openGame(browser, { seed: 4, viewport: vp });
    T.ok(await visible(page, '#bp-side') && !(await visible(page, '#bp-main')), `${tag} ${side}: the side choice is the first page`);
    T.ok(await visible(page, '#bp-side .side[data-side="blue"]') && await visible(page, '#bp-side .side[data-side="red"]'), `${tag} ${side}: both side buttons show`);
    // the side buttons are fully on screen and not overlapped (a tap lands on the button)
    const box = await page.locator(`#bp-side .side[data-side="${side}"]`).boundingBox();
    T.ok(box && box.x >= 0 && box.x + box.width <= vp.width && box.width > 150, `${tag} ${side}: the ${side} button fits the screen`, box);
    await page.click(`#bp-side .side[data-side="${side}"]`);
    T.ok(await visible(page, '#bp-main') && (await page.textContent('#bp-h1')).includes(side.toUpperCase() + ' TEAM BRIEFING'), `${tag} ${side}: its briefing opens`);
    T.ok(await visible(page, '#guided') && !(await visible(page, '#startskip')) && !(await visible(page, '#start')), `${tag} ${side}: the tutorial shows; One battle and its tour are retired from the menu (Phase 1)`);
    // back and forth
    await page.click('#bp-back'); T.ok(await visible(page, '#bp-side'), `${tag} ${side}: Change side goes back`);
    await page.click(`#bp-side .side[data-side="${side}"]`);
    await page.evaluate(() => { CAMP = null; begin(false); });     // the battle, as its retired button started it (the war has no menu entry now)
    T.ok(await visible(page, '#objstart'), `${tag} ${side}: starting shows the objectives card first`);
    T.ok(await page.evaluate(() => !!S && S.gate && S.speed === 0 && S.cfg.side), `${tag} ${side}: the battle is built and held`);
    await page.click('#os-go');
    T.ok(await page.evaluate(() => !S.gate && S.speed === 1), `${tag} ${side}: closing the card starts the clock`);
    await run(page, 10);
    const st = await page.evaluate(() => ({ t: S.t, side: S.cfg.side, hud: el('status') ? el('status').textContent.length : 0 }));
    T.ok(st.t > 9.9 && st.side === side, `${tag} ${side}: ten minutes play`, st);
    // the HUD and the picture draw without errors at this size
    await page.evaluate(() => { hud(); draw(); });
    T.ok(!errors.length && !(await stepErrors(page)).length, `${tag} ${side}: no errors`, errors.slice(0, 3));
    await page.context().close();
  }
}
// the other ways in, at tablet size
for (const side of ['blue', 'red']) {
  const { page, errors } = await openGame(browser, { seed: 4 });
  await page.click(`#bp-side .side[data-side="${side}"]`); await page.evaluate(() => { CAMP = null; begin(true); }); await page.click('#os-go');
  T.ok(await page.evaluate(() => S.tut === 0) && await visible(page, '#coach'), `${side}: the quick tour starts its first step`);
  await page.evaluate(() => { for (let i = 0; i < 5; i++) tutRender(); draw(); });
  await page.context().close();
  const g = await openGame(browser, { seed: 4 });
  await g.page.click(`#bp-side .side[data-side="${side}"]`); await g.page.click('#guided');
  T.ok(await g.page.evaluate(() => !!S.tut2 && S.tut2.ci === 0) && await visible(g.page, '#tnote'), `${side}: the guided tutorial opens chapter 1 with its note`);
  await g.page.context().close();
  const l = await openGame(browser, { seed: 4 });
  await l.page.click(`#bp-side .side[data-side="${side}"]`); await l.page.click('#tutorial');
  T.ok(await visible(l.page, '#labmenu') && (await l.page.textContent('#labmenu-body')).length > 500, `${side}: the training range menu opens with its lessons`);
  const nb = await l.page.locator('#labmenu-body button[data-b]').count();
  T.ok(nb > 0, `${side}: the lesson list has battle buttons (${nb})`);
  T.ok(!errors.length && !l.errors.length, `${side}: no errors`, errors.concat(l.errors).slice(0, 3));
  await l.page.context().close();
}
await browser.close(); T.done();
