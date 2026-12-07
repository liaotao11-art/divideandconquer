// Phase 3, step 5: the Grey AI picks on the weaker side ("vulture targeting"), avoids the stronger, and sees the side that has
// already lost more as weaker; a hunter holds back where a raider attacks; Red and Blue, given a style, choose between their two
// enemies the same way. Then three-way levels soak for SOAK_MIN minutes (120 by default) as Blue, as Red and as the Grey Team.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t24 vulture targeting and three-way levels');
const SOAK = +(process.env.SOAK_MIN || 120);
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 13, viewport: { width: 1366, height: 1024 } });

// Grey's 6 Mirage 4000s in the middle, a Yak-44E over them; Red's J-16s 70 nm west, Blue's F-15EXs 70 nm east
const mk = (red, blue, extra) => page.evaluate(({ red, blue, extra }) => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  LEVELS.X = Object.assign({ id: 'X', name: 'Vulture test', theatre: 'philsea', player: 'red', sides: ['grey', 'blue', 'red'],
    points: { g: [5320, 1800], w: [5250, 1800], e: [5390, 1800] }, zones: {}, home: { blue: 'east', red: 'west' },
    start: { grey: [{ group: 'g-habakkuk', take: { M4000: 6 }, at: 'g', order: { at: 'g' } }, { group: 'g-uly1', take: { YAK44: 1 }, at: 'g', order: { at: 'g' } }],
             red: [{ group: 'r-plaaf', take: { FLK: red }, at: 'w', order: { at: 'w' } }], blue: [{ group: 'b-kadena', take: { F15EX: blue }, at: 'e', order: { at: 'e' } }] },
    win: [{ type: 'killCount', side: 'blue', n: 99, cls: 'fighter', by: 999 }], lose: [] }, extra || {});
  levelStart('X'); S.speed = 1; S.cfg.side = 'none';                // nobody's: every side flown by the computer
}, { red, blue, extra });
const pick = () => page.evaluate(() => { const g = S.units.filter(u => u.side === 'grey' && u.type === 'M4000' && u.vultOn);
  const on = { red: 0, blue: 0 }; for (const u of g) { const t = byId(u.vultOn); if (t) on[t.side]++; } return on; });

await mk(12, 3); await run(page, 0.1);
const a = await pick();
await mk(3, 12); await run(page, 0.1);
const b = await pick();
T.ok(a.blue === 6 && a.red === 0 && b.red === 6 && b.blue === 0, "Grey goes for the weaker side: Blue's 3 F-15EXs over Red's 12 J-16s, and Red's 3 when Blue has 12", { a, b });

// equal strength, but Blue has already lost twice what it has left: Grey picks on Blue
await mk(6, 6); await page.evaluate(() => { S.lv.lost = { blue: 12 }; S.lv.vultNext = 0; }); await run(page, 0.1);
const c = await pick();
await mk(6, 6); await page.evaluate(() => { S.lv.lost = { red: 12 }; S.lv.vultNext = 0; }); await run(page, 0.1);
const d = await pick();
T.ok(c.blue === 6 && d.red === 6, 'at equal strength Grey picks on the side that has lost more', { c, d });

// both enemies stronger round their jets than Grey's six: a hunter holds back, a raider takes on up to one and a half times
await mk(8, 8, { ai: { grey: 'hunter' } }); await run(page, 0.1);
const h = await pick();
await mk(8, 8, { ai: { grey: 'raider' } }); await run(page, 0.1);
const r = await pick();
T.ok(h.red + h.blue === 0 && r.red + r.blue === 6, 'against 8 a side, a Grey hunter holds back and a raider attacks', { hunter: h, raider: r });

// Red, given a style, chooses between Blue and the Grey Team the same way
await mk(6, 2, { ai: { red: 'raider' } });
await page.evaluate(() => { S.units.find(u => u.type === 'YAK44').alive = false; S.lv.vultNext = 0; });   // (a radar plane would be worth more than either)
await run(page, 0.1);
const rp = await page.evaluate(() => { const on = { grey: 0, blue: 0 }; for (const u of S.units.filter(z => z.side === 'red' && z.vultOn)) on[byId(u.vultOn).side]++; return on; });
T.ok(rp.blue === 6 && rp.grey === 0, "Red's J-16s go for Blue's two F-15EXs rather than the Grey Team's six Mirages", rp);
const st = await page.evaluate(() => S.stat.vult);
T.ok(st && st.blue >= 6, 'each choice is counted by the side it falls on (S.stat.vult)', st);

// three-way levels with waves, as each side: SOAK minutes without errors
for (const me of ['blue', 'red', 'grey']) {
  await page.evaluate(me => {
    LEVELS.X = { id: 'X', name: 'Three-way soak', theatre: 'luzon', player: me, sides: ['blue', 'red', 'grey'],
      points: { g: [320, 400], w: [180, 360], e: [470, 360] }, zones: {}, home: { blue: 'east', red: 'west' },
      start: { grey: [{ group: 'g-cl1201-1', take: { CL1201: 1, A380: 1 }, at: 'g', order: { at: 'g' } }, { group: 'g-uly1', take: { ULY: 1, AS01: 1, ANCHAR: 1, YAK44: 1, MIG144: 6 }, at: 'g', order: { at: 'g' } }],
               red: [{ group: 'r-plaaf', take: { FLK: 8, J20: 4 }, at: 'w', order: { at: 'g' } }], blue: [{ group: 'b-kadena', take: { F15EX: 6, F22: 4 }, at: 'e', order: { at: 'g' } }] },
      waves: { red: [{ at: 20, every: 30, count: 3, to: 'west', units: { FLK: 6 }, order: { at: 'g' } }],
               blue: [{ at: 25, every: 30, count: 3, to: 'east', units: { F15EX: 4 }, order: { at: 'g' } }],
               grey: [{ at: 30, every: 30, count: 3, to: 'deck', units: { MIG144: 4 }, order: { at: 'g' } }] },
      ai: { red: 'raider', blue: 'hunter' },
      win: [{ type: 'killCount', side: me === 'blue' ? 'red' : 'blue', n: 999, cls: 'fighter', by: 999 }], lose: [] };
    levelStart('X'); S.speed = 1; window.__stepErrs = [];
  }, me);

  await run(page, SOAK);
  const s = await page.evaluate(() => {
    const bad = S.units.filter(u => u.alive && (!Number.isFinite(u.x) || !Number.isFinite(u.y))).map(u => u.type);
    let drawErr = null; try { draw(); hud(); } catch (e) { drawErr = String(e); }
    const lost = Object.assign({}, S.lv.lost), alive = {}; for (const u of S.units) if (u.alive) alive[u.side] = (alive[u.side] || 0) + 1;
    // (a level whose player has nothing left ends there, lost: that is a full run too)
    const gone = !!(S.lv.result && !S.lv.result.won && !alive[S.lv.player || LEVELS.X.player]);
    return { t: Math.round(S.t), bad, drawErr, lost, alive, vult: S.stat.vult, gone };
  });
  const se = await stepErrors(page);
  console.log('  soak', me, JSON.stringify({ lost: s.lost, alive: s.alive, vult: s.vult }));
  T.ok((s.t >= SOAK - 1 || s.gone) && !s.bad.length && !s.drawErr && !se.length, `three-way level as ${me}: ${SOAK} minutes (or until the player has nothing left: ${s.t}), no errors`, Object.assign(s, { se: se.slice(0, 3) }));
}
await page.evaluate(() => { delete LEVELS.X; });
T.ok(!errors.length, 'no page errors', errors.slice(0, 3));
await browser.close();
T.done();
