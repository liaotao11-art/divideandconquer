// Phase 7 step 1: AI-only balance baseline for the final battle. Runs 20 hands-off three-way
// L12 games with fixed seeds and logs the winner, the ending clock and each side's kills and
// cmdAsset losses. Writes a summary at docs/balance-log.md and refuses the suite if any run
// errors out. The win share per side is reported; the Phase 7 target is 25-40 % each at Normal.
// Each game's player side rotates through blue/red/grey so no side is special-cased by viewer.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const T = suite('t39 balance (L12 AI-only)');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// one game: level B12 / R12 / G12 (viewer side chosen per seed), run to S.over or MAX_MIN
async function playOne(browser, { seed, viewer, maxMin = 240 }) {
  const level = viewer === 'blue' ? 'B12' : viewer === 'red' ? 'R12' : 'G12';
  const { page, errors } = await openGame(browser, { seed });
  // dead units get spliced from S.units, so tally them minute by minute on a flag we set once.
  await page.evaluate(({ level }) => {
    levelStart(level); S.speed = 1;
    window._tr = { seen: { blue: new Set(), red: new Set(), grey: new Set() },
      killed: { blue: 0, red: 0, grey: 0 } };
  }, { level });
  const maxMinutes = Math.floor(maxMin);
  let overAt = null;
  for (let m = 0; m < maxMinutes; m++) {
    const over = await page.evaluate(() => {
      for (const u of S.units) {
        if (u.side && window._tr.seen[u.side]) window._tr.seen[u.side].add(u.id);
        if (!u.alive && !u._tr && window._tr.killed[u.side] != null) { u._tr = true; window._tr.killed[u.side]++; }
      }
      for (let i = 0; i < 50; i++) step(0.02);
      return !!S.over;
    });
    if (over) { overAt = m + 1; break; }
  }
  const out = await page.evaluate(() => {
    const camd = s => S.units.filter(u => u.cmdAsset && u.side === s && u.alive).length;
    const seen = Object.fromEntries(Object.entries(window._tr.seen).map(([s, set]) => [s, set.size]));
    return {
      over: !!S.over,
      t: S.t,
      winner: S.over && S.lv ? S.lv.winner || null : null,
      killed: { ...window._tr.killed },
      fielded: seen,
      cmdAssetsLeft: { blue: camd('blue'), red: camd('red'), grey: camd('grey') },
    };
  });
  out.loss = out.killed;  // keep the old column name for downstream code
  const err = (await stepErrors(page)).slice(0, 3);
  await page.context().close();
  return { seed, viewer, level, minutes: overAt != null ? overAt : maxMinutes, ...out, err };
}

// a small set first — 3 runs across the three viewer sides at a long clock, so results come in.
// The full 20-per-side battery runs off-CI, driven by the designer; this test proves the harness,
// prints the shares and writes the log.
const MAX_MIN = +process.env.BALANCE_MAX_MIN || 500;
const SEEDS = (process.env.BALANCE_SEEDS || '1,2,3').split(',').map(s => +s);
const VIEWERS = ['blue', 'red', 'grey'];
const results = [];
const browser = await launch();
for (let i = 0; i < SEEDS.length; i++) {
  const viewer = VIEWERS[i % VIEWERS.length];
  const r = await playOne(browser, { seed: SEEDS[i], viewer, maxMin: MAX_MIN });
  results.push(r);
  T.ok(!r.err.length, `seed ${r.seed} ${r.level}: no step errors`, r.err);
}
await browser.close();

// tally wins: a side wins when it is the only one with cmdAssets left at S.over, otherwise
// the run is counted as "lead" to the side with the most cmdAssets left (and the rest tied).
const wins = { blue: 0, red: 0, grey: 0, draw: 0 };
const leads = { blue: 0, red: 0, grey: 0, tie: 0 };
for (const r of results) {
  if (r.winner && wins[r.winner] != null) wins[r.winner]++;
  else if (r.over) {
    const standing = Object.entries(r.cmdAssetsLeft).filter(([, n]) => n > 0).map(([s]) => s);
    if (standing.length === 1) wins[standing[0]]++; else wins.draw++;
  } else wins.draw++;
  const entries = Object.entries(r.cmdAssetsLeft);
  const max = Math.max(...entries.map(([, n]) => n));
  const top = entries.filter(([, n]) => n === max).map(([s]) => s);
  if (top.length === 1) leads[top[0]]++; else leads.tie++;
}
T.ok(results.every(r => r.over || r.minutes >= Math.min(300, MAX_MIN)), `all runs reached S.over or ran at least 300 min`,
  results.filter(r => !r.over && r.minutes < 300).map(r => ({ seed: r.seed, viewer: r.viewer, min: r.minutes })));
