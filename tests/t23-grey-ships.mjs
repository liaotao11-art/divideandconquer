// Phase 3, step 4: the Grey Team's ships. Their air defence from the pack; the arsenal ships' remote aiming (no radar of
// their own: they fire on what a Yak-44E tracks); Habakkuk and the Ulyanovsks as Grey decks; the Anchar with her Ka-29;
// submarines that fight any side, a sonar picture per side, and the K-278 below the reach of torpedoes while deep.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t23 Grey ships and submarines');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 9, viewport: { width: 1366, height: 1024 } });

const fit = await page.evaluate(() => Object.fromEntries(['HABAKKUK', 'AS01', 'ULY', 'ANCHAR'].map(t => [t, SHIP_AD[t] && { ...SHIP_AD[t] }]).concat([['as01det', TYPE.AS01.det], ['k278', TYPE.K278.torps], ['t093', TYPE.T093.torps]])));
T.ok(fit.HABAKKUK && fit.HABAKKUK.sm6 === 96 && fit.HABAKKUK.ciws === 8 && fit.AS01.sm6 === 96 && fit.ULY.hhq9 === 48 && fit.ULY.ciws === 10 && fit.ANCHAR.hhq16 === 72 && fit.ANCHAR.ciws === 6,
  'Grey ships get their air defence from the pack: Habakkuk 96 SM-6 and 8 Phalanx, Ulyanovsk 48 HHQ-9B, Anchar 72 HHQ-16', fit);
T.ok(fit.as01det === 0 && fit.k278 === 16 && fit.t093 === 16, 'the arsenal ship has no radar of her own; the K-278 and Type 093 carry 16 torpedoes', fit);

const mk = (start, extra) => page.evaluate(({ start, extra }) => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  LEVELS.X = Object.assign({ id: 'X', name: 'Grey ships test', theatre: 'philsea', player: 'grey', sides: ['grey', 'blue', 'red'],
    points: { a: [5300, 1800], b: [5310, 1800], c: [5340, 1800], d: [5450, 1800], e: [5500, 1800] }, zones: {}, home: { blue: 'east', red: 'east' }, start,
    win: [{ type: 'killCount', side: 'blue', n: 99, cls: 'fighter', by: 999 }], lose: [] }, extra || {});
  levelStart('X'); S.speed = 1;
}, { start, extra });

// air defence: an Anchar under four Harpoons from a Burke 40 nm off
await mk({ grey: [{ group: 'g-uly1', take: { ANCHAR: 1 }, at: 'a', order: { at: 'a' } }], blue: [{ group: 'b-csg5', take: { DDG: 1 }, at: 'c', order: { at: 'c' } }] });
const ad0 = await page.evaluate(() => { const a = S.units.find(u => u.type === 'ANCHAR'), d = S.units.find(u => u.type === 'DDG'); d.asm = 0;
  for (let i = 0; i < 4; i++) fire(d, a, 'HPN', 1); return { mag: a.mag, have: !!a.ad }; });
await run(page, 6);
const ad1 = await page.evaluate(() => { const a = S.units.find(u => u.type === 'ANCHAR'); return { mag: a.mag, dmg: a.dmg || 0, alive: a.alive, left: S.missiles.filter(m => m.w === 'HPN').length }; });
T.ok(ad0.have && ad1.mag < ad0.mag && ad1.left === 0, 'the Anchar fires her own rounds at incoming Harpoons', { ad0, ad1 });

// remote aiming: an arsenal ship holds fire on a Burke 140 nm off that nothing Grey tracks, then fires once a Yak-44E has it
await mk({ grey: [{ group: 'g-uly1', take: { AS01: 1 }, at: 'a', order: { at: 'a' } }], blue: [{ group: 'b-csg5', take: { DDG: 1 }, at: 'e', order: { at: 'e' } }] });
await page.evaluate(() => { const d = S.units.find(u => u.type === 'DDG'); d.ad.sm6 = d.ad.sm2 = d.ad.essm = 0; syncMag(d); });
await run(page, 1);
const ra0 = await page.evaluate(() => ({ fired: S.stat.greySsm || 0, seen: seenBy('grey', S.units.find(u => u.type === 'DDG')) }));
await page.evaluate(() => { const d = S.units.find(u => u.type === 'DDG'); const y = levelAdd('YAK44', d.x - 60, d.y, { side: 'grey' }); y.station = [d.x - 60, d.y]; y.orbit = [d.x - 60, d.y]; });
await run(page, 1);
const ra1 = await page.evaluate(() => { const as = S.units.find(u => u.type === 'AS01'); return { fired: S.stat.greySsm || 0, asm: as.asm, w: as.T.asmW, flying: S.missiles.filter(m => m.from === as.id).length }; });
T.ok(!ra0.seen && ra0.fired === 0 && ra1.fired === 4 && ra1.asm === 8, 'the arsenal ship fires only once a Yak-44E tracks the Burke: four rounds, eight left', { ra0, ra1 });

// Grey decks: X-32s from Habakkuk go home to her deck, are turned round and go up again; a wave comes in on her deck
await mk({ grey: [{ group: 'g-habakkuk', take: { HABAKKUK: 1 }, at: 'a', order: { at: 'a' }, nm: 'Habakkuk' }, { group: 'g-habakkuk', take: { X32: 2 }, at: 'c', order: { at: 'c' } }], blue: [] },
  { waves: { grey: [{ at: 1, to: 'deck', units: { M4000: 2 }, order: { at: 'b' } }] } });
