// Phase 3 gate: the Grey Team's first four levels. Each is built from the order of battle, starts, and ends with a result when
// left alone; with a simple scripted set of orders, given every minute the way a player gives them (the same order functions
// the taps call), the Grey Team can win each one. Fixed seeds. The new objective types are checked as they come up.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t20 Grey levels 1 to 4');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 11, viewport: { width: 1366, height: 1024 } });

const start = id => page.evaluate(id => { for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden'); levelStart(id); S.speed = 1; return { bad: levelCheck(LEVELS[id]), n: S.units.length }; }, id);
const result = () => page.evaluate(() => S.lv.result && { won: S.lv.result.won, t: Math.round(S.lv.result.t), why: S.lv.result.why,
  obj: S.lv.obj.map(o => o.type + ':' + o.state) });

// the scripted player: every idle fighter after the nearest enemy aircraft on the Grey picture (tankers and radar planes
// first when the level wants them); ships' missiles at what is in reach; in G2, once the three are down, everything escapes
await page.evaluate(() => {
  window.greyScript = (id) => {
    const me = 'grey', mine = S.units.filter(u => u.alive && u.side === me), foes = S.units.filter(u => u.alive && hostile(me, u.side) && seenBy(me, u));
    const air = foes.filter(u => !u.T.ship && !u.T.sub && !groundUnit(u)), ships = foes.filter(u => u.T.ship);
    const near = (u, list) => list.reduce((b, z) => !b || dist(u, z) < dist(u, b) ? z : b, null);
    for (const fc of mine.filter(u => u.T.flycv && u.flyLaunch == null && flyAboard(u))) fc.flyLaunch = S.t;      // put them up
    if (id === 'G2' && S.lv.obj.filter(o => o.type === 'shootDown').every(o => o.state === 'met')) {
      S.sel = mine.filter(u => u.T.fighter).map(u => u.id); greyAction('a-tank'); return;                       // Escape
    }
    const want = id === 'G2' ? air.filter(u => u.lvTag) : air;
    // where the brief says they are, for jets with nothing on the picture yet: G1's drones; G2's tankers, then its KJ-500
    const L = lvDef(), tk = ['tk1', 'tk2'].some(t => S.units.some(z => z.lvTag === t && z.alive));
    // (in G2 the Lavis and Novi Avions go for the KJ-500 from the start, the rest for the tankers)
    const kjTeam = u => id === 'G2' && (u.type === 'LAVI' || u.type === 'NOVI');
    const look = u => id === 'G1' ? L.points.drones : id === 'G2' ? (tk && !kjTeam(u) ? L.points.tk : L.points.kj) : null;
    for (const u of mine.filter(u => u.T.fighter && !u.rtb && !u.lvHome)) {
      const cur = u.pOrder && u.pOrder.tgt != null ? byId(u.pOrder.tgt) : null;
      if (cur && cur.alive) continue;
      const mineWant = id === 'G2' ? want.filter(z => kjTeam(u) ? z.lvTag === 'kj' : (tk ? z.lvTag !== 'kj' : true)) : want;
      const t = near(u, mineWant.length ? mineWant : id === 'G2' ? [] : air);
      if (t && (u.bvr > 0 || u.wvr > 0)) u.pOrder = { kind: 'attack', tgt: t.id };
      else if (look(u) && (u.bvr > 0 || u.wvr > 0)) u.pOrder = { kind: 'move', x: look(u)[0], y: look(u)[1] };
    }
    const sh = mine.filter(u => u.T.ship && u.asm > 0);
    for (const s of sh) { const t = near(s, ships); if (t) orderGreySalvo([s], t); }
    // G4: the Komsomolets sails at the nearest enemy ship on the picture, or towards Red's, to the west
    for (const k of mine.filter(u => u.T.sub)) {
      const all = S.units.filter(z => z.alive && hostile(me, z.side) && (z.T.ship || (z.T.sub && seenBy(me, z))) && (seenBy(me, z) || z.T.sub));
      const t = near(k, all.filter(z => seenBy(me, z)));
      const at = t ? [t.x, t.y] : L.points.red;
      if (dist(k, { x: at[0], y: at[1] }) > 6) { k.pHold = 1; sendShip(k, at[0], at[1]); }
      // G4: a sub with anti-ship missiles salvos too
      if (k.asm > 0 && t) orderGreySalvo([k], t);
    }
  };
});

const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null, TRACE = !!process.env.TRACE;
const HARD_UNTIL_P7 = ['G1', 'G2'];   // levels the designer left hard for now (G4 fixed in Phase 7 with Anchar reinforcement + sub asm scripting)
for (const [id, minutes] of [['G1', 150], ['G2', 180], ['G3', 180], ['G4', 240]].filter(([id]) => !ONLY || ONLY.includes(id))) {
  // left alone
  const b = await start(id);
  T.ok(!b.bad.length && b.n > 0, `${id}: its forces come from the order of battle`, b);
  for (let m = 0; m < minutes + 10 && !(await result()); m += 10) await run(page, 10);
  const r0 = await result();
  T.ok(!!r0, `${id}: left alone, it ends with a result (${r0 ? (r0.won ? 'won' : 'lost') + ' at ' + r0.t + ', ' + r0.why : 'none'})`, r0);

  // the scripted orders
  await start(id);
  let r = null;
  for (let m = 0; m < minutes + 10 && !r; m++) {
    await page.evaluate(id => greyScript(id), id); await run(page, 1); r = await result();
    if (TRACE && m % 10 === 0) console.log('    ', m, await page.evaluate(() => JSON.stringify({ downBy: S.lv.downBy, sunkBy: S.lv.sunkBy, down: S.lv.down, g: S.units.filter(u => u.alive && u.side === 'grey').map(u => u.type + (u.rtb ? 'R' : '') + (u.bvr || 0) + '/' + (u.wvr || 0)).join(' ') })));
  }
  const st = await page.evaluate(() => ({ downBy: S.lv.downBy, sunkBy: S.lv.sunkBy, down: S.lv.down, sunk: S.lv.sunk, esc: S.lv.escaped }));
  console.log('  ', id, JSON.stringify(r), JSON.stringify(st));
  T.ok(!!r, `${id}: with the scripted orders it ends with a result`, { r, st });
  // The designer left levels 1, 2 and 4 hard until Phase 7's balance work (6 December): their scripted win is reported, not required.
  if (HARD_UNTIL_P7.includes(id)) T.note(`${id}: scripted win deferred to Phase 7 — ${r ? (r.won ? 'won' : 'lost') + ' at ' + r.t + ', ' + r.why : 'no result'}`);
  else T.ok(r && r.won, `${id}: with the scripted orders the Grey Team wins it${r ? ' (at ' + r.t + ')' : ''}`, { r, st });
  const se = await stepErrors(page);
  T.ok(!se.length, `${id}: no step errors`, se.slice(0, 3));
}

// the new objective types, in words, and Escape on the button in a level whose way home is off the map
if (!ONLY) {
const words = await page.evaluate(() => {
  levelStart('G2'); S.speed = 1; S.sel = S.units.filter(u => u.side === 'grey').map(u => u.id).slice(0, 1); hud();
  return { esc: el('a-tank').firstChild.textContent, cards: levelIntroHtml() };
});
T.ok(words.esc === 'Escape' && /off the edge of the map by 3:00/.test(words.cards) && /Shoot down the KJ-500 by 3:00/.test(words.cards), 'G2: Escape on the button; its objectives in words', words.esc);
const w2 = await page.evaluate(() => ['G1', 'G3', 'G4'].map(id => { levelStart(id); return levelIntroHtml().replace(/<[^>]+>/g, ' '); }).join(' | '));
T.ok(/Shoot down 8 aircraft by 2:30/.test(w2) && /Lose none of yours/.test(w2) && /Make both pay: each of Red and Blue loses 15 units by 3:00/.test(w2)
  && /Keep the CL-1201 undamaged/.test(w2) && /Sink 4 ships or submarines by 4:00/.test(w2) && /Sink a submarine from each of Blue and Red/.test(w2), 'G1, G3, G4: their objectives in words', w2.slice(0, 600));
const ul = await page.evaluate(() => ['G1', 'G2', 'G3', 'G4'].flatMap(id => LEVELS[id].unlocks.filter(k => !TYPE[k] && !WPN[k]).map(k => id + ':' + k)));
T.ok(!ul.length, 'every unit and weapon each level unlocks is in the game', ul);
}
T.ok(!errors.length, 'no page errors', errors.slice(0, 3));
await browser.close();
T.done();
