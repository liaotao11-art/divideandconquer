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

// the North Pacific, in its own projection: the Near Islands are land and the sea between them is not; a mile is a mile (a
// great-circle distance comes out the same on the map, to 2%); and a ship sent past Attu and Shemya keeps off them
const np = await page.evaluate(() => {
  CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue', box: THEATRES.northpac.box })); resize && resize();
  const P = (lon, lat) => thPt('northpac', lon, lat);
  const places = [[173.15, 52.85, true, 'Attu'], [174.09, 52.72, true, 'Shemya, Eareckson Air Station'], [173.6, 52.4, true, 'Agattu'], [166.2, 55.0, true, 'Bering Island, in the Commander Islands'],
    [173.8, 52.85, false, 'the sea between Attu and Shemya'], [170, 50, false, 'the North Pacific'], [172, 55, false, 'the Bering Sea']]
    .map(([lon, lat, land, what]) => ({ what, want: land, got: !!onLand(...P(lon, lat)) }));
  const hav = (a, b) => { const r = Math.PI / 180, dl = (b[1] - a[1]) * r, dn = (b[0] - a[0]) * r; const h = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dn / 2) ** 2; return 2 * 3440.065 * Math.asin(Math.sqrt(h)); };
  const miles = [[[172.5, 52.9], [177.5, 52.0]], [[166, 55], [179, 49]], [[170, 48.5], [170, 55.5]]].map(([a, b]) => { const g = hav(a, b), m = Math.hypot(P(...a)[0] - P(...b)[0], P(...a)[1] - P(...b)[1]); return { g: Math.round(g), m: Math.round(m), ok: Math.abs(m / g - 1) < 0.02 }; });
  const [a, b] = [cam.x + BX0 * cam.k, cam.y + BY0 * cam.k], [c, d] = [cam.x + BX1 * cam.k, cam.y + BY1 * cam.k];
  S.tutHold = 1; S.units = []; S.missiles = []; S.cmd = null; S.rsq = []; S.raidPlan = []; S.inbound = []; S.waves = [];
  const from = P(172.4, 52.75), to = P(174.7, 52.7), sh = addUnit('DDG', from[0], from[1], { cs: 'DDG test', hdg: 0 }); sendShip(sh, to[0], to[1]);
  let wet = true, n = 0; for (; n < 50 * 300 && Math.hypot(sh.x - to[0], sh.y - to[1]) > 3; n++) { step(0.02); if (onLand(sh.x, sh.y)) wet = false; }
  return { box: [BX0, BY0, BX1, BY1], polys: LAND().length, places, miles, fit: a >= -2 && b >= -2 && c <= innerWidth + 2 && d <= innerHeight + 2,
    ship: { wet, there: Math.round(Math.hypot(sh.x - to[0], sh.y - to[1])), min: Math.round(n / 50) } };
});
T.ok(np.box[2] - np.box[0] > 540 && np.box[2] - np.box[0] < 570 && np.box[3] - np.box[1] === 480 && np.polys > 5, `northpac: a box of 165°E to 180° and 48°N to 56°N is ${np.box[2] - np.box[0]} by ${np.box[3] - np.box[1]} nm, with ${np.polys} shapes of land`, np.box);
for (const p of np.places) T.ok(p.got === p.want, `northpac: ${p.what} is ${p.want ? 'land' : 'sea'}`, p);
T.ok(np.miles.every(m => m.ok), `northpac: a mile is a mile (great circle against map, nm: ${np.miles.map(m => m.g + '/' + m.m).join(', ')})`, np.miles);
T.ok(np.fit, 'northpac: the camera fits the box on the screen');
T.ok(np.ship.wet && np.ship.there <= 3, `northpac: a destroyer sent past Attu and Shemya gets there in ${np.ship.min} minutes without touching land`, np.ship);

