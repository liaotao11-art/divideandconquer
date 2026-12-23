// Screenshots of design options for the title page and the in-game unit rendering.
// Writes PNGs into docs/mockups/.
import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT  = resolve(ROOT, 'docs/mockups');
mkdirSync(OUT, { recursive: true });

function chromiumPath() {
  for (const p of ['/opt/pw-browsers/chromium/chrome-linux64/chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome']) if (existsSync(p)) return p;
  return undefined;
}

const browser = await chromium.launch({ executablePath: chromiumPath(), args: ['--no-sandbox'] });
const vp = { width: 1920, height: 1080 };
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
const url = 'file://' + resolve(ROOT, 'divide-and-conquer.html');

// ---------------- helpers ----------------
async function newPage() {
  const page = await ctx.newPage();
  await page.addInitScript(() => { Math.seedrandom = ()=>{}; const f = Math.random; const s = 1234; let x = s; Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x/0x100000000; }; });
  await page.goto(url);
  await page.waitForFunction(()=>window.newGame, { timeout: 30000 });
  return page;
}

// Indo-Pacific map, as an inline SVG string: a few simplified land paths over the briefing's dark panel.
// Rough coastlines of the region, enough to read as the setting; the briefing uses this behind the text.
const MAP_SVG = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1920 1080' preserveAspectRatio='xMidYMid slice'>
  <defs>
    <linearGradient id='sea' x1='0' y1='0' x2='0' y2='1'>
      <stop offset='0' stop-color='#0A1420'/><stop offset='1' stop-color='#0F1E2C'/>
    </linearGradient>
  </defs>
  <rect width='1920' height='1080' fill='url(#sea)'/>
  <g fill='#17283A' stroke='#213445' stroke-width='1' opacity='0.85'>
    <!-- mainland Asia, north -->
    <path d='M 0,120 L 420,60 L 780,100 L 980,180 L 1060,260 L 1120,340 L 1180,380 L 1200,440 L 1180,500 L 1080,540 L 980,540 L 900,500 L 820,500 L 780,520 L 740,520 L 700,540 L 660,520 L 640,560 L 580,560 L 540,580 L 480,620 L 420,660 L 380,640 L 320,620 L 260,580 L 180,540 L 120,460 L 60,380 L 20,280 L 0,200 Z'/>
    <!-- Korean peninsula / Japan islands -->
    <path d='M 1200,260 L 1260,280 L 1280,340 L 1260,400 L 1220,420 L 1200,380 L 1200,320 Z'/>
    <path d='M 1360,260 L 1480,180 L 1620,180 L 1700,240 L 1680,320 L 1580,340 L 1460,360 L 1380,320 Z'/>
    <path d='M 1420,380 L 1500,360 L 1560,400 L 1520,440 L 1440,420 Z'/>
    <!-- Taiwan -->
    <path d='M 1100,560 L 1140,540 L 1160,600 L 1130,660 L 1100,620 Z'/>
    <!-- Hainan -->
    <path d='M 900,620 L 940,600 L 960,640 L 920,660 Z'/>
    <!-- Philippines (sketch) -->
    <path d='M 1180,640 L 1220,620 L 1240,680 L 1210,720 L 1180,700 Z'/>
    <path d='M 1210,740 L 1250,740 L 1260,790 L 1220,800 Z'/>
    <path d='M 1200,820 L 1240,820 L 1260,860 L 1220,880 Z'/>
    <!-- Indochina -->
    <path d='M 760,580 L 820,580 L 840,640 L 820,720 L 800,780 L 780,820 L 760,800 L 740,760 L 720,700 L 740,620 Z'/>
    <!-- Borneo -->
    <path d='M 980,780 L 1080,760 L 1140,820 L 1100,880 L 1000,880 L 960,840 Z'/>
    <!-- Sumatra / Java -->
    <path d='M 760,860 L 900,840 L 940,880 L 820,900 Z'/>
    <path d='M 840,920 L 1060,920 L 1120,960 L 880,960 Z'/>
    <!-- Sulawesi -->
    <path d='M 1120,820 L 1160,820 L 1180,880 L 1140,900 Z'/>
    <!-- Papua / PNG -->
    <path d='M 1260,860 L 1420,840 L 1500,880 L 1480,940 L 1340,960 L 1260,920 Z'/>
    <!-- Australia (north coast, hint) -->
    <path d='M 1120,980 L 1500,980 L 1700,1020 L 1900,1060 L 1900,1080 L 1100,1080 Z'/>
    <!-- India (west) -->
    <path d='M 0,520 L 160,480 L 260,540 L 300,620 L 240,700 L 160,760 L 100,780 L 40,720 L 0,640 Z'/>
    <!-- Sri Lanka -->
    <path d='M 200,760 L 240,760 L 250,810 L 210,820 Z'/>
  </g>
  <g fill='none' stroke='#7A96B3' stroke-width='0.6' opacity='0.35'>
    <!-- a few meridians and parallels, as a chart does -->
    <line x1='0' y1='270' x2='1920' y2='270'/>
    <line x1='0' y1='540' x2='1920' y2='540'/>
    <line x1='0' y1='810' x2='1920' y2='810'/>
    <line x1='400' y1='0' x2='400' y2='1080'/>
    <line x1='800' y1='0' x2='800' y2='1080'/>
    <line x1='1200' y1='0' x2='1200' y2='1080'/>
    <line x1='1600' y1='0' x2='1600' y2='1080'/>
  </g>
  <g fill='#5E7489' font-family='system-ui,sans-serif' font-size='18' opacity='0.5' letter-spacing='4'>
    <text x='560' y='320'>EAST CHINA SEA</text>
    <text x='960' y='700'>SOUTH CHINA SEA</text>
    <text x='1400' y='580'>PHILIPPINE SEA</text>
    <text x='1620' y='860'>PACIFIC OCEAN</text>
    <text x='120' y='900'>INDIAN OCEAN</text>
  </g>
