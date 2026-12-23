import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
function cp(){ for(const p of ['/opt/pw-browsers/chromium/chrome-linux64/chrome','/opt/pw-browsers/chromium-1243/chrome-linux64/chrome']) if(existsSync(p)) return p; }
const br = await chromium.launch({ executablePath: cp(), args: ['--no-sandbox'] });
const ctx = await br.newContext({ viewport: { width: 1920, height: 1080 } });
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto('file:///home/user/divideandconquer/divide-and-conquer.html');
await p.waitForFunction(()=>document.querySelector('#bp-home'));
await p.waitForTimeout(400);
// 1) title page
await p.screenshot({ path: '/home/user/divideandconquer/docs/mockups/demo-1-title.png' });
// 2) campaign picker -> Blue level list
await p.evaluate(()=>document.querySelector('[data-team="blue"]').click());
await p.waitForTimeout(300);
await p.screenshot({ path: '/home/user/divideandconquer/docs/mockups/demo-2-levels.png' });
// 3) start Blue L1 and let it run a few seconds, then screenshot the plot
await p.evaluate(()=>{
  // level buttons are rendered by menuTeam; call levelGo directly to avoid any click-timing issues
  if(typeof window.levelGo === 'function'){ try{ window.levelGo('B1'); }catch(e){ console.log('err', e.message); } return; }
  const btn = document.querySelector('#lvlist button[data-lv]:not([disabled])'); if(btn) btn.click();
});
await p.waitForFunction(()=>typeof S !== 'undefined' && !!S, {timeout: 20000});
await p.waitForTimeout(400);
// dismiss the briefing: click "Begin"
await p.evaluate(()=>{
  const dlg = document.querySelector('#objstart');
  if(dlg){ const b = dlg.querySelector('button'); if(b) b.click(); }
  try{ S.speed = 4; }catch(e){}
});
await p.waitForTimeout(6500);
await p.screenshot({ path: '/home/user/divideandconquer/docs/mockups/demo-3-ingame.png' });
// 4) pause and open the main-menu confirm dialog
await p.evaluate(()=>{ try{ S.paused = true; }catch(e){} const mb = document.getElementById('menubtn'); if(mb) mb.click(); });
await p.waitForTimeout(400);
await p.screenshot({ path: '/home/user/divideandconquer/docs/mockups/demo-4-menu-confirm.png' });
await br.close();
console.log('done');
