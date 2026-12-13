// Puts the unit pack (src/pack/*.js) into the game file, one <script> block per pack file, in load order, between marker
// comments. Run it whenever a pack file changes; never edit inside the markers by hand.
// The first run puts the blocks in just before the game's own script; later runs refill each block from its file.
// Usage: node tools/inline-pack.mjs [game file]   (default: divide-and-conquer.html)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = resolve(root, process.argv[2] || 'divide-and-conquer.html');
const ORDER = ['forces-units', 'forces-flying-carriers', 'forces-new-units', 'forces-grey-team', 'forces-balance', 'forces-railguns', 'forces-alaska', 'forces-wz7', 'forces-icebreaker', 'forces-oiler'];
let html = readFileSync(file, 'utf8');
const begin = n => `<!-- PACK ${n}.js BEGIN: written by tools/inline-pack.mjs from src/pack/${n}.js; do not edit by hand -->`;
const end = n => `<!-- PACK ${n}.js END -->`;
const block = n => {
  const js = readFileSync(resolve(root, 'src/pack', n + '.js'), 'utf8');
  if (/<\/script/i.test(js)) throw new Error(`${n}.js contains "</script", which would end its block early`);
  return `${begin(n)}\n<script>\n${js.replace(/\s+$/, '')}\n</script>\n${end(n)}`;
};
let added = 0, refilled = 0;
for (const n of ORDER) {
  const a = html.indexOf(begin(n)), b = html.indexOf(end(n));
  if (a >= 0 && b > a) { html = html.slice(0, a) + block(n) + html.slice(b + end(n).length); refilled++; continue; }
  if (a >= 0 || b >= 0) throw new Error(`${n}.js: only one of its two markers is in ${file}`);
  // not there yet: after the last pack block already in, or else just before the game's own script
  const prev = ORDER.slice(0, ORDER.indexOf(n)).reverse().find(p => html.includes(end(p)));
  const at = prev ? html.indexOf(end(prev)) + end(prev).length : html.search(/<script>\s*\n(?!.*PACK)/);
  if (at < 0) throw new Error('no <script> to put the pack in front of');
  html = html.slice(0, at) + (prev ? '\n' : '') + block(n) + (prev ? '' : '\n') + html.slice(at);
  added++;
}
writeFileSync(file, html);
console.log(`${file}: ${added} pack block(s) added, ${refilled} refilled`);
