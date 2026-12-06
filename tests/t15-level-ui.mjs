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
const LEVELS_BUILT = ['B1', 'B2', 'R1', 'G1', 'G2', 'G3', 'G4'];   // the levels built so far; grows as levels are added
const visible = (page, sel) => page.locator(sel).isVisible();
const fits = async (page, sel, vp) => { const b = await page.locator(sel).boundingBox(); return !!b && b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width + 1 && b.width > 100; };
for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  for (const [id, seed, name] of [['B1', 3, 'First Contact'], ['R1', 4, 'Southwest Corner']]) {
    const { page, errors } = await openGame(browser, { seed, viewport: vp });
    // the start screen: a card for each team's campaign; Grey is shut until the Blue or the Red campaign is won
    const teams = await page.evaluate(() => [...document.querySelectorAll('#teampick .side')].map(b => ({ team: b.dataset.team, off: b.disabled, text: b.textContent })));
    T.ok(teams.map(x => x.team).join() === 'blue,red,grey' && !teams[0].off && !teams[1].off && teams[2].off && /LOCKED/.test(teams[2].text),
      `${tag} ${id}: the first page offers Blue, Red and Grey; Grey is locked`, teams.map(x => [x.team, x.off]));
    const either = await page.evaluate(() => { const was = campaignWon, r = {};
      for (const w of ['', 'blue', 'red']) { campaignWon = t => t === w; r[w || 'none'] = greyOpen(); }
      campaignWon = was; return r; });
    T.ok(!either.none && either.blue && either.red, `${tag} ${id}: Grey opens once the Blue or the Red campaign is won`, either);
    for (const t of ['blue', 'red', 'grey']) T.ok(await fits(page, `#teampick [data-team="${t}"]`, vp), `${tag} ${id}: the ${t} card fits the screen`);
    T.ok(!(await visible(page, '#lvlist')), `${tag} ${id}: no levels until a team is picked`);
    T.ok(!(await visible(page, '#resume')), `${tag} ${id}: no Resume the war on the first page`);
    await page.click('#teampick [data-team="grey"]', { force: true });
    T.ok(!(await visible(page, '#lvlist')), `${tag} ${id}: clicking the locked Grey card opens nothing`);
    // the team's page: its twelve levels, the built ones open
    await page.click(`#teampick [data-team="${id[0] === 'B' ? 'blue' : 'red'}"]`);
    const lv = await page.evaluate(() => [...document.querySelectorAll('#lvlist .side')].map(b => ({ id: b.dataset.lv, off: b.disabled })));
    T.ok(lv.length === 12 && lv.every(x => x.id[0] === id[0]) && lv.filter(x => !x.off).every(x => LEVELS_BUILT.includes(x.id)) && !lv.find(x => x.id === id).off,
      `${tag} ${id}: the team's page lists its 12 levels, only the built ones open`, lv);
    T.ok(await visible(page, `#lvlist [data-lv="${id}"]`) && await fits(page, `#lvlist [data-lv="${id}"]`, vp), `${tag} ${id}: its button is on its team's page and fits the screen`);
    if (vp.width === 1366 && id === 'B1') await page.screenshot({ path: resolve(SHOTS, 't15-blue-levels.png') });
    await page.click('#lv-back');
    T.ok(await visible(page, '#teampick') && !(await visible(page, '#lvlist')), `${tag} ${id}: All teams goes back to the team cards`);
    await page.click('#bp-side .side[data-side="blue"]');
    T.ok(await visible(page, '#guided') && await visible(page, '#tutorial'), `${tag} ${id}: the tutorial and the training range are still offered`);
    T.ok(!(await visible(page, '#start')) && !(await visible(page, '#startskip')) && !(await visible(page, '#opt-campaign')), `${tag} ${id}: One battle and the Five-day war are gone from the menu`);
    await page.click('#bp-back');
    // into the level: its card first, the clock held
    await page.click(`#teampick [data-team="${id[0] === 'B' ? 'blue' : 'red'}"]`);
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
    T.ok(await visible(page, `#lvlist [data-lv="${id}"]`), `${tag} ${id}: Back to the levels shows its team's list`);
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
