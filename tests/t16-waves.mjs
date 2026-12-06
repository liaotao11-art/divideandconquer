// Phase 2: the wave scheduler, on a test level in the Luzon Strait. Waves come on time and show on their side's clock 15
// minutes ahead; a wave for a base that has been lost goes to another of its side's, and with none left it is lost; a side at
// the on-map cap holds its waves in order until there is room; a choice of two packages brings the pick, or the first;
// and difficulty scales only the computer's waves.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t16 waves');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 16 });
const setup = (extra) => page.evaluate(extra => {
  LEVELS.TW = Object.assign({ id: 'TW', name: 'Wave test', player: 'blue', act: 1, theatre: 'luzon', sides: ['blue', 'red'], brief: 'Test.',
    points: { cv: [300, 340] }, zones: { z: { x0: 190, y0: 312, x1: 310, y1: 378, name: 'the test zone' } },
    fields: { blue: [{ name: 'Basco', x: 268, y: 398 }] },
    start: { blue: [{ group: 'b-csg5', take: { CVN: 1, CG: 1 }, at: 'cv', form: 'csg' }] },
    waves: {}, home: { blue: 'deck', red: 'west' },
    win: [{ type: 'killCount', side: 'blue', n: 999, by: 999 }], lose: [] }, extra);
  LV_CAP.air = 150; LV_CAP.ship = 30; S && S.cfg && (cfg.diff = undefined);
  levelStart('TW'); S.speed = 1;
  window.TOLD = []; if (!window.SAYW) { window.SAYW = 1; const s0 = say; say = function (t) { TOLD.push(t); return s0.apply(this, arguments); }; }
}, extra);
const state = () => page.evaluate(() => S.lv.waves.map(w => w.k + ':' + w.state));
const count = (side, type) => page.evaluate(([side, type]) => S.units.filter(u => u.alive && u.side === side && (!type || u.type === type)).length, [side, type]);

// on time, warned 15 minutes ahead
await setup({ waves: { blue: [{ at: 30, every: 20, count: 3, units: { F18: 2 }, from: 'east' }], red: [{ at: 40, units: { J10: 4 }, from: 'west' }] } });
await run(page, 14.5);
let s = await state();
T.ok(s.join() === 'blue0-0:due,red0-0:due,blue0-1:due,blue0-2:due', 'nothing is on the clock more than 15 minutes ahead', s);
await run(page, 1);
s = await state();
T.ok(s[0] === 'blue0-0:warned', 'a wave is on the clock 15 minutes before it is due', s);
await run(page, 14);
T.ok((await count('blue', 'F18')) === 0, 'it has not come before it is due');
await run(page, 1);
T.ok((await count('blue', 'F18')) === 2 && (await page.evaluate(() => TOLD.some(t => /Reinforcements have arrived: 2 × .* from the east/.test(t)))), 'it comes at 0:30, announced to the player');
await run(page, 30);
s = await page.evaluate(() => S.lv.waves.map(w => w.k + ':' + w.state + (w.at != null ? '@' + Math.round(w.at) : '')));
T.ok(s.join() === 'blue0-0:arrived@30,red0-0:arrived@40,blue0-1:arrived@50,blue0-2:warned', 'the next comes 20 minutes later, and the other side\'s on its own clock', s);
const told = await page.evaluate(() => TOLD.filter(t => /J-10/.test(t)).length);
T.ok(told === 0, 'the player is not told of the other side\'s waves (strict fog)');