// the Yellow Sea and the Philippine Sea, built by the same tool: land and sea where they should be, a mile a mile, the box on
// the screen, and a destroyer that steers round Shandong's eastern tip and round Guam
const more = [
  { id: 'yellow', lon: [118, 127], lat: [32.5, 40.5],
    places: [[120.4, 36.2, true, 'Qingdao'], [122.0, 37.3, true, 'Weihai, on the Shandong peninsula'], [127.0, 37.5, true, 'Seoul'], [126.55, 33.38, true, 'Jeju'],
             [121.6, 39.0, true, 'Dalian'], [123.5, 35.5, false, 'the Yellow Sea'], [124.5, 37.0, false, 'the sea off Korea']],
    miles: [[[119, 33], [126, 40]], [[118.5, 36.5], [126.5, 36.5]], [[123, 32.8], [123, 40.2]]],
    ship: [[121.0, 36.2], [121.9, 37.9]] },
  { id: 'philsea', lon: [139, 150], lat: [9, 19],
    places: [[144.78, 13.45, true, 'Guam'], [145.75, 15.2, true, 'Saipan'], [145.63, 14.99, true, 'Tinian'], [146.5, 12.0, false, 'the sea over the Mariana Trench'],
             [141.0, 15.0, false, 'the Philippine Sea']],
    miles: [[[139.5, 9.5], [149.5, 18.5]], [[140, 13.5], [149, 13.5]], [[144.8, 9.3], [144.8, 18.7]]],
    ship: [[144.3, 13.45], [145.25, 13.45]] },
  { id: 'coral', lon: [125, 136], lat: [-18, -7],
    places: [[130.85, -12.45, true, 'Darwin'], [126.0, -8.8, true, 'Timor'], [128.0, -10.0, false, 'the Timor Sea'],
             [135.0, -12.0, false, 'the Coral Sea']],
    miles: [[[126, -8], [135, -17]], [[125.5, -12.5], [135.5, -12.5]], [[130, -7.5], [130, -17.5]]],
    ship: [[129.0, -11.0], [131.0, -11.0]] },
  { id: 'indian', lon: [69, 80], lat: [-10, 0],
    places: [[72.4, -7.3, true, 'Diego Garcia'], [75.0, -5.0, false, 'the Indian Ocean'],
             [70.0, -3.0, false, 'the open sea west of the Chagos']],
    miles: [[[70, -9], [79, -1]], [[69.5, -5], [79.5, -5]], [[74.5, -9.5], [74.5, -0.5]]],
    ship: [[73.0, -7.0], [75.0, -5.0]] },
  { id: 'malacca', lon: [95, 106], lat: [-1, 8],
    places: [[101.0, 0.5, true, 'Sumatra'], [102.0, 5.5, true, 'the Malay Peninsula'],
             [97.0, 5.5, false, 'the Andaman Sea'], [105.0, 5.0, false, 'the South China Sea entrance']],
    miles: [[[96, -0.5], [105, 7.5]], [[95.5, 3.5], [105.5, 3.5]], [[100.5, -0.5], [100.5, 7.5]]],
    ship: [[97.0, 6.0], [99.0, 6.0]] },
  { id: 'horn', lon: [41, 52], lat: [9, 17],
    places: [[43.0, 12.0, true, 'Djibouti area'], [45.0, 10.0, true, 'Somalia'], [48.0, 15.0, true, 'Yemen coast'],
             [47.0, 12.5, false, 'the Gulf of Aden'], [44.5, 12.0, false, 'the sea off Djibouti']],
    miles: [[[42, 10], [51, 16]], [[41.5, 13], [51.5, 13]], [[46.5, 9.5], [46.5, 16.5]]],
    ship: [[45.0, 12.0], [49.0, 12.0]] },
];
for (const th of more) {
  const r = await page.evaluate(th => {
    CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side: 'blue', box: THEATRES[th.id].box })); resize && resize();
    const P = (lon, lat) => thPt(th.id, lon, lat);
    const places = th.places.map(([lon, lat, land, what]) => ({ what, want: land, got: !!onLand(...P(lon, lat)) }));
    const hav = (a, b) => { const r = Math.PI / 180, dl = (b[1] - a[1]) * r, dn = (b[0] - a[0]) * r; const h = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dn / 2) ** 2; return 2 * 3440.065 * Math.asin(Math.sqrt(h)); };
    const miles = th.miles.map(([a, b]) => { const g = hav(a, b), m = Math.hypot(P(...a)[0] - P(...b)[0], P(...a)[1] - P(...b)[1]); return { g: Math.round(g), m: Math.round(m), ok: Math.abs(m / g - 1) < 0.02 }; });
    const [a, b] = [cam.x + BX0 * cam.k, cam.y + BY0 * cam.k], [c, d] = [cam.x + BX1 * cam.k, cam.y + BY1 * cam.k];
    S.tutHold = 1; S.units = []; S.missiles = []; S.cmd = null; S.rsq = []; S.raidPlan = []; S.inbound = []; S.waves = [];
    const from = P(...th.ship[0]), to = P(...th.ship[1]), sh = addUnit('DDG', from[0], from[1], { cs: 'DDG test', hdg: 0 }); sendShip(sh, to[0], to[1]);
    let wet = !onLand(...from) && !onLand(...to), n = 0; for (; n < 50 * 600 && Math.hypot(sh.x - to[0], sh.y - to[1]) > 3; n++) { step(0.02); if (onLand(sh.x, sh.y)) wet = false; }
    return { box: [BX0, BY0, BX1, BY1], polys: LAND().length, places, miles, fit: a >= -2 && b >= -2 && c <= innerWidth + 2 && d <= innerHeight + 2,
      ship: { wet, there: Math.round(Math.hypot(sh.x - to[0], sh.y - to[1])), min: Math.round(n / 50) } };
  }, th);
  const h = (th.lat[1] - th.lat[0]) * 60;
  T.ok(r.box[3] - r.box[1] === h && r.polys > 5, `${th.id}: a box of ${th.lon[0]}°E to ${th.lon[1]}°E and ${th.lat[0]}°N to ${th.lat[1]}°N is ${r.box[2] - r.box[0]} by ${r.box[3] - r.box[1]} nm, with ${r.polys} shapes of land`, r.box);
  for (const p of r.places) T.ok(p.got === p.want, `${th.id}: ${p.what} is ${p.want ? 'land' : 'sea'}`, p);
  T.ok(r.miles.every(m => m.ok), `${th.id}: a mile is a mile (great circle against map, nm: ${r.miles.map(m => m.g + '/' + m.m).join(', ')})`, r.miles);
  T.ok(r.fit, `${th.id}: the camera fits the box on the screen`);
  T.ok(r.ship.wet && r.ship.there <= 3, `${th.id}: a destroyer sent round the land gets there in ${r.ship.min} minutes without touching it`, r.ship);
}

