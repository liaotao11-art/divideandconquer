// Phase 3, step 3: lasers and railguns. The flying carriers' lasers burn down missiles and drones within 4 nm; railguns on the
// CL-1201, Habakkuk and the arsenal ships fire rounds that take time to arrive, hit ships at range and count their magazines down.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t22 lasers and railguns');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 5, viewport: { width: 1366, height: 1024 } });

const kit = await page.evaluate(() => ['CL1201', 'AN225', 'A380', 'HABAKKUK', 'AS01'].map(t => [t, TYPE[t].hel || 0, TYPE[t].rail ? TYPE[t].rail.n + '@' + TYPE[t].rail.rng : '']));
T.ok(JSON.stringify(kit) === JSON.stringify([['CL1201', 6, '2@60'], ['AN225', 4, ''], ['A380', 2, ''], ['HABAKKUK', 0, '4@100'], ['AS01', 0, '2@100']]),
  'lasers and railguns as the pack fits them: CL-1201 6 lasers and 2 railguns, An-225 4, A380 2, Habakkuk 4 heavy railguns, arsenal ship 2', kit);

// a test level on the Luzon Strait
const mk = (start) => page.evaluate(start => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  LEVELS.X = { id: 'X', name: 'Laser and railgun test', theatre: 'luzon', player: 'grey', sides: ['grey', 'blue'],
    points: { a: [300, 380], b: [312, 380], c: [345, 380], d: [360, 380] }, zones: {}, home: { blue: 'east' }, start,
    win: [{ type: 'killCount', side: 'blue', n: 99, cls: 'fighter', by: 999 }], lose: [] };
  levelStart('X'); S.speed = 1;
}, start);

// lasers against missiles: four F-15EXs 12 nm off each put two AMRAAMs into the CL-1201
await mk({ grey: [{ group: 'g-cl1201-1', take: { CL1201: 1 }, at: 'a', order: { at: 'a' } }], blue: [{ group: 'b-kadena', take: { F15EX: 4 }, at: 'b', order: { at: 'b' } }] });
const shot = await page.evaluate(() => {
  const cl = S.units.find(u => u.type === 'CL1201'); cl.aboard = {};            // her jets kept aboard: only her lasers defend her
  let n = 0; for (const f of S.units.filter(u => u.type === 'F15EX')) for (let i = 0; i < 2; i++) { fire(f, cl, 'AMRAAM', 1); n++; }
  return { n, flying: S.missiles.filter(m => m.tgt === cl.id).length };
});
await run(page, 0.6);
const las = await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201');
  return { killed: S.stat.helMsl || 0, left: S.missiles.filter(m => !m.dead && m.tgt === cl.id).length, beams: (S.beams || []).length, alive: cl.alive, free: cl.helFree.length }; });
T.ok(shot.flying === 8 && las.killed >= 8 && las.alive && las.free === 6, `the CL-1201's six lasers burn down at least the 8 AMRAAMs fired at her inside 4 nm, and she flies on (${las.killed} missiles in all)`, Object.assign({}, shot, las));

// a flying carrier takes many hits: the CL-1201 survives 19 missile hits and the 20th brings her down
await mk({ grey: [{ group: 'g-cl1201-1', take: { CL1201: 1 }, at: 'a', order: { at: 'a' } }], blue: [] });
const hp = await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201'), out = [];
  for (let i = 0; i < 20; i++) { cl.hits = i; cl.alive = true; out.push(cl.T.hp); }
  cl.hits = 18; S.missiles.push({ id: uid++, x: cl.x + 1, y: cl.y, hdg: Math.PI, spd: 40, tgt: cl.id, side: 'blue', w: 'AMRAAM', flown: 0, max: 99, q: 9, from: -1 });
  const keep = S.cfg.bpk; S.cfg.bpk = 99; step(0.02); const after19 = { alive: cl.alive, hits: cl.hits };
  S.missiles.push({ id: uid++, x: cl.x + 1, y: cl.y, hdg: Math.PI, spd: 40, tgt: cl.id, side: 'blue', w: 'AMRAAM', flown: 0, max: 99, q: 9, from: -1 });
  cl.T.hel0 = cl.T.hel; cl.T.hel = 0; step(0.02); cl.T.hel = cl.T.hel0; S.cfg.bpk = keep;
  return { hp: TYPE.CL1201.hp, an: TYPE.AN225.hp, a3: TYPE.A380.hp, after19, after20: cl.alive }; });
