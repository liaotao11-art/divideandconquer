// Gate 3: each Grey Team level through the real screens, at tablet (1366x1024) and computer (1920x1080) size. With a campaign
// won, the Grey card opens its page; each Grey level opens on its objectives card, plays with the Grey sidebar and the status
// strip, and fits the screen. Screenshots of the card and of play go to tests/shots.
import { launch, openGame, run, stepErrors, suite, ROOT } from './lib.mjs';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const T = suite('t27 Grey level screens');
const SHOTS = resolve(ROOT, 'tests/shots'); mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
const visible = (page, sel) => page.locator(sel).isVisible();
const fits = async (page, sel, vp) => { const b = await page.locator(sel).boundingBox(); return !!b && b.x >= 0 && b.y >= 0 && b.x + b.width <= vp.width + 1 && b.y + b.height <= vp.height + 1 && b.width > 100; };
const NAMES = { G1: 'First Flight', G2: 'Hit and Fade', G3: 'Third Party', G4: 'Deep Water' };
for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  for (const id of ['G1', 'G2', 'G3', 'G4']) {
    const { page, errors } = await openGame(browser, { seed: 21, viewport: vp });
    // the Blue campaign counts as won, so the Grey card opens
    await page.evaluate(id => { campaignWon = t => t === 'blue'; for (const r of CAMPAIGN_MENU.grey) { if (r[0] === id) break; PROG.grey.won[r[0]] = 1; } levelMenu(); }, id);   // (the levels before it won)
    await page.click('#teampick [data-team="grey"]');
    T.ok(await visible(page, `#lvlist [data-lv="${id}"]`) && await fits(page, `#lvlist [data-lv="${id}"]`, vp), `${tag} ${id}: its button is on the Grey page and fits the screen`);
    if (id === 'G1') await page.screenshot({ path: resolve(SHOTS, `t27-grey-levels-${vp.width}.png`) });
    await page.click(`#lvlist [data-lv="${id}"]`);
    T.ok(await visible(page, '#objstart') && (await page.textContent('#os-card')).includes(NAMES[id]), `${tag} ${id}: the level opens on its objectives card`);
    T.ok(await fits(page, '#os-card', vp) && await fits(page, '#os-go', vp), `${tag} ${id}: the card and its button fit the screen`);
    await page.screenshot({ path: resolve(SHOTS, `t27-${id}-card-${vp.width}.png`) });
    await page.click('#os-go');
    T.ok(await page.evaluate(id => S.lv && S.lv.id === id && !S.gate && S.speed === 1 && greyPlay(), id), `${tag} ${id}: the clock runs, played as the Grey Team`);
    await run(page, 20);
    // pick the first Grey group so the sidebar shows its orders
    await page.evaluate(() => { const u = S.units.find(u => u.alive && u.side === 'grey'); if (u) S.sel = [u.id]; hud(); draw(); });
    const strip = await page.evaluate(() => el('st-tw').textContent.trim());
    T.ok(/\d+ \/ \d+/.test(strip), `${tag} ${id}: the status strip keeps the level's count (${strip})`, strip);
    await page.screenshot({ path: resolve(SHOTS, `t27-${id}-play-${vp.width}.png`) });
    const se = await stepErrors(page);
    T.ok(!se.length && !errors.length, `${tag} ${id}: no page or step errors`, [...errors, ...se].slice(0, 3));
    await page.close();
  }
}
await browser.close();
T.done();
