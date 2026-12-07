// Phase 4: the campaign layer. Progress is kept on the device apart from battle saves: a level opens once the one before
// it is won, a won level can be played again, the bonus objectives met are kept, winning Level 12 of Blue or Red opens the
// Grey Team, any campaign won brings back free play, and Reset clears it all.
import { launch, run, suite, GAME_FILE } from './lib.mjs';
const T = suite('t28 campaign layer');
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width: 1366, height: 1024 } });
const page = await ctx.newPage();
await page.addInitScript(() => { let s = 7; Math.random = () => { let t = s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; window.requestAnimationFrame = () => 0; });
const open = async () => { await page.goto('file://' + GAME_FILE); await page.waitForFunction(() => typeof newGame === 'function'); };
await open();
const lv = team => page.evaluate(t => { menuTeam(t); return [...document.querySelectorAll('#lvlist .side')].map(b => ({ id: b.dataset.lv, off: b.disabled, text: b.textContent })); }, team);

// a fresh device: only the first level of each campaign is open
let b = await lv('blue');
T.ok(!b[0].off && b[1].off && /WIN LEVEL 1 TO OPEN/.test(b[1].text), 'fresh: Blue 1 open, Blue 2 shut until Blue 1 is won', b.slice(0, 2).map(x => [x.id, x.off]));
T.ok(await page.evaluate(() => !greyOpen() && !freePlayOpen()), 'fresh: the Grey Team and free play are shut');

// win Blue 1 through the level itself: its end keeps the win
await page.evaluate(() => { for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden'); levelStart('B1'); S.speed = 1; levelEnd(true); });
b = await lv('blue');
T.ok(!b[1].off && /WON/.test(b[0].text), 'Blue 1 won: it reads WON, and Blue 2 opens', b.slice(0, 2).map(x => [x.id, x.off, x.text.slice(-30)]));

// it is still there after a reload
await open();
b = await lv('blue');
T.ok(!b[1].off && /WON/.test(b[0].text), 'after a reload the win is still kept', b.slice(0, 2).map(x => [x.id, x.off]));

// a bonus met is kept, and adds to those met before
await page.evaluate(() => { PROG.grey.won.G1 = PROG.grey.won.G2 = 1; levelStart('G3'); const o = S.lv.obj.find(o => o.role === 'bonus'); o.state = 'met'; levelEnd(true); });
const g = await page.evaluate(() => ({ bonus: PROG.grey.bonus.G3, won: PROG.grey.won.G3 }));
T.ok(g.won && JSON.stringify(g.bonus) === '[0]', 'a bonus objective met is kept with the win', g);
const gl = await lv('grey');
T.ok(/BONUS 1 \/ 1/.test(gl[2].text), 'the level button shows the bonus met', gl[2].text.slice(-40));

// Level 12 of Blue won: the Grey Team opens, and free play comes back
await page.evaluate(() => { PROG.blue.won.B12 = 1; progSave(); levelMenu(); freePlaySync(); });
const op = await page.evaluate(() => ({ grey: greyOpen(), free: freePlayOpen(), card: !document.querySelector('#teampick [data-team="grey"]').disabled, body: document.body.classList.contains('free') }));
T.ok(op.grey && op.free && op.card && op.body, 'Blue\'s campaign won: the Grey Team\'s card opens and free play returns', op);

// Reset clears everything
await page.evaluate(() => { window.confirm = () => true; el('prog-reset').click(); });
const rs = await page.evaluate(() => ({ won: Object.keys(PROG.blue.won).length + Object.keys(PROG.grey.won).length, grey: greyOpen(), free: freePlayOpen(), stored: localStorage.getItem(PROG_KEY) }));
T.ok(rs.won === 0 && !rs.grey && !rs.free, 'Reset clears every win, and shuts the Grey Team and free play again', rs);

// ---- the technology filter
const tf = await page.evaluate(() => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  levelStart('B1'); S.speed = 1;
  const f18 = S.units.find(u => u.type === 'F18' && u.side === 'blue'), ddg = S.units.find(u => u.type === 'DDG' && u.side === 'blue');
  const r = { f18: f18.T.asmW, f18n: f18.asm, base: TYPE.F18.asmW, ddg6: ddg.ad.sm6, ddg2: ddg.ad.sm2, ddgVs: ddg.ad.vsM.join(),
    redT: S.units.filter(u => u.side === 'red').every(u => !u.T.techOf) };
  r.locked = { lrasmB1: techLocked('LRASM', 'B1'), lrasmB5: techLocked('LRASM', 'B5'), sm6B8: techLocked('SM6', 'B8'), pl17R1: techLocked('R172', 'R1'), pl17R2: techLocked('R172', 'R2'), hpn: techLocked('HPN', 'B1') };
  return r;
});
T.ok(tf.f18 === 'HPN' && tf.base === 'LRASM' && tf.f18n > 0, 'Blue 1: the F/A-18E carries Harpoons while the LRASM is locked (it opens in Blue 5)', tf);
T.ok(tf.ddg6 === 0 && tf.ddg2 === 32 && !/SM6/.test(tf.ddgVs), 'Blue 1: a destroyer\'s SM-6 cells hold SM-2s', tf);
T.ok(tf.redT, 'Blue 1: the enemy is not filtered', tf);
T.ok(tf.locked.lrasmB1 && !tf.locked.lrasmB5 && !tf.locked.sm6B8 && tf.locked.pl17R1 && !tf.locked.pl17R2 && !tf.locked.hpn,
  'locks follow the New tech column: LRASM from Blue 5, SM-6 from Blue 8, PL-17 from Red 2; a weapon no level unlocks is never locked', tf.locked);
// a replay uses the level's own set, whatever has been won since
const rp = await page.evaluate(() => { PROG.blue.won = { B1: 1, B2: 1, B3: 1, B4: 1, B5: 1 }; levelStart('B1'); return S.units.find(u => u.type === 'F18' && u.side === 'blue').T.asmW; });
T.ok(rp === 'HPN', 'replaying Blue 1 after Blue 5 is won still uses Blue 1\'s set', rp);
// the Grey Team's own campaign: the X-47B carries the AGM-65 until Grey 6 unlocks the JSM; the CL-1201 Navy TACMS until Grey 10
const gr = await page.evaluate(() => {
  levelStart('G1'); const x = S.units.find(u => u.type === 'X47B' || (u.aboard && u.aboard.X47B));
  const xT = techType('X47B', {}).asmW, w = WPN[techFallback('JSM', 'G1')];
  levelStart('G3'); const cl = S.units.find(u => u.type === 'CL1201');
  return { xw: techFallback('JSM', 'G1'), wName: w && w.name, wRng: w && w.rng, locked: techLocked('JSM', 'G1'), g6: techLocked('JSM', 'G6'), cl: cl ? cl.T.asmW : 'none (arrives in a wave)', cps: techFallback('PK_CPS', 'G3') };
});
T.ok(gr.xw === 'AGM65' && /Maverick/.test(gr.wName) && gr.wRng === 12 && gr.locked && !gr.g6, 'Grey Team: the X-47B\'s JSM is locked until Grey 6, and the AGM-65 (the pack\'s 12 nm) is carried instead', gr);
T.ok(gr.cps === 'PK_NTACMS', 'Grey Team: the CL-1201\'s CPS falls back to Navy TACMS', gr);
// a filtered unit comes back filtered from a saved level
const sv = await page.evaluate(() => { levelStart('B1'); S.speed = 1; const ok = saveGame('2'); const l = saveLoad('2'); const f = S.units.find(u => u.type === 'F18' && u.side === 'blue'); return { ok, l, w: f && f.T.asmW, n: f && f.T.n }; });
T.ok(sv.ok && sv.l && sv.w === 'HPN' && sv.n === 'F/A-18E', 'a saved level loads with the filtered weapons still swapped', sv);
// a package choice offers only unlocked units
const pc = await page.evaluate(() => techChoose([{ F22: 2 }, { F15J: 2 }], 'B2').map(c => Object.keys(c)[0]).join());
T.ok(pc === 'F22', 'a package choice drops a package whose units are still locked', pc);

// the Armory: from the team page, what is unlocked up to the next level, newest first and marked NEW, each drawn
await page.evaluate(() => { PROG.blue.won = { B1: 1 }; PROG.blue.met = {}; progSave(); });
for (const [w, h] of [[1366, 1024], [1920, 1080]]) {
  await page.setViewportSize({ width: w, height: h }); await open(); await page.click('#teampick [data-team="blue"]');
  await page.setViewportSize({ width: w, height: h });
  await page.click('#lv-armory');
  await page.waitForFunction(() => [...document.querySelectorAll('#armorybody img')].every(i => i.complete));
  const ar = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('#armorybody .arm-card')];
    return { shown: !el('armory').classList.contains('hidden'), n: cards.length, first: cards[0] && cards[0].querySelector('b').textContent,
      news: cards.filter(c => c.querySelector('.arm-new')).map(c => c.querySelector('b').textContent),
      imgs: cards.filter(c => { const i = c.querySelector('img'); return i && i.naturalWidth > 20; }).length,
      h1: document.querySelector('#armorybody h1').textContent, side: document.querySelector('#armorybody .arm-card b').scrollWidth };
  });
  T.ok(ar.shown && /up to level 2/.test(ar.h1) && ar.news.includes('F-22A') && !ar.news.includes('F/A-18E') && ar.imgs >= 9,
    `${w}×${h}: the Armory opens from the levels, up to Blue 2, with Blue 2's units marked NEW and the game's drawings`, { n: ar.n, first: ar.first, news: ar.news, imgs: ar.imgs });
  await page.screenshot({ path: `tests/shots/t28-armory-${w}.png` });
  await page.click('#arm-back');
}
// opening it leaves the game's own drawing state untouched
const st = await page.evaluate(() => ({ k: cam.k, sc: airSc(), main: ctx.canvas === cv }));
T.ok(st.main && st.sc > 0 && st.sc < 0.9, 'drawing for the Armory puts the main canvas and the aircraft scale back', st);
// the debrief of a won level has the Armory button
const db = await page.evaluate(() => { levelStart('B2'); S.speed = 1; levelEnd(true); return !!el('lv-arm'); });
T.ok(db, 'a won level\'s debrief offers the Armory');
// intel: the first enemy type seen gets a card that does not stop the clock, and it is kept and listed in the Armory
const it = await page.evaluate(() => {
  el('debrief').classList.add('hidden'); PROG.blue.met = {}; levelStart('B1'); S.speed = 1;
  const t0 = S.t; for (let i = 0; i < 50 * 40 && el('intel').classList.contains('hidden'); i++) step(0.02);
  const shown = !el('intel').classList.contains('hidden'), met = Object.keys(PROG.blue.met), t1 = S.t;
  step(0.02); const moving = S.t > t1;
  const kept = JSON.parse(localStorage.getItem('dc-progress-v1')).blue.met;
  armoryOpen('blue'); const listed = [...document.querySelectorAll('#armorybody h2:last-of-type + .arm-grid b')].map(b => b.textContent);
  return { shown, met, moving, kept: Object.keys(kept), listed, name: el('intel').querySelector('b') && el('intel').querySelector('b').textContent, mins: Math.round(t1 - t0) };
});
T.ok(it.shown && it.met.length >= 1 && it.moving && it.kept.length >= 1 && it.listed.length >= 1, 'intel: a first sighting shows its card, the clock runs on, and the type is kept and listed in the Armory', it);
await page.evaluate(() => { document.querySelectorAll('.screen').forEach(e => e.classList.add('hidden')); draw(); hud(); });
await page.screenshot({ path: 'tests/shots/t28-intel.png' });

await browser.close();
T.done();