T.ok(hp.hp === 20 && hp.an === 10 && hp.a3 === 7 && hp.after19.alive && hp.after19.hits === 19 && !hp.after20,
  'flying carriers take the pack\'s hits to bring down (CL-1201 20, An-225 10, A380 7)', hp);

// lasers against drones: two FQ-42As 3 nm from an A380
await mk({ grey: [{ group: 'g-cl1201-1', take: { A380: 1 }, at: 'a', order: { at: 'a' } }], blue: [] });
const dr = await page.evaluate(() => { const a = S.units.find(u => u.type === 'A380'); a.aboard = {};
  const ds = [0, 1].map(i => { const d = levelAdd('FQ42', a.x + 3, a.y + i, { side: 'blue' }); d.hdg = Math.PI; return d.id; }); return ds; });
await run(page, 0.5);
const dk = await page.evaluate(ids => ({ dead: ids.filter(i => !byId(i).alive).length, stat: S.stat.helDrone || 0 }), dr);
T.ok(dk.dead === 2 && dk.stat === 2, "the A380's two lasers kill two drones at 3 nm", dk);

// railguns against a ship: an arsenal ship 50 nm from a Burke, which a Yak-44E tracks for her
await mk({ grey: [{ group: 'g-uly1', take: { AS01: 1 }, at: 'a', order: { at: 'a' } }, { group: 'g-uly1', take: { YAK44: 1 }, at: 'c', order: { at: 'c' } }], blue: [{ group: 'b-csg5', take: { DDG: 1 }, at: 'd', order: { at: 'd' } }] });
const r0 = await page.evaluate(() => { const as = S.units.find(u => u.type === 'AS01'), dd = S.units.find(u => u.type === 'DDG');
  as.asm = 0;                                                    // her missiles held back: only the railguns
  dd.x = as.x + 50; dd.y = as.y; return { d: dist(as, dd) }; });
await run(page, 0.3);
const r1 = await page.evaluate(() => { const as = S.units.find(u => u.type === 'AS01');
  return { seen: seenBy('grey', S.units.find(u => u.type === 'DDG')), fired: S.stat.railFired || 0, flying: (S.rounds || []).length, mag: as.railMag, hit: S.stat.railHit || 0, eta: (S.rounds || [])[0] && +((S.rounds[0].eta - S.rounds[0].t0)).toFixed(2) }; });
T.ok(r1.seen && r1.fired >= 4 && r1.fired <= 8 && r1.mag.every(m => m < 400 && m >= 396), 'both heavy railguns open fire at the Burke 50 nm off, about ten rounds a minute each, magazines counting down', Object.assign({}, r0, r1));
T.ok(r1.hit === 0 && Math.abs(r1.eta - 50 / 77) < 0.02, 'a round takes its time to get there (Mach 7: 0.65 min at 50 nm)', r1);
await run(page, 4);
const r2 = await page.evaluate(() => { const dd = S.units.find(u => u.type === 'DDG');
  return { hit: S.stat.railHit || 0, stopped: S.stat.railStopped || 0, dmg: +(dd.dmg || 0).toFixed(2), alive: dd.alive }; });
T.ok(r2.hit >= 4 && (r2.dmg > 0 || !r2.alive), 'the rounds hit the Burke and wear her down', r2);

// the CL-1201's airborne railguns reach 60 nm, not 100
await mk({ grey: [{ group: 'g-cl1201-1', take: { CL1201: 1 }, at: 'a', order: { at: 'a' } }], blue: [{ group: 'b-csg5', take: { DDG: 1 }, at: 'd', order: { at: 'd' } }] });
const c0 = await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201'), dd = S.units.find(u => u.type === 'DDG'); cl.aboard = {};
  dd.x = cl.x + 75; dd.y = cl.y; dd.cruise0 = 0; return 1; });
await run(page, 0.3);
const c1 = await page.evaluate(() => ({ fired: S.stat.railFired || 0 }));
await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201'), dd = S.units.find(u => u.type === 'DDG'); dd.x = cl.x + 50; dd.y = cl.y; });
await run(page, 0.3);
const c2 = await page.evaluate(() => ({ fired: S.stat.railFired || 0 }));
T.ok(c1.fired === 0 && c2.fired > 0, "the CL-1201's railguns hold fire at 75 nm and open at 50", { at75: c1.fired, at50: c2.fired });

await page.evaluate(() => { draw(); delete LEVELS.X; });
T.ok(!errors.length && !(await stepErrors(page)).length, 'no page or step errors', errors.slice(0, 3));
await browser.close();
T.done();