</svg>`);

const BG_CSS = `
  #brief{ background:
    linear-gradient(to right, rgba(8,13,20,0.82) 0%, rgba(8,13,20,0.45) 55%, rgba(8,13,20,0.82) 100%),
    url("data:image/svg+xml;utf8,${MAP_SVG}") no-repeat center/cover !important;
  }`;

// ---------------- title-page options ----------------
// Option T1: single landscape hero panel — wide text column across full width, map behind
async function titleOptA(page) {
  await page.addStyleTag({ content: `
    ${BG_CSS}
    #brief .wrap{max-width:1600px !important; padding:36px 48px !important;}
    #brief h1{font-size:56px !important; letter-spacing:-0.02em; margin-top:40px;}
    #brief h1 em{font-size:16px !important; letter-spacing:.24em;}
    #brief p.lede{font-size:16px !important; color:#CDD7E0 !important; max-width:980px;}
    #bp-home h2{font-size:15px !important; letter-spacing:.14em;}
    #bp-home .sidepick.teams{grid-template-columns:repeat(3, 1fr) !important; gap:18px !important;}
    #bp-home .sidepick{grid-template-columns:repeat(2, 1fr) !important; gap:18px !important;}
    #brief .side{padding:20px 22px !important; min-height:140px;}
    #brief .side b{font-size:19px !important;}
    #brief .introtext{columns:2; column-gap:40px; margin-top:24px;}
  `});
}

// Option T2: two-column — map banner at top, text and campaign chips in two columns below
async function titleOptB(page) {
  await page.addStyleTag({ content: `
    #brief{ background:none !important; }
    #brief::before{
      content:""; position:absolute; left:0; right:0; top:0; height:320px;
      background:
        linear-gradient(to bottom, rgba(8,13,20,0.25), rgba(8,13,20,0.95) 85%),
        url("data:image/svg+xml;utf8,${MAP_SVG}") no-repeat center/cover;
      z-index:-1; pointer-events:none;
    }
    #brief{position:relative;}
    #brief .wrap{max-width:1600px !important; padding:24px 48px !important;}
    #brief h1{font-size:46px !important; margin-top:60px;}
    #brief h1 em{font-size:14px !important; letter-spacing:.24em;}
    #bp-home{display:grid; grid-template-columns:1.1fr 1.4fr; gap:48px; margin-top:28px;}
    #bp-home > h2:first-of-type{grid-column:1; margin-top:0;}
    #bp-home .sidepick.teams{grid-column:1; grid-template-columns:1fr !important; gap:14px !important;}
    #bp-home > h2:nth-of-type(2){grid-column:2; grid-row:1; margin-top:0;}
    #bp-home .sidepick:not(.teams){grid-column:2; grid-row:2; grid-template-columns:1fr !important;}
    #bp-home .introtext{grid-column:1 / span 2; columns:3; column-gap:36px; margin-top:12px; font-size:12.5px; color:#B6C2CC;}
    #bp-home #svtog{grid-column:1 / span 2;}
    #brief .side{padding:16px 18px !important; min-height:110px;}
  `});
}

// Option T3: full-bleed hero with centered title, chips as a single row, text hidden until scroll
async function titleOptC(page) {
  await page.addStyleTag({ content: `
    ${BG_CSS}
    #brief .wrap{max-width:1800px !important; padding:0 60px !important;}
    #brief h1{font-size:76px !important; text-align:center; margin:120px 0 20px !important; letter-spacing:-0.025em;}
    #brief h1 em{font-size:18px !important; letter-spacing:.3em; text-align:center;}
    #brief p.lede{text-align:center; font-size:17px !important; color:#D2DBE4 !important; max-width:860px; margin:0 auto 36px !important;}
    #bp-home > h2{text-align:center; font-size:13px !important; letter-spacing:.18em; margin:24px 0 10px !important;}
    #bp-home .sidepick.teams{grid-template-columns:repeat(3, 1fr) !important; gap:14px !important; max-width:1100px; margin:0 auto !important;}
    #bp-home .sidepick:not(.teams){grid-template-columns:repeat(2, 1fr) !important; gap:14px !important; max-width:900px; margin:0 auto !important;}
    #bp-home .introtext{max-width:1100px; margin:40px auto 0; columns:2; column-gap:40px;}
    #brief .side{padding:16px 18px !important;}
  `});
}

async function shotTitle(name, fn) {
  const page = await newPage();
  await page.waitForTimeout(400);                     // let the briefing render
  await fn(page);
  await page.waitForTimeout(400);
  await page.screenshot({ path: resolve(OUT, name), fullPage: false });
  await page.close();
  console.log('  wrote', name);
}

// Baseline (what the title page looks like today)
async function shotTitleCurrent() {
  const page = await newPage();
  await page.waitForTimeout(600);
  await page.screenshot({ path: resolve(OUT, 'title-current.png') });
  await page.close();
  console.log('  wrote title-current.png');
}

// ---------------- in-game zoom options ----------------
// Set up a level, pause the clock, pan to a known group, then take a screenshot at the chosen zoom.
async function openInLevel(page) {
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    // step over the briefing, start B1, hide every overlay so the canvas is visible
    newGame({ seed: 1 }); levelStart('B1');
    for (const id of ['brief','debrief','night','objstart','armory','start']) { const e = document.getElementById(id); if(e) e.classList.add('hidden'); }
    // run a few game minutes so wings launch
    for (let i = 0; i < 8*60; i++) step(0.02);
    S.paused = true;
    hud(); draw();
  });
  await page.waitForTimeout(100);
}

// Option Z1: raise max zoom cap from ~5× fit to ~15×
async function gameOptA(page) {
  await page.evaluate(() => {
    // patch zoomRange ceiling via window; the function closes over WORLD and W0/H
    window.__cfg_maxZoomMul = 15;
    const orig = window.zoomRange;
    window.zoomRange = function(){ const base = orig(); return [base[0], base[1] * 3]; };
    // force a zoom in on a Blue fighter
    const a = S.units.find(u=>u.alive && u.side==='blue' && u.T.fighter);
    if(a){ cam.k = Math.min(zoomRange()[1], 20); cam.x = cw/2 - a.x*cam.k; cam.y = ch/2 - a.y*cam.k; cam.user = true; }
    draw();
  });
}

// Option Z2: keep zoom, lower AIR_SHAPE_PX so the drawings appear earlier
async function gameOptB(page) {
  await page.evaluate(() => {
    window.AIR_SHAPE_PX = 2;      // show the drawing at any pixel size (even tiny)
    // and zoom in to current cap, close to the fighter
    const a = S.units.find(u=>u.alive && u.side==='blue' && u.T.fighter);
    if(a){ cam.k = zoomRange()[1]; cam.x = cw/2 - a.x*cam.k; cam.y = ch/2 - a.y*cam.k; cam.user = true; }
    draw();
  });
}

// Option Z3: the drawings are redrawn at a floor size — always large enough to read
async function gameOptC(page) {
  await page.evaluate(() => {
    // bigger floor — redefine airSc to clamp to a minimum pixels-per-nm scale
    const natOf = (window.airNat);
    window.airSc = function(u){
      const t = u && u.type || 'F22';
      const px = Math.max(airPx(t), 40);
      return px / natOf(t);
    };
    const a = S.units.find(u=>u.alive && u.side==='blue' && u.T.fighter);
    if(a){ cam.k = zoomRange()[1]; cam.x = cw/2 - a.x*cam.k; cam.y = ch/2 - a.y*cam.k; cam.user = true; }
    draw();
  });
}

async function shotZoom(name, fn) {
  const page = await newPage();
  await openInLevel(page);
  await fn(page);
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, name) });
  await page.close();
  console.log('  wrote', name);
}

async function shotZoomCurrent() {
  const page = await newPage();
  await openInLevel(page);
  await page.evaluate(() => {
    const a = S.units.find(u=>u.alive && u.side==='blue' && u.T.fighter);
    if(a){ cam.k = zoomRange()[1]; cam.x = cw/2 - a.x*cam.k; cam.y = ch/2 - a.y*cam.k; cam.user = true; }
    draw();
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, 'zoom-current.png') });
  await page.close();
  console.log('  wrote zoom-current.png');
}

// ---------------- run ----------------
console.log('Title page mockups...');
await shotTitleCurrent();
await shotTitle('title-opt-a-wide-hero.png', titleOptA);
await shotTitle('title-opt-b-two-column.png', titleOptB);
await shotTitle('title-opt-c-centered.png', titleOptC);

console.log('In-game zoom mockups...');
await shotZoomCurrent();
await shotZoom('zoom-opt-a-higher-cap.png', gameOptA);
await shotZoom('zoom-opt-b-drawings-earlier.png', gameOptB);
await shotZoom('zoom-opt-c-floor-size.png', gameOptC);

await browser.close();
console.log('Done. See docs/mockups/');
