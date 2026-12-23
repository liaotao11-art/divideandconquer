import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
function cp(){ for(const p of ['/opt/pw-browsers/chromium/chrome-linux64/chrome','/opt/pw-browsers/chromium-1243/chrome-linux64/chrome']) if(existsSync(p)) return p; }
const br = await chromium.launch({ executablePath: cp(), args: ['--no-sandbox'] });
const ctx = await br.newContext({ viewport:{width:1920,height:720} });
const p = await ctx.newPage();
await p.goto('file://' + resolve(ROOT, 'docs/mockups/title-pacific-theme.svg'));
await p.waitForTimeout(300);
await p.screenshot({ path: resolve(ROOT, 'docs/mockups/title-pacific-theme.png'), fullPage: false });
await br.close();
console.log('wrote title-pacific-theme.png');