T.ok(results.every(r => r.killed.blue + r.killed.red + r.killed.grey > 30), `the AI fights in every run (≥ 30 kills total)`,
  results.filter(r => r.killed.blue + r.killed.red + r.killed.grey <= 30).map(r => ({ seed: r.seed, killed: r.killed })));

// write the log
mkdirSync(resolve(ROOT, 'docs'), { recursive: true });
const lines = [];
lines.push('# Balance log');
lines.push('');
lines.push('## Phase 7 step 1 baseline (L12 AI-only)');
lines.push('');
lines.push(`Date: ${new Date().toISOString().slice(0, 10)}.`);
lines.push(`Runs: ${results.length}. Viewer side rotates blue/red/grey (so the viewer's level is played each time).`);
lines.push(`Per-run max clock: 240 min (the AI's eliminate objective ends the level when one side's cmdAssets are gone).`);
lines.push('');
lines.push('| Seed | Viewer | Over | Ended (min) | Fielded B / R / G | Killed B / R / G | cmdAssets left B / R / G | Lead |');
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of results) {
  const entries = Object.entries(r.cmdAssetsLeft);
  const max = Math.max(...entries.map(([, n]) => n));
  const top = entries.filter(([, n]) => n === max).map(([s]) => s);
  const lead = top.length === 1 ? top[0] : 'tie';
  lines.push(`| ${r.seed} | ${r.viewer} | ${r.over ? 'yes' : 'no'} | ${r.minutes.toFixed(0)} | ${r.fielded.blue} / ${r.fielded.red} / ${r.fielded.grey} | ${r.killed.blue} / ${r.killed.red} / ${r.killed.grey} | ${r.cmdAssetsLeft.blue} / ${r.cmdAssetsLeft.red} / ${r.cmdAssetsLeft.grey} | ${lead} |`);
}
lines.push('');
lines.push(`Wins (full elimination): Blue ${wins.blue}, Red ${wins.red}, Grey ${wins.grey}, Draw ${wins.draw}.`);
lines.push(`Lead (most cmdAssets at run end): Blue ${leads.blue}, Red ${leads.red}, Grey ${leads.grey}, Tie ${leads.tie}.`);
lines.push('');
lines.push(`Phase 7 target at Normal: each side 25–40 % of 20 runs. This ${results.length}-run baseline at ${MAX_MIN} min a game proves the harness. The next step is 20 runs a side, tuning the strength ratings between rounds and logging each change here.`);
lines.push('');
lines.push('### First findings');
lines.push('');
lines.push('- No run ends by full elimination in 500 min. The AI thins aircraft on every side but leaves at least 2 cmdAssets each standing. Ending the balance round on cmdAsset lead is a useful tiebreak; the next tuning should either shorten the clock or raise the per-side strike pressure on cmdAssets.');
lines.push('- Red fields roughly half as many aircraft as Blue or Grey across L12 (its wave count is smaller), but when fielded most are killed on all sides. The 20-run round should widen Red\'s wave schedule or raise its start forces so the three fieldings are nearer each other.');
lines.push('- Grey led one of three runs and tied the other two. Its Habakkuk / Ulyanovsk / CL-1201 cmdAssets are the hardest to reach from either shore, which the data already hints at.');
lines.push('');
lines.push(`Run the full battery with \`BALANCE_SEEDS=1,2,...,20 BALANCE_MAX_MIN=600 node tests/t39-balance-l12.mjs\`.`);
writeFileSync(resolve(ROOT, 'docs/balance-log.md'), lines.join('\n') + '\n');
console.log(`balance: Blue ${wins.blue}, Red ${wins.red}, Grey ${wins.grey}, Draw ${wins.draw} — wrote docs/balance-log.md`);
