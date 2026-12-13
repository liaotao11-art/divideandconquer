// Phase 4 step 4b: identifying contacts (the outline's "What identifies a contact" and "Unknown contacts"). In a campaign
// level a held contact is either identified (its type and side's colour) or unknown (a dashed off-white ring). A radar plane
// identifies out to its full range, a fighter within its own radar range, any other sensor within half its range. The identity
// lasts 4 game minutes after a contact is lost. Nothing the player is shown names an unknown contact; a lost contact leaves its
// own shape or the ring. It all survives a save and a reload, and holds whichever side the player commands.
import { launch, openGame, run, suite, ROOT } from './lib.mjs';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
const T = suite('t30 identifying contacts');
const SHOTS = resolve(ROOT, 'tests/shots'); mkdirSync(SHOTS, { recursive: true });
const browser = await launch();

// a controlled level: a lone sensor of the player's and one enemy contact we move about
const setup = async (page, level, sensorT, foeT) => page.evaluate(([level, sensorT, foeT]) => {
  for (const s of ['brief', 'debrief', 'night']) { const e = document.getElementById(s); if (e) e.classList.add('hidden'); }
  levelStart(level); const o = document.getElementById('objstart'); if (o) o.classList.add('hidden'); S.gate = null; S.speed = 1;
  const me = mineSide(), foeSide = ['blue', 'red', 'grey'].find(s => s !== me && hostile(me, s));
  S.units = [];
  const s = addUnit(sensorT, 5200, 1900, { side: me }); s.hide = false; if (s.on !== undefined) s.on = true;
  const foe = addUnit(foeT, 5200, 1860, { side: foeSide }); foe.hide = false;
  window.__s = s.id; window.__foe = foe.id;
  return { me, foeSide };
}, [level, sensorT, foeT]);

// place the contact at a fraction of the sensor's effective range against it, then rebuild with a fresh memory
const atFrac = (page, frac) => page.evaluate((frac) => {
  const s = byId(window.__s), foe = byId(window.__foe);
  const R5 = (s.T.det || (s.T.fighter ? s.T.radar : 0) || (s.T.ship ? SHIP_RADAR[s.type] || 0 : 0));
  foe.x = s.x; foe.y = s.y - R5 * frac;                         // a first guess, then refine using the real (RCS-scaled) range
  const R = radarR(R5, foe, s); foe.y = s.y - R * frac;
  S.ident = {}; S.seenMark = new Map(); buildCaches();
  return { held: seenBy(mineSide(), foe), idd: identifiedBy(mineSide(), foe), R: +R.toFixed(0) };
}, frac);