// the ECS and Southern Japan war-coordinate theatres: they clip the war's own map, so the existing
// coastline (GEO, FAR) provides the land. No THEATRE_LAND entries needed.
const warTh = [
  { id: 'ecs', box: [-50, -200, 720, 220],
    places: [[592, 39, true, 'Okinawa (Kadena)'], [250, 110, true, 'Taiwan, north tip'], [50, 160, true, 'Fujian coast'],
             [350, 50, false, 'the East China Sea'], [500, 180, false, 'the sea south of Miyako']],
    hasRyukyus: [[330, 152, 'Yonaguni'], [394, 160, 'Ishigaki'], [456, 133, 'Miyako']] },
  { id: 's-japan', box: [255, -490, 825, -90],
    places: [[750, -310, true, 'Kyushu'], [450, -300, false, 'the East China Sea']],
    hasRyukyus: [] },
];
for (const th of warTh) {
  const r = await page.evaluate(th => {
    const thDef = THEATRES[th.id]; CAMP = null;
    newGame(Object.assign({}, cfg, FIXED, { side: 'blue', box: thDef.box })); resize && resize();
    const [a, b] = [cam.x + BX0 * cam.k, cam.y + BY0 * cam.k], [c, d] = [cam.x + BX1 * cam.k, cam.y + BY1 * cam.k];
    return { box: [BX0, BY0, BX1, BY1], want: thDef.box, inWar: inWar(), polys: LAND().length,
      places: th.places.map(([x, y, land, what]) => ({ what, want: land, got: !!onLand(x, y) })),
      ryukyus: th.hasRyukyus.map(([x, y, what]) => ({ what, inBox: x >= BX0 && x <= BX1 && y >= BY0 && y <= BY1 })),
      labels: thDef.labels.length,
      fit: { left: a, top: b, right: c, bottom: d, cw: innerWidth, ch: innerHeight,
             ok: a >= -2 && b >= -2 && c <= innerWidth + 2 && d <= innerHeight + 2 && (c - a > innerWidth * 0.5 || d - b > innerHeight * 0.5) } };
  }, th);
  T.ok(JSON.stringify(r.box) === JSON.stringify(r.want) && !r.inWar, `${th.id}: the map's edges are the theatre's box ${JSON.stringify(r.want)}`, r.box);
  T.ok(r.polys > 0, `${th.id}: the theatre has coastline (${r.polys} shapes)`);
  for (const p of r.places) T.ok(p.got === p.want, `${th.id}: ${p.what} is ${p.want ? 'land' : 'sea'}`, p);
  for (const ry of r.ryukyus) T.ok(ry.inBox, `${th.id}: ${ry.what} is inside the theatre's box`);
  T.ok(r.labels > 0, `${th.id}: the theatre has ${r.labels} place-name labels`);
  T.ok(r.fit.ok, `${th.id}: the camera fits the box on the screen`, r.fit);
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
