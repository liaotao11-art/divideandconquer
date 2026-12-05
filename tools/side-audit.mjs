// Side audit: finds every place the game script names a side ('blue' or 'red') or asks redPlay(), groups them by function,
// and sorts each into a kind, so the three-sided core can be migrated against a checklist.  It reads the game; it changes nothing.
// Usage: node tools/side-audit.mjs [file] [out.md]
//   defaults: divide-and-conquer.html  docs/plans/phase-0-side-audit.md
// The kinds are a first guess from the shape of the line (a person reads the result): see KINDS below.
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2] || 'divide-and-conquer.html';
const out = process.argv[3] || 'docs/plans/phase-0-side-audit.md';
const lines = readFileSync(file, 'utf8').split('\n');

// Code that stays two-sided in Phase 0: the training range, the guided tutorial, the combined-arms builder, the five-day war
// screens and the briefing. They have their own builders and are not part of the three-sided simulation.
const OUT_OF_SCOPE = /^(lab|tut|tut2|ca[A-Z]|camp|brief|bp|save|simple|apply|begin|night|pop|speed)/;
const IN_SCOPE_NOTE = 'in scope = the simulation, the AI, the sensors, the drawing and the HUD/debrief (those last two are "viewer")';

// A site is one match of: a quoted side, or redPlay().
const SITE = /'(blue|red)'|"(blue|red)"|redPlay\(\)/g;

const KINDS = {
  hostility: 'a filter, find, loop skip or nearest-unit search on one named side. It means one of three things, and only the surrounding code says which: "the scanner\'s enemy" (becomes hostile(u, z)), "the scanner\'s own side" (becomes z.side === u.side), or "that side\'s own kind of thing" (Red\'s carrier-group ships: stays a side test)',
  doctrine: 'a branch on the unit\'s own side that picks which AI or behaviour it runs (`u.side===\'blue\'` as an if/ternary)',
  registry: 'a per-side list or table: S.airOf, S.shipsOf, S.strikeOf, carriersOf, stat counters keyed by side',
  viewer: 'whose screen it is: redPlay(), message kinds, say/sayBlue/toast, HUD, debrief, drawing colours',
  plan: 'a call into the plan layer or a command, keyed by side: planK(side, …), planAi(side), S.plan.side (Blue and Red plans only; Grey has none yet)',
  spawn: 'a side written onto a new unit, missile or casualty record (`side:\'red\'` in an object)',
  data: 'a unit or weapon table entry that names a side (TYPE, WPN, RSQ…), or other top-level setup',
  other: 'not sorted automatically: read it',
};

