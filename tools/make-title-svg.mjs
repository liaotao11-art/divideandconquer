// Build a compact SVG of the Pacific-wide coastline (Asia on the left, Americas on the right) for the title page.
// Reads Natural Earth 1:110m land polygons, simplifies them (every 2nd point, dropped under a small area), and
// writes an inline SVG path that fits in a 2400x900 viewBox.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(readFileSync(resolve(ROOT, 'tools/data/ne_110m_land.json'), 'utf8'));
const LON0 = 70, LON1 = 300, LAT0 = -55, LAT1 = 70;              // Pacific-wide: Asia at 70°E, Americas at 300°E (-60°W)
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
    if(shoelace(proj) < 200) continue;                            // drop specks
    const step = Math.max(1, Math.floor(proj.length / 240));      // ~ at most 240 points a ring
    const kept = []; for(let i=0;i<proj.length;i+=step) kept.push(proj[i]);
    parts.push('M' + kept.map(([x,y]) => `${x.toFixed(0)},${y.toFixed(0)}`).join('L') + 'Z');
  }
}
const d = parts.join(' ');
const out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><path d="${d}" fill="#1e2a3a" opacity="0.55"/></svg>`;
writeFileSync(resolve(ROOT, 'tools/data/title-pacific.svg'), out);
console.log('wrote', 'tools/data/title-pacific.svg', out.length, 'bytes');