for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  const { page, errors } = await openGame(browser, { seed: 30, viewport: vp });

  // a radar plane identifies a contact it holds out to its full range
  await setup(page, 'B1', 'E2D', 'J10');
  const rp = await atFrac(page, 0.9);
  T.ok(rp.held && rp.idd, `${tag}: a radar plane identifies a contact at 0.9 of its range`, rp);

  // a fighter identifies a contact inside its own radar range
  await setup(page, 'B1', 'F18', 'J10');
  const ft = await atFrac(page, 0.9);
  T.ok(ft.held && ft.idd, `${tag}: a fighter identifies a contact inside its radar range`, ft);

  // a ship identifies only within half its range: unknown at 0.7, identified at 0.4
  await setup(page, 'B1', 'DDG', 'J10');
  const sh7 = await atFrac(page, 0.7), sh4 = await atFrac(page, 0.4);
  T.ok(sh7.held && !sh7.idd && sh4.held && sh4.idd, `${tag}: a ship identifies within half its range, not beyond`, { sh7, sh4 });

  // a jammer is not a radar plane or a fighter: half range too
  await setup(page, 'B1', 'EA18G', 'J10');
  const jm = await atFrac(page, 0.7);
  T.ok(jm.held && !jm.idd, `${tag}: a jammer identifies only within half its range`, jm);

  // the 4-minute memory: identified, then held out of range stays identified; lost 3 min still known, 5 min unknown
  await setup(page, 'B1', 'DDG', 'J10');
  const mem = await page.evaluate(() => {
    const s = byId(window.__s), foe = byId(window.__foe);
    const R5 = (s.T.det || (s.T.fighter ? s.T.radar : 0) || (s.T.ship ? SHIP_RADAR[s.type] || 0 : 0));
    const put = frac => { foe.x = s.x; foe.y = s.y - R5 * frac; const R = radarR(R5, foe, s); foe.y = s.y - R * frac; };   // position, then refine for the RCS-scaled range at that aspect
    S.ident = {}; S.seenMark = new Map();
    put(0.4); buildCaches(); const id0 = identifiedBy('blue', foe);                               // identified close in
    put(0.9); buildCaches(); const kept = identifiedBy('blue', foe);                              // still held, out of ident range
    foe.x = 1; foe.y = 1; buildCaches();                                                          // lost
    const markShape = S.seenMark.has(foe.id) && S.seenMark.get(foe.id).ident;
    S.t += 3; buildCaches(); const at3 = identifiedBy('blue', foe);
    S.t += 3; buildCaches(); const at6 = identifiedBy('blue', foe);
    return { id0, kept, markShape, at3, at6 };
  });
  T.ok(mem.id0 && mem.kept && mem.markShape && mem.at3 && !mem.at6, `${tag}: identity is kept while held and 4 minutes after, no longer`, mem);

  // nothing drawn or in the inspector names an unknown contact; the ring is drawn
  await setup(page, 'B1', 'DDG', 'J10');
  const leak = await page.evaluate(() => {
    const s = byId(window.__s), foe = byId(window.__foe);
    const R5 = (s.T.det || (s.T.fighter ? s.T.radar : 0) || (s.T.ship ? SHIP_RADAR[s.type] || 0 : 0));
    foe.x = s.x; foe.y = s.y - R5 * 0.7; const R = radarR(R5, foe, s); foe.y = s.y - R * 0.7;
    S.ident = {}; S.seenMark = new Map(); buildCaches();
    cam.k = 1.6; cam.x = cw / 2 - foe.x * 1.6; cam.y = ch / 2 - foe.y * 1.6; S.sel = []; S.insp = foe.id;
    const texts = [], g = ctx, of = g.fillText.bind(g), os = g.strokeText.bind(g);
    g.fillText = (t, x, y) => { texts.push(String(t)); return of(t, x, y); };
    g.strokeText = (t, x, y) => { texts.push(String(t)); return os(t, x, y); };
    draw(); hud(); g.fillText = of; g.strokeText = os;
    const insp = document.getElementById('insp').innerText;
    return { ring: !!AIR_MARKS.find(m => m.unknown), drawLeak: texts.some(t => t.includes('J-10')), inspLeak: /J-10|J10/.test(insp), unknownNamed: /Unknown contact/.test(insp) };
  });
  T.ok(leak.ring && !leak.drawLeak && !leak.inspLeak && leak.unknownNamed, `${tag}: an unknown is a ring named 'Unknown contact', its type never shown`, leak);
  await page.screenshot({ path: resolve(SHOTS, `t30-unknown-${vp.width}.png`) });

  // an identified enemy's intel card carries the figures (public ones for Falcon Sweep's own aircraft)
  await setup(page, 'B1', 'E2D', 'J10');
  const card = await page.evaluate(() => {
    const foe = byId(window.__foe), s = byId(window.__s); foe.x = s.x; foe.y = s.y - 40; S.ident = {}; buildCaches();
    const idd = identifiedBy('blue', foe), h = intelHeader(foe);
    return { idd, radius: /Combat radius/.test(h), ceil: /Ceiling/.test(h), rret: /Radar return/.test(h) };
  });
  T.ok(card.idd && card.radius && card.ceil && card.rret, `${tag}: an identified enemy's card shows combat radius, ceiling and radar return`, card);

  // the same rules playing as Red and as Grey
  for (const [lv, sensorT, foeT] of [['R1', 'DDG', 'F18'], ['G1', 'ANCHAR', 'F18']]) {
    const s = await setup(page, lv, sensorT, foeT);
    const a = await atFrac(page, 0.4), b = await atFrac(page, 0.7);
    T.ok(a.idd && b.held && !b.idd, `${tag}: playing as ${s.me}, a ship identifies within half its range`, { me: s.me, a, b });
  }

  // a save and reload keeps the identity memory
  await setup(page, 'B1', 'E2D', 'J10');
  const save = await page.evaluate(() => {
    const foe = byId(window.__foe), s = byId(window.__s); foe.x = s.x; foe.y = s.y - 40; S.ident = {}; buildCaches();
    const before = identifiedBy('blue', foe);
    const blob = saveEnc(S); const S2 = saveDec(blob); saveFix();
    const foe2 = S2.units.find(u => u.id === foe.id), M = S2.ident && S2.ident.blue;
    return { before, kept: !!(M && M.has(foe.id)) };
  });
  T.ok(save.before && save.kept, `${tag}: the identity memory survives a save and reload`, save);

  T.ok(!errors.length, `${tag}: no page errors`, errors.slice(0, 3));
}
await browser.close();
T.done();
