// Phase 3, step 2: the flying carriers. A CL-1201 puts up her YF-23s and Su-47s one at a time off the trapeze; an A380 puts
// her X-47Bs up two at a time off her back. Her jets fight, come back to her when low or dry, dock, rearm aboard over a deck's
// turnaround, and go out again. Lose the carrier and her jets have nowhere to land: they fight on, then run dry and are lost.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t21 flying carriers and the trapeze');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 11, viewport: { width: 1366, height: 1024 } });

// a test level on the Luzon Strait: the CL-1201 and an A380, with four F-15EXs 90 nm off
const mk = () => page.evaluate(() => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  LEVELS.X = { id: 'X', name: 'Trapeze test', theatre: 'luzon', player: 'grey', sides: ['grey', 'blue'], points: { a: [300, 380], b: [390, 380] }, zones: {},
    home: { blue: 'east' },
    start: { grey: [{ group: 'g-cl1201-1', take: { CL1201: 1 }, at: 'a', order: { at: 'a' } },
                    { group: 'g-cl1201-1', take: { A380: 1 }, at: 'a', launch: 'start', order: { at: 'a' } }],
             blue: [{ group: 'b-kadena', take: { F15EX: 4 }, at: 'b', order: { at: 'a' } }] },
    win: [{ type: 'killCount', side: 'blue', n: 99, cls: 'fighter', by: 999 }], lose: [] };
  levelStart('X'); S.speed = 1;
  for (const u of S.units) if (u.side === 'blue') { u.bvr = 0; u.wvr = 0; u.gun = 0; }   // unarmed: targets that bring the carriers' jets up
});
await mk();
const t0 = await page.evaluate(() => {
  const cl = S.units.find(u => u.type === 'CL1201'), a3 = S.units.find(u => u.type === 'A380');
  return { cl: Object.assign({}, cl.aboard), a3: Object.assign({}, a3.aboard), out: S.units.filter(u => u.mother != null).length, x47rack: TYPE.X47B.rack, x47fighter: !!TYPE.X47B.fighter };
});
T.ok(t0.cl.YF23 === 11 && t0.cl.SU47 === 11 && t0.a3.F20 === 2 && t0.a3.X47B === 2 && t0.out === 0, 'each flying carrier starts with her load aboard (the pack\'s wings)', t0);
T.ok(t0.x47rack && t0.x47fighter, 'the X-47B rides on the rack and flies home like a fighter', t0);

// a minute: the A380 (launch:'start') puts up fighters one at a time and drones two at a time
await run(page, 1.05);
const t1 = await page.evaluate(() => {
  const P = S.units.filter(u => u.mother != null && u.alive), a3 = S.units.find(u => u.type === 'A380');
  return { types: P.map(u => u.type).sort(), mothers: [...new Set(P.map(u => byId(u.mother).type))], a3: Object.assign({}, a3.aboard), grp: P.length ? S.lv.grp[P[0].lvGrp] : null };
});
T.ok(t1.types.filter(t => t === 'X47B').length === 2 && t1.a3.X47B === 0, 'the A380\'s two X-47Bs go up together', t1);
T.ok(t1.types.filter(t => t === 'F20').length >= 1 && t1.types.filter(t => t === 'F20').length <= 2, 'her F-20s go off the trapeze one at a time', t1);

// the F-15EXs close to within 150 nm: the CL-1201 starts putting hers up
await run(page, 6);
const t2 = await page.evaluate(() => {
  const cl = S.units.find(u => u.type === 'CL1201');
  return { launched: cl.flyLaunch, aboard: Object.values(cl.aboard).reduce((a, b) => a + b, 0), out: S.units.filter(u => u.mother === cl.id).length };
});
T.ok(t2.launched != null && t2.out >= 10 && t2.out <= 15 && t2.aboard === 22 - t2.out, 'the CL-1201 launches once hostiles are near, one fighter every half minute', t2);

// the enemy gone, so nothing shoots the carriers down while their jets come and go
await page.evaluate(() => { for (const u of S.units) if (u.side === 'blue') u.alive = false; });

// an out-of-weapons jet flies home, docks, and goes back aboard after 15 minutes
const dock = await page.evaluate(() => {
  const cl = S.units.find(u => u.type === 'CL1201'), j = S.units.find(u => u.mother === cl.id && u.alive);
  j.bvr = 0; j.wvr = 0; j.asm = 0; j.agm = 0; j.x = cl.x + 15; j.y = cl.y; window.__j = j.id; window.__b = Object.assign({}, cl.aboard);
  return { type: j.type };
});
await run(page, 3);
const d1 = await page.evaluate(() => { const j = byId(window.__j), cl = S.units.find(u => u.type === 'CL1201');
  return { landed: j.landed, alive: j.alive, turn: S.lv.turn.filter(g => g.fly === cl.id).length }; });
T.ok(d1.landed && !d1.alive && d1.turn >= 1, 'a jet out of missiles flies back and docks with her carrier', Object.assign(d1, dock));
await run(page, 15);
const d2 = await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201');
  return { pending: S.lv.turn.filter(g => g.fly === cl.id && g.cs === byId(window.__j).cs).length, flyN: cl.flyN }; });
T.ok(d2.pending === 0 && d2.flyN > 22, 'after the turnaround she is back aboard and goes out again', d2);

// lose the carrier: her jets have nowhere to land and are lost when their fuel runs out
await mk();
await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201'); cl.flyLaunch = 0; });
await run(page, 4);
const s0 = await page.evaluate(() => {
  const cl = S.units.find(u => u.type === 'CL1201'), out = S.units.filter(u => u.mother === cl.id && u.alive);
  for (const u of S.units) if (u.side === 'blue') u.alive = false;           // nothing left to fight, so the strays are only flying
  kill(cl, 'shot'); for (const j of out) { j.fuel = 6; }
  return { out: out.length, ids: out.map(u => u.id) };
});
await run(page, 0.5);
const s1 = await page.evaluate(ids => ({ stranded: ids.filter(i => byId(i).alive && byId(i).stranded).length, alive: ids.filter(i => byId(i).alive).length }), s0.ids);
T.ok(s0.out >= 6 && s1.stranded === s1.alive && s1.alive > 0, 'with her carrier down, each of her jets is stranded', Object.assign({}, s0, s1));
await run(page, 8);
const s2 = await page.evaluate(ids => ({ alive: ids.filter(i => byId(i).alive).length, landed: ids.filter(i => byId(i).landed).length,
  how: [...new Set(S.lv.lost && Object.keys(S.lv.lost))] }), s0.ids);
T.ok(s2.alive === 0 && s2.landed === 0, 'they never land, and are lost when their fuel runs out', s2);
await page.evaluate(() => { delete LEVELS.X; });
T.ok(!errors.length && !(await stepErrors(page)).length, 'no page or step errors', errors.slice(0, 3));
await browser.close();
T.done();
