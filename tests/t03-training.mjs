// Training range: all 63 lessons build and tick, and every mini-battle build (each lesson as a battle on each theatre it
// can be fought in, plus the combined-arms pairings for each side) builds and runs without errors.
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t03 training lessons and mini battles');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 11 });

// one helper in the page: build, run a little, report problems
await page.evaluate(() => {
  window.tryBuild = (fn, ticks) => {
    const errs = [];
    try { fn(); for (let i = 0; i < ticks; i++) { if (S.over) break; try { step(0.02); if (S.range && S.lab) labTick(0.02); } catch (e) { errs.push('step: ' + String(e && e.stack || e).split('\n').slice(0, 2).join(' | ')); break; } } }
    catch (e) { errs.push('build: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); }
    const nUnits = S && S.units ? S.units.filter(u => u.alive).length : 0;
    const bad = S && S.units ? S.units.filter(u => u.alive && (!Number.isFinite(u.x) || !Number.isFinite(u.y))).length : 0;
    return { errs, nUnits, bad };
  };
});

const lessons = await page.evaluate(() => ({ blue: LAB_LESSONS.blue.map(l => l.id), red: LAB_LESSONS.red.map(l => l.id) }));
T.ok(lessons.blue.length === 38 && lessons.red.length === 25, `63 lessons defined (${lessons.blue.length} Blue, ${lessons.red.length} Red)`);

// the 63 lessons themselves
let bad = 0;
for (const side of ['blue', 'red']) for (const id of lessons[side]) {
  const r = await page.evaluate(({ side, id }) => tryBuild(() => labBuild(side, LAB_LESSONS[side].find(l => l.id === id), 'lesson'), 25), { side, id });
  if (r.errs.length || r.bad || !r.nUnits) { bad++; T.ok(false, `lesson ${side}/${id}`, r); }
}
T.ok(!bad, `all 63 lessons build and run 25 steps (${bad} bad)`);

// the mini battles: each lesson as a battle on every theatre it has, then the combined-arms pairings
const builds = await page.evaluate(() => {
  const out = [];
  for (const side of ['blue', 'red']) for (const l of LAB_LESSONS[side]) { const th = l.ca ? [] : labTheatresFor(l); if (th.length) for (const t of th) out.push({ side, id: l.id, th: t }); else out.push({ side, id: l.id, th: null }); }
  for (const side of ['blue', 'red']) for (const pair of Object.keys(CA_PAIRS)) out.push({ side, pair });
  return out;
});
let nb = 0, badb = 0;
for (const b of builds) {
  const r = await page.evaluate(b => tryBuild(() => {
    if (b.pair) { const pool = caPool(b.side), sel = caSuggest(pool, b.pair), picks = []; for (const dom of CA_PAIRS[b.pair].d) for (const sp of pool[dom]) if (sel[sp.id]) picks.push({ spec: sp, n: sel[sp.id] }); labBuild(b.side, caLesson(b.side, b.pair, picks), 'battle'); }
    else labBuild(b.side, LAB_LESSONS[b.side].find(l => l.id === b.id), 'battle', b.th);
  }, 250), b);
  nb++; if (r.errs.length || r.bad || !r.nUnits) { badb++; T.ok(false, `mini battle ${JSON.stringify(b)}`, r); }
}
T.ok(!badb, `${nb} mini-battle builds run 5 game minutes with no errors (${badb} bad)`);
T.note(`the handoff cites 78 builds; this suite counts every lesson on every theatre it can be fought on, plus the 6 combined-arms builds: ${nb}`);
T.ok(!errors.length, 'no page errors', errors.slice(0, 3));
await browser.close(); T.done();
