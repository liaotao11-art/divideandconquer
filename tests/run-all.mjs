// Runs the whole baseline suite, one script at a time, and prints a summary. Exit code 1 if any fails.
// Usage: node tests/run-all.mjs [--fast]   (--fast shortens the soaks to 40 minutes for quick checks; a gate needs the full run)
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const env = { ...process.env }; if (process.argv.includes('--fast')) env.SOAK_MIN = '40';
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const files = readdirSync(dir).filter(f => /^t\d.*\.mjs$/.test(f)).sort().filter(f => !only.length || only.some(o => f.startsWith(o)));
const out = []; let bad = 0;
for (const f of files) {
  const t0 = Date.now(); const r = spawnSync('node', [resolve(dir, f)], { env, encoding: 'utf8', maxBuffer: 1 << 28 });
  const lines = (r.stdout || '').split('\n'); const last = lines.filter(l => /^(ok|FAILED):/.test(l)).pop() || `no result line (exit ${r.status})`;
  for (const l of lines) if (/^\s+FAIL/.test(l)) console.log(l);
  if (r.status) { bad++; if (r.stderr) console.log(r.stderr.split('\n').slice(0, 6).join('\n')); }
  out.push(`${r.status ? 'FAIL' : 'PASS'}  ${last}`);
}
console.log('\n' + out.join('\n')); console.log(bad ? `\n${bad} of ${files.length} test files FAILED` : `\nall ${files.length} test files passed`);
process.exit(bad ? 1 : 0);
