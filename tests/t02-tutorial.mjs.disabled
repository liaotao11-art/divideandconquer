// Guided tutorial: every chapter for both sides is built, played through note by note, and every weapon the chapter
// says it teaches is actually fired (this is also the "every weapon firing, as Blue and as Red" check).
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t02 guided tutorial and every weapon');
const W = {}; const browser = await launch();
for (const side of ['blue', 'red']) {
  const { page, errors } = await openGame(browser, { seed: 7 });
  const n = await page.evaluate(s => TUT2_CH[s].length, side);
  for (let ci = 0; ci < n; ci++) {
    const r = await page.evaluate(({ side, ci }) => {
      const errs = [];
      try {
        tut2Build(side, ci, null);
        let guard = 0, notes = 0, shots = 0, stepsRun = 0;
        // play the chapter: clear each note, press Fire on each shot, run the war while a shot is being watched
        while (S.tut2 && guard++ < 4000) {
          const T2 = S.tut2;
          if (T2.watch) { for (let i = 0; i < 25 && S.tut2 && S.tut2.watch; i++) { S.speed = 1; step(0.02); stepsRun++; } if (S.tut2 && S.tut2.watch && stepsRun > 60000) break; continue; }
          if (T2.cur) {
            const c = T2.cur;
            if (c.end) { const done = T2.ci; if (!c.next) { tut2Clear(); return { done: 1, notes, shots, errs, fired: Object.keys(T2.fired), need: (TUT2_CH[side][done].weapons || []), firedMap: T2.fired }; } return { done: 1, notes, shots, errs, fired: Object.keys(T2.fired), need: (TUT2_CH[side][done].weapons || []), firedMap: T2.fired }; }
            if (c.shot || c.phase) { shots++; tut2FireBtn(); } else { notes++; tut2Clear(); }
            continue;
          }
          step(0.02); stepsRun++;
        }
        return { done: 0, notes, shots, errs, guard };
      } catch (e) { errs.push(String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); return { done: 0, errs }; }
    }, { side, ci });
    const missed = (r.need || []).filter(w => !r.fired.includes(w));
    T.ok(r.done === 1 && !r.errs.length && !missed.length, `${side} chapter ${ci + 1}: ${r.notes} notes, ${r.shots} shots, ${(r.need || []).length - missed.length} of ${(r.need || []).length} weapons fired` + (missed.length ? ' missed ' + missed : ''), r.errs && r.errs.length ? r.errs : r.done ? undefined : r);
  }
  W[side] = 0; T.ok(!errors.length, `${side}: no page errors`, errors.slice(0, 3));
  await page.context().close();
}
await browser.close(); T.done();
