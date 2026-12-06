// Phase 1: a level through the real screens, at tablet (1366x1024) and computer (1920x1080) size. The start screen lists the
// levels and no longer offers One battle or the Five-day war; a level opens on its objectives card; the status strip and the
// objectives pop-up keep its count; it ends on its own debrief, which can play it again or go back to the levels.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './lib.mjs';
const T = suite('t15 level screens');
const SHOTS = resolve(ROOT, 'tests/shots'); mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
const visible = (page, sel) => page.locator(sel).isVisible();
const fits = async (page, sel, vp) => { const b = await page.locator(sel).boundingBox(); return !!b && b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width + 1 && b.width > 100; };
for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  for (const [id, seed, name] of [['B1', 3, 'First Contact'], ['R1', 4, 'Southwest Corner']]) {
    const { page, errors } = await openGame(browser, { seed, viewport: vp });
    // the start screen: the levels, and none of the old modes
    T.ok(await visible(page, `#lvlist [data-lv="${id}"]`) && await fits(page, `#lvlist [data-lv="${id}"]`, vp), `${tag} ${id}: its button is on the first page and fits the screen`);
    T.ok(!(await visible(page, '#resume')), `${tag} ${id}: no Resume the war on the first page`);
    if (id === 'B1') {     // the Grey Team's first four levels: on the first page, locked, and a click does nothing
      const g = await page.evaluate(() => [...document.querySelectorAll('#lvgrey .side')].map(b => ({ id: b.dataset.lv, off: b.disabled && b.classList.contains('locked'), text: b.textContent })));
      T.ok(g.length === 4 && g.every(x => x.off && /LOCKED/.test(x.text)) && g.map(x => x.id).join() === 'G1,G2,G3,G4', `${tag}: Grey Team levels 1 to 4 are on the first page, locked`, g);
      T.ok(/YELLOW SEA/.test(g[0].text) && /PHILIPPINE SEA AND GUAM/.test(g[3].text), `${tag}: Grey 1 is in the Yellow Sea and Grey 4 in the Philippine Sea`, g.map(x => x.text.slice(0, 50)));
      T.ok(await fits(page, '#lvgrey [data-lv="G4"]', vp), `${tag}: the Grey cards fit the screen`);
      await page.click('#lvgrey [data-lv="G1"]', { force: true });
      T.ok(await page.evaluate(() => !S || !S.lv), `${tag}: clicking a locked Grey level starts nothing`);
    }
    await page.click('#bp-side .side[data-side="blue"]');
    T.ok(await visible(page, '#guided') && await visible(page, '#tutorial'), `${tag} ${id}: the tutorial and the training range are still offered`);
    T.ok(!(await visible(page, '#start')) && !(await visible(page, '#startskip')) && !(await visible(page, '#opt-campaign')), `${tag} ${id}: One battle and the Five-day war are gone from the menu`);
    await page.click('#bp-back');
    // into the level: its card first, the clock held
    await page.click(`#lvlist [data-lv="${id}"]`);
    T.ok(await visible(page, '#objstart') && (await page.textContent('#os-card')).includes(name), `${tag} ${id}: the level opens on its objectives card`);
    T.ok(await page.evaluate(id => S.lv && S.lv.id === id && S.gate && S.speed === 0, id), `${tag} ${id}: the level is built and held`);
    if (vp.width === 1366) await page.screenshot({ path: resolve(SHOTS, `t15-${id}-card.png`) });
    await page.click('#os-go');
    T.ok(await page.evaluate(() => !S.gate && S.speed === 1), `${tag} ${id}: closing the card starts the clock`);
    await run(page, 30);
    await page.evaluate(() => { hud(); draw(); });
    const strip = await page.evaluate(() => ({ tw: el('st-tw').textContent, obj: el('st-tw').classList.contains('obj') }));
    T.ok(/\d+ \/ \d+/.test(strip.tw) && strip.obj, `${tag} ${id}: the status strip keeps the level's count (${strip.tw.trim()})`, strip);
    await page.click('#st-tw'); await page.evaluate(() => objTick(true));
    const pop = await page.evaluate(() => !el('objp').classList.contains('hidden') ? el('objp').textContent : '');
    T.ok(pop.includes(name) && /NOT YET|DONE|SO FAR/.test(pop), `${tag} ${id}: tapping it shows the objectives as they stand`, pop.slice(0, 200));
    if (vp.width === 1366) await page.screenshot({ path: resolve(SHOTS, `t15-${id}-play.png`) });
    await page.evaluate(() => popToggle('objp', false));
    // to the end, and the debrief
    for (let m = 30; m < 200 && !(await page.evaluate(() => S.over)); m += 10) await run(page, 10);
    T.ok(await visible(page, '#debrief') && /Level (won|lost)/.test(await page.textContent('#debriefbody')), `${tag} ${id}: the level ends on its debrief`);
    if (vp.width === 1366) await page.screenshot({ path: resolve(SHOTS, `t15-${id}-debrief.png`), fullPage: false });
    T.ok(await fits(page, '#lv-again', vp) && await fits(page, '#lv-menu', vp), `${tag} ${id}: its buttons fit the screen`);
    await page.click('#lv-again');
    T.ok(await visible(page, '#objstart') && await page.evaluate(id => S.lv.id === id && S.t === 0, id), `${tag} ${id}: Play it again starts it over`);
    await page.click('#os-go'); await run(page, 200);
    await page.click('#lv-menu');
    T.ok(await visible(page, '#lvlist'), `${tag} ${id}: Back to the levels shows the list`);
    T.ok(!errors.length && !(await stepErrors(page)).length, `${tag} ${id}: no page or step errors`, errors.slice(0, 3));
    await page.context().close();
  }
}
// free play: once a campaign is won (Phase 4 will record it), One battle and the Five-day war come back; the quick tour does not
{
  const { page, errors } = await openGame(browser, { seed: 5 });
  await page.click('#bp-side .side[data-side="blue"]');
  const shut = { battle: await visible(page, '#startskip'), war: await visible(page, '#opt-campaign'), settings: await visible(page, '#advtog') };
  await page.evaluate(() => { freePlayOpen = () => true; freePlaySync(); });
  const open = { battle: await visible(page, '#startskip'), war: await visible(page, '#opt-campaign'), settings: await visible(page, '#advtog'), tour: await visible(page, '#start') };
  T.ok(!shut.battle && !shut.war && !shut.settings, 'before a campaign is won: no One battle, no Five-day war, no war settings', shut);
  T.ok(open.battle && open.war && open.settings && !open.tour, 'once one is won: One battle and the Five-day war return as free play, without the quick tour', open);
  await page.click('#startskip'); await page.click('#os-go'); await run(page, 5);
  T.ok(await page.evaluate(() => !S.lv && inWar() && S.t > 4.9), 'free play starts the Taiwan war');
  T.ok(!errors.length, 'free play: no errors', errors.slice(0, 3));
  await page.context().close();
}
await browser.close(); T.done();
