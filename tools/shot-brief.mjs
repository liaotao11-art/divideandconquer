import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
function cp(){ for(const p of ['/opt/pw-browsers/chromium/chrome-linux64/chrome','/opt/pw-browsers/chromium-1243/chrome-linux64/chrome']) if(existsSync(p)) return p; }
const br = await chromium.launch({ executablePath: cp(), args: ['--no-sandbox'] });
async function shot(size, out){
  const ctx = await br.newContext({ viewport: size });
  const p = await ctx.newPage();
  await p.goto('file:///home/user/divideandconquer/divide-and-conquer.html');
  await p.waitForFunction(()=>document.querySelector('#bp-home'));
  await p.evaluate(()=>{ const b = document.querySelector('[data-team="blue"]'); if(b) b.click(); });
  await p.waitForTimeout(400);
  await p.screenshot({ path: out });
  await ctx.close();
}
await shot({ width: 1920, height: 1080 }, '/home/user/divideandconquer/docs/mockups/brief-blue-1920.png');
await shot({ width: 1366, height: 1024 }, '/home/user/divideandconquer/docs/mockups/brief-blue-1366.png');
await br.close();
console.log('done');