await page.evaluate(() => { for (const u of S.units.filter(z => z.type === 'X32')) { u.bvr = 0; u.wvr = 0; u.asm = 0; u.agm = 0; } });
await run(page, 8);
const dk = await page.evaluate(() => { const h = S.units.find(u => u.type === 'HABAKKUK');
  return { cvgs: S.cvgs.map(c => c.type), landed: S.units.filter(u => u.type === 'X32' && u.landed).length, turn: S.lv.turn.filter(g => g.deck).length,
    wave: S.lv.waves.map(w => [w.state, w.where]), m4: S.units.filter(u => u.type === 'M4000').map(u => Math.round(dist(u, h))) }; });
T.ok(dk.cvgs.join() === 'HABAKKUK' && dk.landed === 2 && dk.turn === 2, 'Habakkuk is a Grey deck: two dry X-32s land on her to be turned round', dk);
T.ok(dk.wave[0][0] === 'arrived' && /Habakkuk/.test(dk.wave[0][1]) && dk.m4.length === 2 && dk.m4.every(d => d < 20), 'a wave of Mirage 4000s comes in on Habakkuk\'s deck', dk);
await run(page, 15);
const dk2 = await page.evaluate(() => ({ up: S.units.filter(u => u.type === 'X32' && u.alive).length }));
T.ok(dk2.up === 2, 'turned round (15 minutes), they go up from her deck again', dk2);

// the Anchar and her Ka-29; sonar; the K-278 against a Burke and a Virginia, and a Type 093 for comparison
await mk({ grey: [{ group: 'g-uly1', take: { ANCHAR: 1, KA29: 1 }, at: 'a', order: { at: 'a' } }, { group: 'g-habakkuk', take: { K278: 1 }, at: 'd', order: { at: 'd' } }],
  blue: [{ group: 'b-csg5', take: { DDG: 1, SSN: 1 }, at: 'e', order: { at: 'e' } }] });
await page.evaluate(() => { const k = S.units.find(u => u.type === 'K278'), d = S.units.find(u => u.type === 'DDG'), n = S.units.find(u => u.type === 'SSN');
  d.x = k.x + 10; d.y = k.y; n.x = k.x + 6; n.y = k.y + 3; d.ad.sm6 = d.ad.sm2 = d.ad.essm = 0; });
await run(page, 1);
const k1 = await page.evaluate(() => { const k = S.units.find(u => u.type === 'K278'), h = S.units.find(u => u.type === 'KA29'), a = S.units.find(u => u.type === 'ANCHAR');
  return { ka: h.ship === a.id, kaD: +dist(h, a).toFixed(1), kTorps: k.torps, up: +(k.upUntil || 0).toFixed(2), heard: { blue: seenBy('blue', k), grey: seenBy('grey', S.units.find(u => u.type === 'SSN')) } }; });
T.ok(k1.ka && k1.kaD < 7, 'the Ka-29 flies from her Anchar and keeps close round her', k1);
T.ok(k1.kTorps < 16 && k1.up > 1, 'the K-278 fires at the Burke and comes up to do it', k1);
T.ok(k1.heard.blue && k1.heard.grey, 'each side hears the other\'s submarine on sonar, 6 nm off', k1);
await run(page, 14);
const k2 = await page.evaluate(() => { const k = S.units.find(u => u.type === 'K278'), d = S.units.find(u => u.type === 'DDG');
  return { kAlive: k.alive, kDmg: k.dmg || 0, deepSafe: S.stat.deepSafe || 0, torpAtK: S.stat.torpFired || 0, ddg: d.alive ? +(d.dmg || 0).toFixed(1) : 'sunk' }; });
T.ok(k2.ddg === 'sunk' || k2.ddg > 0, 'the K-278\'s torpedoes hit the Burke', k2);
// the deep rule itself: deep, a torpedo that reaches her runs over; up, it can hit
const deep = await page.evaluate(() => { const k = S.units.find(u => u.type === 'K278'); k.alive = true; k.dmg = 0;
  k.upUntil = 0; const a = subDeep(k); k.upUntil = S.t + 2; const b = subDeep(k); k.upUntil = 0;
  const t93 = levelAdd('T093', k.x + 30, k.y, { side: 'red' });
  S.torps = [{ id: uid++, x: k.x - 0.3, y: k.y, hdg: 0, tgt: k.id, from: -1, side: 'blue', run: 0 }, { id: uid++, x: t93.x - 0.3, y: t93.y, hdg: 0, tgt: t93.id, from: -1, side: 'blue', run: 0 }];
  const s0 = S.stat.deepSafe || 0; let hit93 = 0;
  for (let i = 0; i < 3; i++) step(0.02);
  hit93 = (t93.dmg || 0) > 0 || !t93.alive;
  return { deepNow: a, upNow: b, ranOver: (S.stat.deepSafe || 0) - s0, kDmg: k.dmg || 0, t093deep: subDeep(t93), hit93orMissed: S.torps.length === 0 };
});
T.ok(deep.deepNow && !deep.upNow && deep.ranOver === 1 && deep.kDmg === 0 && !deep.t093deep && deep.hit93orMissed,
  'deep, a torpedo cannot reach the K-278 and runs over her; up to fire she is in reach; a Type 093 (400 m) never is out of it', deep);

await page.evaluate(() => { draw(); delete LEVELS.X; });
T.ok(!errors.length && !(await stepErrors(page)).length, 'no page or step errors', [errors.slice(0, 3), await stepErrors(page)]);
await browser.close();
T.done();