function classify(line, fn) {
  const t = line.trim();
  if (!fn) return 'data';
  if (/redPlay\(\)/.test(t)) return 'viewer';
  if (/\bplan(K|Ai)\s*\(\s*'(blue|red)'|\bP\.side\b|\bplanOf\(/.test(t)) return 'plan';
  if (/[{,]\s*side\s*:\s*'(blue|red)'/.test(t) && !/\b(filter|find|some|every)\s*\(/.test(t)) return 'spawn';
  if (/\b(say|sayMine|sayBlue|note|toast|sayRed)\w*\(/.test(t)) return 'viewer';
  if (/^(hud|draw|aar|casualty|obj|endGame|checkEnd|battleResult|tap|pick|syncFit|score|redStance)/.test(fn) && !/\.side\s*[!=]==/.test(t)) return 'viewer';
  if (/\b(airOf|shipsOf|strikeOf|carriersOf|carrierOf|nearestCarrier|S\.cvns|S\.cvrs)\b/.test(t)) return 'registry';
  if (/\bstat\b|\bS\.stat\b|\[\s*(side|u\.side|me)\s*\]/.test(t) && /'(blue|red)'/.test(t)) return 'registry';
  // a comparison on a unit other than the one being run: inside a filter/find/some/every, a skip, or a nearest search
  if (/\b(filter|find|some|every|nearestAlive|nearest|findIndex|reduce)\s*\(/.test(t) || /\bcontinue\b|\breturn false\b|!\w+\.alive\s*\|\|/.test(t)) {
    if (/\b\w+\.side\s*[!=]==?\s*'(blue|red)'/.test(t) || /\.s\s*[!=]==?\s*'(blue|red)'/.test(t)) return 'hostility';
  }
  if (/\bfor\s*\(.*of\b.*\)/.test(t) && /\.side\s*[!=]==?\s*'(blue|red)'/.test(t)) return 'hostility';
  if (/^\s*(if|else if|}\s*else if)\s*\(\s*u\.side\s*===?\s*'(blue|red)'|\bu\.side\s*===?\s*'(blue|red)'\s*\?|const\s+(blue|red)\s*=\s*u\.side|\bT\.s\s*===?\s*'(blue|red)'/.test(t)) return 'doctrine';
  // the unit being run (u, m, j, f ...) compared with its own side: its own doctrine or ownership
  if (/\b(u|m|j|me|self|mine)\.side\s*[!=]==?\s*'(blue|red)'|\b(blue|red)\s*=\s*\w+\.side\s*===?/.test(t)) return 'doctrine';
  return 'other';
}

// ---- find which function each line is in. Top-level functions start at column 0 and end at a column-0 "}".
const rows = []; let fn = null, fnStart = 0, depth = 0;
for (let i = 0; i < lines.length; i++) {
  const L = lines[i];
  const m = /^(?:async\s+)?function\s+([A-Za-z0-9_$]+)/.exec(L);
  if (m) {
    const open = (L.match(/\{/g) || []).length, close = (L.match(/\}/g) || []).length;
    if (open > close) { fn = m[1]; fnStart = i + 1; depth = 1; }   // multi-line: the function goes on to a column-0 "}"
    else { rows.push(...sites(L, i + 1, m[1])); continue; }        // a one-liner
  }
  const here = fn;
  rows.push(...sites(L, i + 1, here));
  if (fn && /^\}/.test(L) && i + 1 > fnStart) fn = null;
}
function sites(L, no, f) {
  const hits = L.match(SITE); if (!hits) return [];
  // skip comment-only lines
  if (/^\s*\/\//.test(L)) return [];
  const code = L.replace(/\/\/.*$/, '');
  const n = (code.match(SITE) || []).length; if (!n) return [];
  return [{ no, fn: f, n, kind: classify(code, f), text: L.trim().slice(0, 170), scope: f && OUT_OF_SCOPE.test(f) ? 'out' : 'in' }];
}

// ---- tally
const total = rows.reduce((a, r) => a + r.n, 0);
const inRows = rows.filter(r => r.scope === 'in'), outRows = rows.filter(r => r.scope === 'out');
const sum = rs => rs.reduce((a, r) => a + r.n, 0);
const byKind = {}; for (const r of inRows) byKind[r.kind] = (byKind[r.kind] || 0) + r.n;
const byFn = new Map(); for (const r of inRows) { const k = r.fn || '(top level)'; const e = byFn.get(k) || { n: 0, kinds: {}, rows: [] }; e.n += r.n; e.kinds[r.kind] = (e.kinds[r.kind] || 0) + r.n; e.rows.push(r); byFn.set(k, e); }
const outFn = new Map(); for (const r of outRows) outFn.set(r.fn, (outFn.get(r.fn) || 0) + r.n);

let md = '';
md += `# Phase 0 side audit (generated)\n\n`;
md += `Generated by \`node tools/side-audit.mjs\` from \`${file}\`. Do not edit by hand; re-run it. It is a first sort by the shape of each line, to be read by a person, and it is the migration checklist for Phase 0 steps 3 to 6.\n\n`;
md += `**${total} sites** name a side or call \`redPlay()\`: ${sum(inRows)} in scope and ${sum(outRows)} in code that stays two-sided (${IN_SCOPE_NOTE}).\n\n`;
md += `## By kind (in scope)\n\n| Kind | Sites | What it is | Migrates to |\n| --- | ---: | --- | --- |\n`;
const MIGR = { plan: 'step 6/Phase 3: plans stay Blue and Red; Grey gets its own commander in Phase 3', spawn: 'step 2/7: set from the unit type or the builder; Grey units use side \'grey\'', hostility: 'step 3: read each; enemy -> `hostile()`, own side -> `sameSide()`, side-specific -> stays', doctrine: 'step 6: `doc(u)`', registry: 'step 4: registries keyed by every side', viewer: 'later: Phase 1 viewer rework (not Phase 0)', data: 'step 2/7: unit tables and setup; grey units are new entries', other: 'read each one' };
for (const k of Object.keys(KINDS)) md += `| ${k} | ${byKind[k] || 0} | ${KINDS[k]} | ${MIGR[k]} |\n`;
md += `\n## Out of scope (stays two-sided)\n\n${[...outFn].sort((a, b) => b[1] - a[1]).map(([f, n]) => `${f} ${n}`).join(', ')}\n\n`;
md += `## In scope, by function (most sites first)\n\n| Function | Sites | hostility | doctrine | registry | plan | spawn | viewer | data | other |\n| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n`;
const fns = [...byFn].sort((a, b) => b[1].n - a[1].n);
for (const [f, e] of fns) md += `| \`${f}\` | ${e.n} | ${['hostility', 'doctrine', 'registry', 'plan', 'spawn', 'viewer', 'data', 'other'].map(k => e.kinds[k] || '').join(' | ')} |\n`;
md += `\n## Every site, by function\n\nLine numbers are in the game file at the time of generation and drift; names do not.\n`;
for (const [f, e] of fns) {
  md += `\n### \`${f}\` (${e.n})\n\n`;
  for (const r of e.rows) md += `- ${r.no} **${r.kind}**${r.n > 1 ? ` ×${r.n}` : ''}: \`${r.text.replace(/`/g, "'")}\`\n`;
}
writeFileSync(out, md);
console.log(`${file}: ${total} sites (${sum(inRows)} in scope, ${sum(outRows)} out of scope) in ${byFn.size} in-scope functions -> ${out}`);
console.log(Object.keys(KINDS).map(k => `${k} ${byKind[k] || 0}`).join(', '));
