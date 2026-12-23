// Second pass of mockups: real Indo-Pacific coastline behind Option C of the title, plus
// Options A and C of the in-level zoom rendered during the crowded phase of the final battle (B12).
import { chromium } from 'playwright';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT  = resolve(ROOT, 'docs/mockups');
mkdirSync(OUT, { recursive: true });

function chromiumPath(){ for(const p of ['/opt/pw-browsers/chromium/chrome-linux64/chrome','/opt/pw-browsers/chromium-1243/chrome-linux64/chrome']) if(existsSync(p)) return p; }

// ---------------- build the Indo-Pacific map SVG from Natural Earth ----------------
// Crop to 40°E..180°E × 50°S..60°N; equirectangular projection into the 1920×1080 viewport.
const W = 1920, H = 1080;
const LON0 = 40, LON1 = 180, LAT0 = -50, LAT1 = 60;
function p(lon, lat){
  // wrap the odd negative-longitude Asia point back into the range (e.g. the date line)
  if(lon < LON0 - 180) lon += 360;
  const x = (lon - LON0) / (LON1 - LON0) * W;
  const y = (LAT1 - lat) / (LAT1 - LAT0) * H;
  return x.toFixed(1) + ',' + y.toFixed(1);
}
function ringPath(ring){
  // Rough visibility cull: if every point is far outside the view, skip the ring.
  let inView = 0;
  for(const [lon, lat] of ring){
    const lx = (lon + 360) % 360;
    const lona = lon < -180 ? lon + 360 : lon;
    if(lat > LAT0 - 15 && lat < LAT1 + 15 && lona > LON0 - 20 && lona < LON1 + 30) { inView = 1; break; }
  }
  if(!inView) return '';
  const pts = ring.map(([lo, la]) => p(lo, la));
  return 'M' + pts.join(' L') + 'Z';
}
function polygonPaths(geom){
  const out = [];
  if(geom.type === 'Polygon') for(const r of geom.coordinates){ const d = ringPath(r); if(d) out.push(d); }
  else if(geom.type === 'MultiPolygon') for(const poly of geom.coordinates) for(const r of poly){ const d = ringPath(r); if(d) out.push(d); }
  return out;
}
const land = JSON.parse(readFileSync(resolve(ROOT, 'tools/data/ne_110m_land.json'), 'utf8'));
const allPaths = [];
for(const f of land.features) allPaths.push(...polygonPaths(f.geometry));
const landSvg = allPaths.join(' ');

// a few sea labels placed by hand (degrees to pixels in the same projection)
function lbl(name, lon, lat, opts = {}){
  const [x, y] = p(lon, lat).split(',');
  return `<text x='${x}' y='${y}' fill='${opts.fill || '#4D667A'}' font-family='system-ui,sans-serif' font-size='${opts.size || 15}' letter-spacing='3' opacity='0.55'>${name}</text>`;
}
const labels = [
  lbl('EAST CHINA SEA',   122, 29),
  lbl('SOUTH CHINA SEA',  114, 14),
  lbl('PHILIPPINE SEA',   136, 16),
  lbl('PACIFIC OCEAN',    160, 20),
  lbl('INDIAN OCEAN',      75, -15),
  lbl('ARAFURA SEA',      135, -10, { size: 13 }),
  lbl('BAY OF BENGAL',     88,  15, { size: 13 }),
  lbl('SEA OF JAPAN',     135,  40, { size: 13 }),
  lbl('BERING SEA',       175,  58, { size: 13 }),
  lbl('TAIWAN STRAIT',    119,  25, { size: 11, fill: '#E0A138' }),
];
// A graticule, as a chart has
const grat = [];
for(let lon = 60; lon <= 180; lon += 20) grat.push(`<line x1='${((lon - LON0) / (LON1 - LON0) * W).toFixed(1)}' y1='0' x2='${((lon - LON0) / (LON1 - LON0) * W).toFixed(1)}' y2='${H}' stroke='#213445' stroke-width='0.5' opacity='0.5'/>`);
for(let lat = -40; lat <= 60; lat += 20) grat.push(`<line x1='0' y1='${((LAT1 - lat) / (LAT1 - LAT0) * H).toFixed(1)}' x2='${W}' y2='${((LAT1 - lat) / (LAT1 - LAT0) * H).toFixed(1)}' stroke='#213445' stroke-width='0.5' opacity='0.5'/>`);

