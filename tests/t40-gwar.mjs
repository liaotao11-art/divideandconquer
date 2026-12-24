// Phase 10 scaffold: Global War runs AI-only, converges in bounded turns, and names a single victor or a stalemate.
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t40 global war scaffold');
const browser = await launch();
const { page } = await openGame(browser, { seed: 11, viewport: { width: 1366, height: 1024 } });
const r = await page.evaluate(() => {
  const g = gwarStart();
  for (let t = 0; t < 200 && !g.done; t++) gwarStep();
  return { turn: g.turn, done: g.done, victor: g.victor,
    assets: { blue: g.cmdAssets.blue.length, red: g.cmdAssets.red.length, grey: g.cmdAssets.grey.length },
    logCount: g.log.length, battles: g.log.filter(e => e.w).length, captures: g.log.filter(e => e.lost).length,
    forces: g.forces.map(f => ({ side: f.side, region: f.region, str: f.str, kind: f.kind })).filter(f => f.str > 0) };
});
T.ok(r.done, 'gwar converges in under 200 turns (turn=' + r.turn + ', victor=' + r.victor + ')', r);
T.ok(r.victor !== undefined, 'victor is named or null');
T.ok(r.battles > 0, 'at least one battle was fought (' + r.battles + ')');
T.ok(r.captures > 0, 'at least one command asset was lost (' + r.captures + ')');
T.ok((r.assets.blue === 0) + (r.assets.red === 0) + (r.assets.grey === 0) >= 2, 'two sides have zero command assets at the end');
await browser.close(); T.done();
