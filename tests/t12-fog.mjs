// Strict fog of war (on for every new game). Commanding Blue: Red's ships are on the picture only when a Blue radar
// holds them; no Red command, launch or raid lines; and no share of the time Red has held the air over Taiwan, in the
// status strip, the objectives or the quarter-hour summary. Commanding Red, all of that is still told. The old picture
// (fog:'legacy', as in a save from before) is unchanged.
import { launch, openGame, run, suite } from './lib.mjs';
const T = suite('t12 strict fog of war');
const browser = await launch();
const out = {};
for (const [key, side, fog] of [['blue', 'blue', undefined], ['red', 'red', undefined], ['legacy', 'blue', 'legacy']]) {
  const { page, errors } = await openGame(browser, { seed: 23 });
  await page.evaluate(([side, fog]) => {
    window.LOG = []; const s0 = say; say = function (t) { LOG.push(t); return s0.apply(this, arguments); };
    const c = Object.assign({}, cfg, FIXED, { side }); if (fog) c.fog = fog;
    CAMP = null; newGame(c); S.speed = 1;
  }, [side, fog]);
  await run(page, 60);
  out[key] = await page.evaluate(() => {
    hud(); objStrip();
    const tw = el('st-tw'), card = objHtml();
    const rs = S.units.filter(u => u.alive && u.side === 'red' && u.T.ship);
    return {
      fog: S.cfg.fog, redShips: rs.length, onPic: rs.filter(u => S.seen.has(u.id)).length,
      intel: LOG.filter(t => /^Red command|^Red: \d+ aircraft crossing|^Red bomber raid|KJ-500 is climbing out/.test(t)).length,
      summaryAir: LOG.filter(t => /^Last 15 min/.test(t) && /Air over the island/.test(t)).length,
      summaries: LOG.filter(t => /^Last 15 min/.test(t)).length,
      strip: tw.textContent, stripBar: tw.classList.contains('obj'),
      cardShare: /%<\/b> of the time/.test(card), cardNow: /Now: /.test(card),
      intro: /data-k="air"/.test(objIntroHtml()),
    };
  });
  out[key].errors = errors.length;
  await page.context().close();
}
const { blue: b, red: r, legacy: l } = out;
T.note(JSON.stringify(out));
T.ok(b.fog === 'strict' && r.fog === 'strict' && l.fog === 'legacy', 'a new game has strict fog; a game set to the old picture keeps it', [b.fog, r.fog, l.fog]);
T.ok(b.onPic > 0 && b.onPic < b.redShips, `Blue's picture holds the Red ships its radars see (${b.onPic} of ${b.redShips}), not all of them`, b);
T.ok(l.onPic === l.redShips, 'with the old picture Blue sees every Red ship', l);
T.ok(b.intel === 0, 'commanding Blue, no Red command, launch or raid lines', b.intel);
T.ok(r.intel > 0 && l.intel > 0, 'commanding Red, and with the old picture, they are still told', { red: r.intel, legacy: l.intel });
T.ok(b.summaries > 0 && b.summaryAir === 0, 'Blue\'s quarter-hour summaries leave out the air share', b);
T.ok(r.summaryAir > 0 && l.summaryAir > 0, 'Red\'s, and the old picture\'s, still give it', { red: r.summaryAir, legacy: l.summaryAir });
T.ok(!/%/.test(b.strip) && !b.stripBar && /over Taiwan now/.test(b.strip), 'Blue\'s status strip shows what is over Taiwan now, with no share and no bar: ' + b.strip, b.strip);
T.ok(/%/.test(r.strip) && r.stripBar && /%/.test(l.strip) && l.stripBar, 'Red\'s strip, and the old picture\'s, keep the share and its bar', { red: r.strip, legacy: l.strip });
T.ok(!b.cardShare && b.cardNow && !b.intro, 'Blue\'s objectives card and opening card give no share, only what is over Taiwan now', b);
T.ok(r.cardShare && l.cardShare && r.intro && l.intro, 'Red\'s, and the old picture\'s, still give it', { red: r.cardShare, legacy: l.cardShare });
T.ok(!b.errors && !r.errors && !l.errors, 'no page errors', [b.errors, r.errors, l.errors]);
await browser.close(); T.done();
