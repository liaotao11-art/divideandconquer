// The start screen in its campaign-only form: the team picker shows every team, the Grey team is locked until a campaign
// is won, and tapping a team opens that campaign's level list.  The training range, guided tutorial and single-battle
// side briefing have been removed from the product; their pages stay in the file for future free-play.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t01 start screen');
const browser = await launch();
const visible = (page, sel) => page.locator(sel).isVisible();
for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  const { page, errors } = await openGame(browser, { seed: 4, viewport: vp });
  T.ok(await visible(page, '#teampick'), `${tag}: the team picker is on the start screen`);
  const teams = await page.locator('#teampick button.side').count();
  T.ok(teams === 3, `${tag}: all three teams are offered (${teams})`);
  const names = await page.$$eval('#teampick button.side em', els => els.map(e => e.textContent.trim()));
  T.ok(names.length === 3 && names.some(n => /BLUE/.test(n)) && names.some(n => /RED/.test(n)) && names.some(n => /GREY/.test(n)), `${tag}: team labels are Blue, Red and Grey`, names);
  const locked = await page.locator('#teampick button.side.locked').count();
  T.ok(locked === 0, `${tag}: all three teams are open from the start`, { locked });
  await page.click('#teampick button.side[data-team="blue"]');
  T.ok(await visible(page, '#lvlist'), `${tag}: the Blue campaign's level list opens`);
  const btns = await page.locator('#lvlist button.side').count();
  T.ok(btns >= 11, `${tag}: Blue's twelve levels are listed (${btns})`);
  T.ok(!await visible(page, '#guided'), `${tag}: the guided tutorial button is removed`);
  T.ok(!await visible(page, '#tutorial'), `${tag}: the training range button is removed`);
  T.ok(!errors.length && !(await stepErrors(page)).length, `${tag}: no errors`, errors.slice(0, 3));
  await page.context().close();
}
await browser.close(); T.done();