const MAP_SVG = encodeURIComponent(
`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='xMidYMid slice'>
  <defs>
    <linearGradient id='sea' x1='0' y1='0' x2='0' y2='1'>
      <stop offset='0' stop-color='#0A1420'/><stop offset='1' stop-color='#0F1E2C'/>
    </linearGradient>
  </defs>
  <rect width='${W}' height='${H}' fill='url(#sea)'/>
  ${grat.join('')}
  <path d='${landSvg}' fill='#1A2C3E' stroke='#2B4258' stroke-width='0.7' opacity='0.9' fill-rule='evenodd'/>
  ${labels.join('')}
</svg>`);

// ---------------- open a game page, with the map CSS injected ----------------
const browser = await chromium.launch({ executablePath: chromiumPath(), args: ['--no-sandbox'] });
const vp = { width: W, height: H };
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
const url = 'file://' + resolve(ROOT, 'divide-and-conquer.html');
async function newPage(){
  const page = await ctx.newPage();
  await page.addInitScript(() => { const s = 1234; let x = s; Math.random = () => { x = (x * 1664525 + 1013904223) >>> 0; return x/0x100000000; }; });
  await page.goto(url);
  await page.waitForFunction(()=>window.newGame, { timeout: 30000 });
  return page;
}

// Title Option C with the real Indo-Pacific map behind
async function shotTitleCreal(){
  const page = await newPage();
  await page.waitForTimeout(500);
  await page.addStyleTag({ content: `
    #brief{ background:
      linear-gradient(to right, rgba(8,13,20,0.82) 0%, rgba(8,13,20,0.55) 50%, rgba(8,13,20,0.82) 100%),
      url("data:image/svg+xml;utf8,${MAP_SVG}") no-repeat center/cover !important;
    }
    #brief .wrap{max-width:1800px !important; padding:0 60px !important;}
    #brief h1{font-size:76px !important; text-align:center; margin:120px 0 20px !important; letter-spacing:-0.025em;}
    #brief h1 em{font-size:18px !important; letter-spacing:.3em; text-align:center;}
    #brief p.lede{text-align:center; font-size:17px !important; color:#D2DBE4 !important; max-width:860px; margin:0 auto 36px !important;}
    #bp-home > h2{text-align:center; font-size:13px !important; letter-spacing:.18em; margin:24px 0 10px !important;}
    #bp-home .sidepick.teams{grid-template-columns:repeat(3,1fr) !important; gap:14px !important; max-width:1100px; margin:0 auto !important;}
    #bp-home .sidepick:not(.teams){grid-template-columns:repeat(2,1fr) !important; gap:14px !important; max-width:900px; margin:0 auto !important;}
    #bp-home .introtext{max-width:1100px; margin:40px auto 0; columns:2; column-gap:40px;}
    #brief .side{padding:16px 18px !important;}
  `});
  await page.waitForTimeout(400);
  await page.screenshot({ path: resolve(OUT, 'title-opt-c-real-map.png') });
  await page.close();
  console.log('  wrote title-opt-c-real-map.png');
}

// ---------------- in-game: B12 crowded ----------------
async function openB12(page){
  await page.evaluate(() => {
    newGame({ seed: 1 }); levelStart('B12');
    for(const id of ['brief','debrief','night','objstart','armory','start']){ const e = document.getElementById(id); if(e) e.classList.add('hidden'); }
    for(let i = 0; i < 90*60; i++) step(0.02);        // 90 game-minutes in; raids launched, fleets closing
    S.paused = true;
    hud(); draw();
  });
  await page.waitForTimeout(200);
}

// Pan to where most Blue units are (the median x,y of your alive own-side forces)
async function centerOnBlue(page, zoomMul){
  await page.evaluate((zm) => {
    const mine = S.units.filter(u=>u.alive && u.side==='blue');
    if(!mine.length) return;
    const xs = mine.map(u=>u.x).sort((a,b)=>a-b), ys = mine.map(u=>u.y).sort((a,b)=>a-b);
    const mx = xs[Math.floor(xs.length/2)], my = ys[Math.floor(ys.length/2)];
    cam.k = Math.min(zoomRange()[1] * zm, 25);
    cam.x = cw/2 - mx*cam.k; cam.y = ch/2 - my*cam.k; cam.user = true;
    draw();
  }, zoomMul);
}

