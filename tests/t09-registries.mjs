// A third side in a real battle: Grey units added to a normal game appear in every per-side list, take nobody else's carriers,
// can be sunk without a crash, and fight Blue and Red (and only get along with whoever a truce says).
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t09 per-side registries and three-way contact');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 5 });
const r = await page.evaluate(() => {
  const o = {}; CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' }));
  o.sidesBefore = S.sides.slice();
  const gj = addUnit('J10', 300, 120, { side: 'grey', cs: 'GJ-1' }), gs = addUnit('T52', 320, 140, { side: 'grey', cs: 'GS-1' });
  o.sidesAfter = S.sides.slice();
  buildCaches();
  o.air = Object.fromEntries(Object.keys(S.airOf).map(k => [k, S.airOf[k].length]));
  o.hasGreyJet = S.airOf.grey.includes(gj); o.hasGreyShip = S.shipsOf.grey.includes(gs); o.listed = S.shipList.includes(gs);
  o.keys = { air: Object.keys(S.airOf), ship: Object.keys(S.shipsOf), strike: Object.keys(S.strikeOf) };
  o.cvGrey = carriersOf('grey').length; o.cvBlue = carriersOf('blue').length;
  // what Blue's ships and Red's ships scan as enemy air: both Red's and Grey's
  const blueFoe = foeList(S.airOf, 'blue', S.units), redFoe = foeList(S.airOf, 'red', S.units), greyFoe = foeList(S.airOf, 'grey', S.units);
  o.foeAir = { blue: blueFoe.includes(gj) && blueFoe.some(u => u.side === 'red'), red: redFoe.includes(gj) && redFoe.some(u => u.side === 'blue'), grey: greyFoe.some(u => u.side === 'red') && greyFoe.some(u => u.side === 'blue') && !greyFoe.includes(gj) };
  // a dogfight with each side: a Grey jet 1 nm from a Red one, and from a Blue one, each with missiles and nothing else to do
  const rj = addUnit('J10', 301, 120, { cs: 'RJ-1' }), bj = addUnit('F35C', 299, 120, { cs: 'BJ-1' });
  for (const u of [gj, rj, bj]) { u.wvr = 4; }
  let rounds = 0; while ((gj.alive && (rj.alive || bj.alive)) && rounds++ < 4000) { buildCaches(); resolveMerges(0.02); }
  o.fight = { grey: gj.alive, red: rj.alive, blue: bj.alive, rounds };
  // a Grey ship going down is counted and does not crash the loss counter
  let err = null; try { kill(gs, 'test'); } catch (e) { err = String(e); }
  o.killErr = err; o.shipsOut = S.stat.shipsOut && S.stat.shipsOut.grey;
  // no truce means everyone is hostile to Grey; a truce Grey-Red removes only that pair from the lists
  S.truces = [{ a: 'grey', b: 'red', from: 0, until: 999 }];
  o.foesTruce = [foesOf('grey'), foesOf('red'), foesOf('blue')];
  return o;
});
const j = JSON.stringify;
T.ok(j(r.sidesBefore) === j(['blue', 'red']) && j(r.sidesAfter) === j(['blue', 'red', 'grey']), 'adding a Grey unit puts Grey in the battle, after Blue and Red', [r.sidesBefore, r.sidesAfter]);
T.ok(r.hasGreyJet && r.hasGreyShip && r.listed, 'the Grey jet is in airOf, the Grey ship in shipsOf and in the ship list');
T.ok(j(r.keys.air) === j(['blue', 'red', 'grey']) && j(r.keys.ship) === j(['blue', 'red', 'grey']) && j(r.keys.strike) === j(['blue', 'red', 'grey']), 'every per-side list has all three sides', r.keys);
T.ok(r.cvGrey === 0 && r.cvBlue > 0, 'Grey has no carriers of its own and is not handed Blue\'s', { grey: r.cvGrey, blue: r.cvBlue });
T.ok(r.foeAir.blue && r.foeAir.red && r.foeAir.grey, 'each side\'s enemy list holds both other sides, and never its own', r.foeAir);
T.ok(!r.fight.grey && r.fight.rounds < 4000, 'a Grey jet in a dogfight with a Red one and a Blue one is shot down by one of them', r.fight);
T.ok(r.killErr === null && r.shipsOut && (r.shipsOut.sunk + r.shipsOut.afloat) === 1, 'a Grey ship lost is counted, with no crash', { err: r.killErr, out: r.shipsOut });
T.ok(j(r.foesTruce) === j([['blue'], ['blue'], ['red', 'grey']]), 'with a Grey-Red truce, Grey and Red fight only Blue', r.foesTruce);
T.ok(!errors.length, 'no page errors', errors.slice(0, 3));
await browser.close(); T.done();
