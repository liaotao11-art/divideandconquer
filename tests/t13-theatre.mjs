// Phase 1: the sim in a theatre other than the Taiwan war's. Each theatre's box becomes the map's edges; its land is the
// real coastline (Natural Earth) inside the box; the camera fits the box; a save keeps the box; and the war's own map is
// back the moment a war starts again. (That the war itself is unchanged is t07's job.)
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t13 theatres');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 7 });

const war = await page.evaluate(() => { CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' })); return { box: [BX0, BY0, BX1, BY1], inWar: inWar(), land: LAND().length }; });
T.ok(JSON.stringify(war.box) === '[0,0,570,400]' && war.inWar, 'the war keeps its own map, 570 by 400', war);

// places that must be land or sea in each theatre: [x, y, land?, what]
const PLACES = {
  luzon: [[205, 252, true, 'Taiwan'], [236, 524, true, 'Luzon'], [250, 345, false, 'the Bashi Channel'], [300, 340, false, 'the carrier station'], [440, 330, false, 'the Philippine Sea']],
  scs: [[-420, 462, true, 'Hainan'], [-378, 330, true, 'the Leizhou Peninsula, Guangdong'], [-110, 420, false, 'the sea between Hainan and Pratas'], [-190, 540, false, 'the South China Sea']],
};
for (const id of ['luzon', 'scs']) {
  const r = await page.evaluate(([id, places]) => {
    const th = THEATRES[id]; CAMP = null;
    newGame(Object.assign({}, cfg, FIXED, { side: 'blue', box: th.box }));
    resize && resize();
    const [a, b] = [cam.x + BX0 * cam.k, cam.y + BY0 * cam.k], [c, d] = [cam.x + BX1 * cam.k, cam.y + BY1 * cam.k];
    const cw = innerWidth, ch = innerHeight;
    return { box: [BX0, BY0, BX1, BY1], want: th.box, inWar: inWar(), polys: LAND().length,
      places: places.map(([x, y, land, what]) => ({ what, want: land, got: !!onLand(x, y) })),
      fit: { left: a, top: b, right: c, bottom: d, cw, ch, ok: a >= -2 && b >= -2 && c <= cw + 2 && d <= ch + 2 && (c - a > cw * 0.5 || d - b > ch * 0.5) } };
  }, [id, PLACES[id]]);
  T.ok(JSON.stringify(r.box) === JSON.stringify(r.want) && !r.inWar, `${id}: the map's edges are the theatre's box ${JSON.stringify(r.want)}`, r.box);
  T.ok(r.polys > 0, `${id}: the theatre has coastline (${r.polys} shapes)`);
  for (const p of r.places) T.ok(p.got === p.want, `${id}: ${p.what} is ${p.want ? 'land' : 'sea'}`, p);
  T.ok(r.fit.ok, `${id}: the camera fits the box on the screen`, r.fit);
}

// a unit sent past the edge of a theatre's box stops at it; ships steer round its land
const edge = await page.evaluate(() => {
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'red', box: THEATRES.scs.box }));
  S.tutHold = 1; S.units = []; S.missiles = []; S.cmd = null; S.rsq = []; S.raidPlan = []; S.inbound = []; S.waves = [];
  const d = addUnit('T52', -300, 400, { cs: 'T52 test', hdg: 0 }); sendShip(d, -60, 450); window.TT = d;
  return { n: S.units.length };
});
await run(page, 60);
const after = await page.evaluate(() => ({ x: TT.x, y: TT.y, alive: TT.alive, land: !!onLand(TT.x, TT.y), inBox: TT.x >= BX0 && TT.x <= BX1 && TT.y >= BY0 && TT.y <= BY1 }));
T.ok(after.alive && !after.land && after.inBox, 'scs: a destroyer sailed for an hour stays at sea and inside the box', after);

// a save in a theatre comes back in that theatre; a new war afterwards is back on the war's map
await run(page, 1);
const round = await page.evaluate(async () => {
  localStorage.clear();
  const box = [BX0, BY0, BX1, BY1], x = TT.x, saved = await saveGame('1');
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' })); const lost = inWar();
  const loaded = await saveLoad('1'), back = [BX0, BY0, BX1, BY1], ship = S.units.find(u => u.type === 'T52');
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue' }));
  return { saved, loaded, box, lost, back, shipBack: !!ship && Math.abs(ship.x - x) < 1e-6, warAgain: inWar() && JSON.stringify([BX0, BY0, BX1, BY1]) === '[0,0,570,400]' };
});
T.ok(round.saved && round.loaded && round.lost, 'a game in a theatre saves, and loads after a war has been started', round);
T.ok(JSON.stringify(round.back) === JSON.stringify(round.box) && round.shipBack, 'the load puts the theatre\'s box back, with the ship where she was', round);
T.ok(round.warAgain, 'a new war after a theatre is on the war map again', round);
T.ok(!errors.length && !(await stepErrors(page)).length, 'no page or step errors', errors.slice(0, 3));
await browser.close(); T.done();