// a wave for a lost base goes to another; with none left it is lost
await setup({ waves: { blue: [{ at: 20, units: { F18: 2 }, to: 'deck' }, { at: 40, units: { F18: 2 }, to: 'deck' }] } });
await page.evaluate(() => kill(S.units.find(u => u.type === 'CVN'), 'sunk'));
await run(page, 21);
const div = await page.evaluate(() => ({ w: S.lv.waves[0], at: S.units.filter(u => u.alive && u.type === 'F18').map(u => [Math.round(u.x), Math.round(u.y)]), told: TOLD.filter(t => /Diverted/.test(t)) }));
T.ok(div.w.state === 'arrived' && /Basco/.test(div.w.where) && div.told.length === 1, 'with the carrier sunk, the wave diverts to Basco', div);
await page.evaluate(() => { LEVELS.TW.fields.blue[0].lost = 1; });
await run(page, 20);
const lost = await page.evaluate(() => ({ w: S.lv.waves[1].state, told: TOLD.filter(t => /nowhere left to land/.test(t)).length }));
T.ok(lost.w === 'lost' && lost.told === 1, 'with no base left, the next wave is lost, and the player is told', lost);
await page.evaluate(() => { delete LEVELS.TW.fields.blue[0].lost; });

// the cap: a wave waits, in order, until losses make room
await setup({ waves: { blue: [{ at: 10, units: { F18: 4 }, from: 'east' }, { at: 12, units: { F18: 1 }, from: 'east' }] } });
await page.evaluate(() => { LV_CAP.air = 3; });
await run(page, 13);
s = await state();
T.ok(s.join() === 'blue0-0:queued,blue1-0:warned' && (await count('blue', 'F18')) === 0, 'at a cap of 3 aircraft, a wave of 4 is queued and the one behind it waits too', s);
await page.evaluate(() => { LV_CAP.air = 5; });
await run(page, 1);
s = await state();
T.ok(s.join() === 'blue0-0:arrived,blue1-0:arrived' && (await count('blue', 'F18')) === 5, 'with room made, both come, in order', s);
await page.evaluate(() => { LV_CAP.air = 150; });

// a choice of two packages: the pick, or the first
await setup({ waves: { blue: [{ at: 20, every: 20, count: 2, choose: [{ F22: 2 }, { F35: 2 }], from: 'east' }] } });
await run(page, 6);
const offered = await page.evaluate(() => S.lv.waves[0].state === 'warned' && S.lv.waves[0].choose.length === 2);
T.ok(offered, 'the choice is offered from the warning');
await page.evaluate(() => wavePick(S.lv.waves[0].k, 1));
await run(page, 35);
T.ok((await count('blue', 'F35')) === 2 && (await count('blue', 'F22')) === 2, 'the pick (2 F-35A) comes; the next, unpicked, brings the first (2 F-22A)');

// difficulty scales the computer's waves only
const diff = await page.evaluate(() => {
  const L = { player: 'blue', waves: { red: [{ at: 20, every: 20, count: 5, units: { J10: 4, FLK: 1 } }], blue: [{ at: 20, every: 30, count: 6, units: { F18: 2 } }] } };
  const out = {};
  for (const d of ['easy', 'normal', 'hard']) {
    S.cfg.diff = d; const P = wavePlan(L), red = P.filter(w => w.side === 'red'), blue = P.filter(w => w.side === 'blue');
    out[d] = { red: red.length, j10: red[0].units.J10, flk: red[0].units.FLK, last: red[red.length - 1].due, blue: blue.length + ':' + blue[0].units.F18 + ':' + blue[1].due };
  }
  S.cfg.diff = undefined; return out;
});
T.ok(diff.easy.j10 === 3 && diff.easy.flk === 1 && diff.easy.red === 5, 'Easy: the computer\'s waves 25% smaller (4 J-10C → 3; never below 1)', diff.easy);
T.ok(diff.normal.j10 === 4 && diff.normal.red === 5 && diff.normal.last === 100, 'Normal: as the level gives them', diff.normal);
T.ok(diff.hard.j10 === 5 && diff.hard.red === 6 && Math.abs(diff.hard.last - 103.33) < 0.01, 'Hard: 25% bigger and 20% more often, over the same span', diff.hard);
T.ok(diff.easy.blue === '6:2:50' && diff.hard.blue === '6:2:50', 'the player\'s own waves are the same at every difficulty', diff);
T.ok(!errors.length && !(await stepErrors(page)).length, 'no page or step errors', errors.slice(0, 3));
await browser.close(); T.done();
