// The sensor picture of each side. A hand-built scene: three sides with fighters and a radar plane at known distances.
// Each side must see the others only inside its own radars' reach, never through another side's sensors, and a two-sided
// battle must build no extra pictures.
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t10 a sensor picture per side');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 8 });
const r = await page.evaluate(() => {
  const o = {};
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' }));
  // two sides first: no extra pictures
  buildCaches(); o.twoSidePic = Object.keys(S.pic);
  // an empty sky with a known scene
  S.units = []; S.missiles = []; S.fakes = []; S.msams = []; S.fieldT = []; S.sides = ['blue', 'red'];
  const put = (type, side, x, y, cs) => addUnit(type, x, y, { side, cs });
  const bAew = put('AWACS', 'blue', 200, 200, 'B-AEW');          // Blue's radar plane
  const bNear = put('F18', 'blue', 330, 200, 'B-NEAR');          // a Blue Hornet 30 nm from the Grey jet
  const bFar = put('F18', 'blue', 700, 700, 'B-FAR');            // and one far from everything
  const gJet = put('J10', 'grey', 300, 200, 'G-JET');            // a Grey jet 100 nm from the Blue radar plane
  const gFar = put('J10', 'grey', 900, 100, 'G-FAR');
  const rJet = put('J10', 'red', 330, 215, 'R-JET');             // a Red jet 30 nm from the Grey one
  const rFar = put('J10', 'red', 1100, 900, 'R-FAR');
  o.sides = S.sides.slice();
  buildCaches();
  o.pics = Object.keys(S.pic);
  const see = (side, u) => seenBy(side, u);
  o.blueSees = { gJet: see('blue', gJet), gFar: see('blue', gFar) };
  o.greySees = { bNear: see('grey', bNear), bFar: see('grey', bFar), rJet: see('grey', rJet), rFar: see('grey', rFar), own: see('grey', gFar) };
  o.redSees = { gJet: see('red', gJet), gFar: see('red', gFar) };
  o.redBlue = see('red', bNear);                       // Red's picture of Blue is its command's own: unchanged by this
  o.own = [see('blue', bFar), see('red', rFar)];
  // a picture holds only hostile units, never its own side's
  o.greyPicIds = [...S.pic.grey.seen];
  o.greyPicOwn = o.greyPicIds.some(id => S.byId.get(id) && S.byId.get(id).side === 'grey');
  // Blue's S.seen holds Grey units it sees, which the old code read as "red" things only
  o.blueSeenHasGrey = [...S.seen].some(id => S.byId.get(id).side === 'grey');
  // what the human viewer is shown: plotted()
  o.plottedBlue = [plotted(gJet), plotted(gFar), plotted(bFar), plotted(rJet)];
  S.cfg.side = 'red'; o.plottedRed = [plotted(gJet), plotted(gFar), plotted(rFar)]; S.cfg.side = 'blue';
  // track quality between any hostile pair
  o.track = { greyOnBlue: trackOf(gJet, bNear), blueOnGrey: trackOf(bNear, gJet), greyOnFar: trackOf(gJet, bFar), redOnGrey: trackOf(rJet, gJet), greyOnRed: trackOf(gJet, rJet) };
  // a Grey radar plane widens Grey's picture
  const gAew = put('KJ500', 'grey', 900, 200, 'G-AEW'); buildCaches();
  o.greyAewSeesFar = see('grey', bFar);                // still far: 700,700 is 540 nm off
  // and when the Grey jet dies its picture is gone
  gJet.alive = false; gAew.alive = false; buildCaches();
  o.greyLeft = S.pic.grey.sensors.map(([u]) => u.cs);
  return o;
});
const j = JSON.stringify;
T.ok(j(r.twoSidePic) === j(['blue']), 'a two-sided battle builds only Blue\'s picture, as before', r.twoSidePic);
T.ok(j(r.sides) === j(['blue', 'red', 'grey']) && j(r.pics) === j(['blue', 'red', 'grey']), 'with a Grey unit there are three pictures', { sides: r.sides, pics: r.pics });
T.ok(r.blueSees.gJet === true && r.blueSees.gFar === false, 'Blue\'s radar plane sees the Grey jet 100 nm away, and not the one far from all its radars', r.blueSees);
T.ok(r.greySees.bNear === true && r.greySees.bFar === false, 'Grey sees a Blue jet within its own radar\'s reach and not one far away', r.greySees);
T.ok(r.greySees.rJet === true && r.greySees.rFar === false, 'Grey sees a Red jet near it and not a far one', r.greySees);
T.ok(r.greySees.own === true && r.own.every(x => x), 'a side always has its own units', { grey: r.greySees.own, own: r.own });
T.ok(r.redSees.gJet === true && r.redSees.gFar === false, 'Red sees the Grey jet its own jet is near, and not the far one', r.redSees);
T.ok(r.greyPicOwn === false, 'a picture holds only hostile units', r.greyPicIds);
T.ok(r.blueSeenHasGrey === true, 'Blue\'s S.seen now holds the Grey units Blue sees');
T.ok(j(r.plottedBlue) === j([true, false, true, true]), 'the Blue player\'s plot: the Grey jet in radar reach, not the far one, Blue\'s own, and the Red jet in reach', r.plottedBlue);
T.ok(j(r.plottedRed) === j([true, false, true]), 'the Red player\'s plot: the Grey jet near its own jet, not the far one, and its own', r.plottedRed);
T.ok(r.track.greyOnBlue > 0 && r.track.blueOnGrey > 0 && r.track.greyOnFar === 0, 'tracks: hostile jets in range of each other have one, far ones do not', r.track);
T.ok(r.track.redOnGrey > 0 && r.track.greyOnRed > 0, 'tracks work between Red and Grey', r.track);
T.ok(j(r.greyLeft) === j(['G-FAR']), 'with its jet and radar plane lost, Grey\'s picture holds only the far jet\'s radar', r.greyLeft);
T.ok(!errors.length, 'no page errors', errors.slice(0, 3));
await browser.close(); T.done();
