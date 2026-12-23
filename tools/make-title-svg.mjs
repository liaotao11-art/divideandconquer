// Build a Pacific-wide coastline SVG in the game's own palette (preview only; not added to the title page).
// Ocean uses --plot (#070B11), land --panel/ink dim (#101822 fill, #243642 stroke) — the colours the
// game paints the mainland with. A 50 nm major grid is drawn in #1E303C so it reads like the in-game plot.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(readFileSync(resolve(ROOT, 'tools/data/ne_110m_land.json'), 'utf8'));
const LON0 = 70, LON1 = 300, LAT0 = -55, LAT1 = 70;
const W = 2400, H = 900;
const project = (lon, lat) => {
  let L = lon; if(L < LON0) L += 360;
  const x = (L - LON0) / (LON1 - LON0) * W;
  const y = (LAT1 - lat) / (LAT1 - LAT0) * H;
  return [x, y];
};
const shoelace = pts => { let a = 0; for(let i=0;i<pts.length;i++){ const [x1,y1] = pts[i], [x2,y2] = pts[(i+1)%pts.length]; a += x1*y2 - x2*y1; } return Math.abs(a)/2; };
const parts = [];
for(const f of raw.features){
  const rings = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for(const poly of rings){
    const outer = poly[0];
    const proj = outer.map(([lo, la]) => project(lo, la));
    if(shoelace(proj) < 200) continue;
    const step = Math.max(1, Math.floor(proj.length / 240));
    const kept = []; for(let i=0;i<proj.length;i+=step) kept.push(proj[i]);
    // split at the seam: any segment jumping more than half the width means the polygon wraps the dateline, so close one piece and start another
    const segs = [[]];
    for(const pt of kept){
      const cur = segs[segs.length-1];
      if(cur.length === 0){ cur.push(pt); continue; }
      const prev = cur[cur.length-1];
      if(Math.abs(pt[0] - prev[0]) > W*0.5) segs.push([pt]); else cur.push(pt);
    }
    for(const s of segs){
      if(s.length < 3) continue;
      parts.push('M' + s.map(([x,y]) => `${x.toFixed(0)},${y.toFixed(0)}`).join('L') + 'Z');
    }
  }
}
const d = parts.join(' ');
// a graticule line every ~15° so the plot looks charted
const grat = [];
for(let lon = Math.ceil(LON0/15)*15; lon <= LON1; lon += 15){ const x = (lon - LON0)/(LON1 - LON0) * W; grat.push(`M${x},0L${x},${H}`); }
for(let lat = Math.ceil(LAT0/15)*15; lat <= LAT1; lat += 15){ const y = (LAT1 - lat)/(LAT1 - LAT0) * H; grat.push(`M0,${y}L${W},${y}`); }
const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">\n`
  + `<rect width="${W}" height="${H}" fill="#070B11"/>\n`
  + `<path d="${grat.join(' ')}" stroke="#1E303C" stroke-width="1" fill="none"/>\n`
  + `<path d="${d}" fill="#101822" stroke="#243642" stroke-width="1.2"/>\n`
  + `</svg>`;
writeFileSync(resolve(ROOT, 'docs/mockups/title-pacific-theme.svg'), out);
console.log('wrote', 'docs/mockups/title-pacific-theme.svg', out.length, 'bytes');
