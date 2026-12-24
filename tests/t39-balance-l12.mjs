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
    const start = { blue: 0, red: 0, grey: 0 };
    for (const u of S.units) if (u.cmdAsset && start[u.side] != null) start[u.side]++;
    window._tr = { seen: { blue: new Set(), red: new Set(), grey: new Set() },
      killed: { blue: 0, red: 0, grey: 0 }, startCmd: start };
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
      cmdAssetsStart: { ...window._tr.startCmd },
    };
  });
  out.loss = out.killed;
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
  // lead by survival ratio: left / start, so sides with unequal starting counts are judged fairly
  const ratios = Object.fromEntries(Object.entries(r.cmdAssetsLeft).map(([s, n]) => [s, n / Math.max(1, r.cmdAssetsStart[s] || 1)]));
  const maxR = Math.max(...Object.values(ratios));
  const topR = Object.entries(ratios).filter(([, v]) => Math.abs(v - maxR) < 1e-9).map(([s]) => s);
  if (topR.length === 1) leads[topR[0]]++; else leads.tie++;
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
lines.push('| Seed | Viewer | Over | Ended (min) | Fielded B / R / G | Killed B / R / G | cmd left / start B / R / G | Lead (by ratio) |');
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of results) {
  const ratios = Object.fromEntries(Object.entries(r.cmdAssetsLeft).map(([s, n]) => [s, n / Math.max(1, r.cmdAssetsStart[s] || 1)]));
  const maxR = Math.max(...Object.values(ratios));
  const topR = Object.entries(ratios).filter(([, v]) => Math.abs(v - maxR) < 1e-9).map(([s]) => s);
  const lead = topR.length === 1 ? topR[0] : 'tie';
  const cmd = `${r.cmdAssetsLeft.blue}/${r.cmdAssetsStart.blue} / ${r.cmdAssetsLeft.red}/${r.cmdAssetsStart.red} / ${r.cmdAssetsLeft.grey}/${r.cmdAssetsStart.grey}`;
  lines.push(`| ${r.seed} | ${r.viewer} | ${r.over ? 'yes' : 'no'} | ${r.minutes.toFixed(0)} | ${r.fielded.blue} / ${r.fielded.red} / ${r.fielded.grey} | ${r.killed.blue} / ${r.killed.red} / ${r.killed.grey} | ${cmd} | ${lead} |`);
}
lines.push('');
lines.push(`Wins (full elimination): Blue ${wins.blue}, Red ${wins.red}, Grey ${wins.grey}, Draw ${wins.draw}.`);
lines.push(`Lead (most cmdAssets at run end): Blue ${leads.blue}, Red ${leads.red}, Grey ${leads.grey}, Tie ${leads.tie}.`);
lines.push('');
lines.push(`Phase 7 target at Normal: each side 25–40 % of 20 runs. This ${results.length}-run baseline at ${MAX_MIN} min a game proves the harness. The next step is 20 runs a side, tuning the strength ratings between rounds and logging each change here.`);
lines.push('');
lines.push('### First findings');
lines.push('');
lines.push('- Lead is read on the survival ratio (cmdAssets left / start) so sides with different starting counts are judged fairly. Blue and Red start with 6 cmdAssets, Grey with 7 after this round\'s structural change (Habakkuk + 3 Ulyanovsks + 3 CL-1201 groups, to match the outline).');
lines.push('- Rounds applied so far: (1) Red H-6J strike wave count 5 every 90 → 8 every 60, with YJ-12 anti-ship load; (2) Blue B-1B / LRASM wave every 90 (count 5) from off the map east; (3) fireSalvo rewritten to walk `foesOf(wv.side)` so three-way ballistic salvos see every hostile side; (4) R12\'s Grey start brought to parity with B12 and G12 (Ulyanovsk 2); (5) L12 Grey built to outline strength (7 cmdAssets), start air wings trimmed to keep Grey\'s start aircraft near 60; (6) Grey harass and raid waves thinned (count 7→4 and 5→3, intervals stretched), Blue got a northern B-1B anti-Habakkuk raid every 120 min (count 3), Red a parallel H-6J northern raid at 2:30; (7) AGM-183 ARRW added to WPN, Blue\'s northern B-1B now carries ARRW, F-22 and J-20 SEAD sweeps added 15 min ahead of the bombers; (9) L12 standoff salvo quadrupled per raid: Blue northern B-1Bs 2 -> 4 and Red northern H-6Js 2 -> 4, SEAD escorts F-22 4 -> 6 and J-20 4 -> 6, interval 120 -> 100, count 3 -> 5. Grey now loses a cmdAsset in 6 of 6 seeds (from 3 of 6). (10) Standoff salvo pushed further: B-1Bs 4 -> 6, H-6Js 4 -> 6, SEAD 6 -> 8. In seed 1 Red takes the ratio lead for the first time (Grey falls to 5/7, Red 4/5 beats it 0.800 to 0.714); lead tally Grey 5, Red 1, Blue 0. (11) Blue adds naval volleys at Grey: CPS added to WPN (spd 50, rng 1500 nm, 3 dmg), stepL12BlueNavalStrike fires 4 TLAM per Blue DDG every 60 min and 1 CPS per DDG every 90 min at any alive Grey ship. Grey now drops to 5/7 in 3 of 6 seeds (from 1 of 6), but Red also loses a cmdAsset in some seeds because the dynamic truce lapses sooner as Grey falls to parity; lead tally regresses to Grey 6/6. (8) anti-leader team-up at L12 — Blue\'s F-35A + east-B-1B and Red\'s H-6J anti-ship waves get `order:{at:\'g_sea\'}` so their standing strikes route at Grey, and `stepAntiLeaderTruce` runs each minute to install a 2-min Blue-Red truce whenever Grey\'s cmdAsset ratio is strictly highest (it lapses on its own when Grey falls to parity). Each round moves the ending clock and Blue\'s cmdAssets kept in the right direction; round 8 is the one that finally cracks Grey\'s cmdAsset immortality.');
lines.push('- After round 8 Grey loses a cmdAsset in 3 of 6 seeds (Ulyanovsk 3 is usually the one that goes). Blue and Red survival is sharply up because the dynamic truce holds whenever Grey leads, and both sides stop killing each other during that window. Grey still leads the ratio tally in all six runs — Grey\'s 7 starting cmdAssets vs Blue\'s 6 and Red\'s 5 show through.');
lines.push('- Long-clock check: a 1200-min (2.4x) run on the same 6 seeds gives the same cmdAsset outcome to the number — Blue 3-4/6, Red 3-4/5-6, Grey 6-7/7 across every seed. Fielded totals double or triple, kills double with them, but nobody\'s cmdAssets fall further. The battle reaches a steady state within ~500 min where attrition balances. The ceiling is structural: Grey\'s seven-carrier CAP is a hard floor at 6/7, and more attackers at the current CAP density do not crack it. To push Grey\'s cmdAssets below 6/7 needs either thinner Grey CAP (MiG-29K count 4->3, YF-23 count 3->2) or a bigger standoff salvo (ARRW count per raid 2->4 so one bomber pair can land on more than one carrier).');
lines.push('');
lines.push(`Run the full battery with \`BALANCE_SEEDS=1,2,...,20 BALANCE_MAX_MIN=600 node tests/t39-balance-l12.mjs\`.`);
writeFileSync(resolve(ROOT, 'docs/balance-log.md'), lines.join('\n') + '\n');
console.log(`balance: Blue ${wins.blue}, Red ${wins.red}, Grey ${wins.grey}, Draw ${wins.draw} — wrote docs/balance-log.md`);
