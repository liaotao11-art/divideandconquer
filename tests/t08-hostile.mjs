// The side helpers: hostile(a, b), foesOf, sideOf, doctrineOf and the state newGame sets up. Pure checks, no battle needed.
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t08 side helpers');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 1 });
const r = await page.evaluate(() => {
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' }));
  const o = {};
  o.state = { sides: S.sides, truces: S.truces };
  o.same = [hostile('blue', 'blue'), hostile('red', 'red'), hostile('grey', 'grey')];
  o.pairs = [hostile('blue', 'red'), hostile('red', 'blue'), hostile('blue', 'grey'), hostile('grey', 'red'), hostile('red', 'grey'), hostile('grey', 'blue')];
  const u = { side: 'blue' }, v = { side: 'red' }, g = { side: 'grey' };
  o.units = [hostile(u, v), hostile(g, u), hostile(u, { side: 'blue' }), hostile(u, 'red'), hostile('grey', v)];
  o.bad = [hostile(), hostile('blue'), hostile(null, 'red'), hostile(undefined, undefined)];
  // a truce between Grey and Red from 30 to 90 minutes
  S.truces = [{ a: 'grey', b: 'red', from: 30, until: 90 }];
  const at = t => { S.t = t; return [hostile('grey', 'red'), hostile('red', 'grey'), hostile('grey', 'blue'), hostile('red', 'blue')]; };
  o.truce = { before: at(29.99), start: at(30), mid: at(60), last: at(89.99), after: at(90) };
  // two truces at once, and the foes list
  S.truces = [{ a: 'grey', b: 'red', from: 0, until: 100 }, { a: 'blue', b: 'red', from: 50, until: 100 }];
  S.sides = ['blue', 'red', 'grey']; S.t = 10;
  o.foes10 = [foesOf('grey'), foesOf('red'), foesOf('blue')];
  S.t = 60; o.foes60 = [foesOf('grey'), foesOf('red'), foesOf('blue')];
  S.t = 100; o.foes100 = [foesOf('grey'), foesOf('red'), foesOf('blue')];
  S.sides = ['blue', 'red']; S.truces = []; S.t = 0;
  o.foesTwo = [foesOf('blue'), foesOf('red')];
  o.doctrine = [doctrineOf({ side: 'blue' }), doctrineOf({ side: 'red' }), doctrineOf({ side: 'grey' }), doctrineOf({ side: 'grey', doctrine: 'blue' })];
  o.sideOf = [sideOf('red'), sideOf({ side: 'grey' }), sideOf(null), sideOf(undefined)];
  o.color = TEAM_COLOR.grey;
  // an old game (or save) with no sides field still works
  const keep = S.sides; delete S.sides; delete S.truces; o.legacy = [sidesOn(), hostile('blue', 'red'), foesOf('blue')]; S.sides = keep; S.truces = [];
  // the real units are all blue or red, so two-sided play is unchanged
  o.unitSides = [...new Set(S.units.map(x => x.side))].sort();
  return o;
});
const j = JSON.stringify;
T.ok(j(r.state) === j({ sides: ['blue', 'red'], truces: [] }), 'a new game has sides blue and red and no truces', r.state);
T.ok(r.same.every(x => x === false), 'a side is never hostile to itself', r.same);
T.ok(r.pairs.every(x => x === true), 'every pair of different sides is hostile by default (both ways, all three sides)', r.pairs);
T.ok(j(r.units) === j([true, true, false, true, true]), 'units, sides and a mix of the two all work', r.units);
T.ok(r.bad.every(x => x === false), 'a missing side is never hostile', r.bad);
T.ok(j(r.truce.before) === j([true, true, true, true]), 'before a truce starts, all hostile', r.truce.before);
T.ok(j(r.truce.start) === j([false, false, true, true]) && j(r.truce.mid) === j([false, false, true, true]) && j(r.truce.last) === j([false, false, true, true]), 'during the truce only that pair holds fire (both ways); the others still fight', r.truce);
T.ok(j(r.truce.after) === j([true, true, true, true]), 'the truce is over at its end time', r.truce.after);
T.ok(j(r.foes10) === j([['blue'], ['blue'], ['red', 'grey']]), 'foes at 10 min (Grey-Red truce): Grey fights Blue, Red fights Blue, Blue fights both', r.foes10);
T.ok(j(r.foes60) === j([['blue'], [], ['grey']]), 'foes at 60 min (both truces): Red has no enemy, Grey and Blue fight only each other', r.foes60);
T.ok(j(r.foes100) === j([['blue', 'red'], ['blue', 'grey'], ['red', 'grey']]), 'foes at 100 min: all truces over', r.foes100);
T.ok(j(r.foesTwo) === j([['red'], ['blue']]), 'a two-sided battle: each side has the other as its foe', r.foesTwo);
T.ok(j(r.doctrine) === j(['blue', 'red', 'red', 'blue']), 'doctrine: own side, Grey borrows Red\'s, or a set doctrine wins', r.doctrine);
T.ok(r.sideOf[0] === 'red' && r.sideOf[1] === 'grey' && r.sideOf[2] == null && r.sideOf[3] == null, 'sideOf reads a side or a unit, and nothing', r.sideOf);
T.ok(r.color === '#B79BEA', 'Grey is violet');
T.ok(j(r.legacy) === j([['blue', 'red'], true, ['red']]), 'a game with no sides field (an old save) behaves as two-sided', r.legacy);
T.ok(j(r.unitSides) === j(['blue', 'red']), 'the real orders of battle are still only blue and red', r.unitSides);
T.ok(!errors.length, 'no page errors', errors.slice(0, 3));
await browser.close(); T.done();