// B12 current (what's there now): fit zoom, no overrides
async function shotB12Current(){
  const page = await newPage();
  await openB12(page);
  await page.evaluate(() => { fitCam(); draw(); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, 'zoom-b12-current-fit.png') });
  await page.close();
  console.log('  wrote zoom-b12-current-fit.png');
}

// B12 at today's max zoom (so the user sees what they get today when they pinch in)
async function shotB12CurrentMax(){
  const page = await newPage();
  await openB12(page);
  await centerOnBlue(page, 1);
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, 'zoom-b12-current-max.png') });
  await page.close();
  console.log('  wrote zoom-b12-current-max.png');
}

// Option A: raise the zoom ceiling 3× and zoom in on the Blue centre; drawings replace shapes
async function shotB12OptA(){
  const page = await newPage();
  await openB12(page);
  await page.evaluate(() => {
    const orig = window.zoomRange;
    window.zoomRange = function(){ const b = orig(); return [b[0], b[1] * 3]; };
  });
  await centerOnBlue(page, 3);
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, 'zoom-b12-opt-a.png') });
  await page.close();
  console.log('  wrote zoom-b12-opt-a.png');
}
// Option A but at a milder 1.6× in, showing the whole engagement
async function shotB12OptAwide(){
  const page = await newPage();
  await openB12(page);
  await page.evaluate(() => {
    const orig = window.zoomRange;
    window.zoomRange = function(){ const b = orig(); return [b[0], b[1] * 3]; };
  });
  await centerOnBlue(page, 1.6);
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, 'zoom-b12-opt-a-wide.png') });
  await page.close();
  console.log('  wrote zoom-b12-opt-a-wide.png');
}

// Option C: floor the aircraft drawing size at 40 px; fit zoom (so you see the whole board with planes drawn)
async function shotB12OptC(){
  const page = await newPage();
  await openB12(page);
  await page.evaluate(() => {
    const natOf = window.airNat;
    window.airSc = function(u){
      const t = u && u.type || 'F22';
      const px = Math.max(airPx(t), 36);
      return px / natOf(t);
    };
    window.airShaped = function(){ return false; };    // never fall back to triangles: always draw the plan view
    fitCam(); draw();
  });
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, 'zoom-b12-opt-c.png') });
  await page.close();
  console.log('  wrote zoom-b12-opt-c.png');
}
// Option C at max zoom (so a cluster reads in detail)
async function shotB12OptCmax(){
  const page = await newPage();
  await openB12(page);
  await page.evaluate(() => {
    const natOf = window.airNat;
    window.airSc = function(u){
      const t = u && u.type || 'F22';
      const px = Math.max(airPx(t), 36);
      return px / natOf(t);
    };
    window.airShaped = function(){ return false; };
  });
  await centerOnBlue(page, 1);
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, 'zoom-b12-opt-c-max.png') });
  await page.close();
  console.log('  wrote zoom-b12-opt-c-max.png');
}

// A+C combo: higher ceiling and the floor clamp. Pinched in close.
async function shotB12OptAC(){
  const page = await newPage();
  await openB12(page);
  await page.evaluate(() => {
    const orig = window.zoomRange;
    window.zoomRange = function(){ const b = orig(); return [b[0], b[1] * 3]; };
    const natOf = window.airNat;
    window.airSc = function(u){
      const t = u && u.type || 'F22';
      const px = Math.max(airPx(t), 36);
      return px / natOf(t);
    };
    window.airShaped = function(){ return false; };
  });
  await centerOnBlue(page, 2.5);
  await page.waitForTimeout(200);
  await page.screenshot({ path: resolve(OUT, 'zoom-b12-opt-ac.png') });
  await page.close();
  console.log('  wrote zoom-b12-opt-ac.png');
}

console.log('Title option C with real Indo-Pacific coastlines...');
await shotTitleCreal();
console.log('B12 crowded, zoom options...');
await shotB12Current();
await shotB12CurrentMax();
await shotB12OptA();
await shotB12OptAwide();
await shotB12OptC();
await shotB12OptCmax();
await shotB12OptAC();

await browser.close();
console.log('Done.');
