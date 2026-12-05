// Syntax-checks every inline <script> in a game file, without running it.
// Usage: node tools/check.mjs [file]   (default: divide-and-conquer.html)
// Exit code 0 when every script parses; 1 with the error and its line in the HTML file otherwise.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const file = process.argv[2] || 'divide-and-conquer.html';
const html = readFileSync(file, 'utf8');
const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
let m, n = 0, bad = 0;
while ((m = re.exec(html))) {
  n++;
  const tagLine = html.slice(0, m.index).split('\n').length;     // the line of the <script> tag
  try {
    // compiles only; nothing runs. lineOffset makes reported lines match the HTML file
    new vm.Script(m[1], { filename: file, lineOffset: tagLine - 1 });
  } catch (e) {
    bad++;
    const where = (e.stack || '').split('\n')[0];                  // "file:LINE" for syntax errors
    console.error(`${where}\n  ${e.name}: ${e.message}  (script ${n}, tag on line ${tagLine})`);
  }
}
if (!n) { console.error(`${file}: no inline <script> found`); process.exit(1); }
if (bad) process.exit(1);
console.log(`${file}: ${n} script${n > 1 ? 's' : ''} parse cleanly`);
