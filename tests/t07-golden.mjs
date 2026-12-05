// Golden traces. The game is deterministic under a seeded Math.random, so a hands-off battle leaves a fixed fingerprint:
// every unit's position and life, the missiles in the air, and the kill counts, at set times. The fingerprints below were
// recorded from the UNMODIFIED reference game. While the three-sided core is built, every refactoring step that is meant
// to leave two-sided play alone must reproduce them exactly. A step that changes behaviour on purpose (for example strict fog
// of war) must say so, and re-record with:  node tests/t07-golden.mjs --record  (and log why in docs/progress.md).
import { launch, openGame, run, suite } from './lib.mjs';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './lib.mjs';
const FILE = resolve(ROOT, 'tests/golden.json'), record = process.argv.includes('--record');
const CASES = [{ side: 'blue', seed: 3 }, { side: 'red', seed: 5 }, { side: 'blue', seed: 17 }];
const AT = [10, 30, 60];
const T = suite('t07 golden traces');
const gold = existsSync(FILE) && !record ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const out = {};
const browser = await launch();
for (const c of CASES) {
  const { page, errors } = await openGame(browser, { seed: c.seed });
  await page.evaluate(side => { CAMP = null; newGame(Object.assign({}, cfg, FIXED, { side })); S.speed = 1; }, c.side);
  let done = 0;
  for (const m of AT) {
    await run(page, m - done); done = m;
    const f = await page.evaluate(() => {
      let h = 0; for (const u of S.units) h = (h * 31 + Math.round(u.x * 100) + 7 * Math.round(u.y * 100) + (u.alive ? 1 : 0) * 1000003) % 2147483647;
      return { t: Math.round(S.t), n: S.units.length, alive: S.units.filter(u => u.alive).length, msl: S.missiles.length, h, redKill: S.stat.redKill, blueLost: S.stat.blueLost, leak: Math.round(S.leakMin * 1000) };
    });
    const key = `${c.side}-${c.seed}-T${m}`; out[key] = f;
    if (!record) T.ok(JSON.stringify(f) === JSON.stringify(gold[key]), `${key} matches the recorded trace`, { got: f, want: gold[key] });
  }
  T.ok(!errors.length, `${c.side}-${c.seed}: no page errors`, errors.slice(0, 3));
  await page.context().close();
}
if (record) { writeFileSync(FILE, JSON.stringify(out, null, 1) + '\n'); T.note('recorded ' + Object.keys(out).length + ' fingerprints to tests/golden.json'); }
await browser.close(); T.done();
