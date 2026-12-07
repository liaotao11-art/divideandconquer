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

await browser.close();
T.done();
