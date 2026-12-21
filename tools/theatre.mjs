// Builds the land of the new theatres from Natural Earth (public domain) and writes it into divide-and-conquer.html between
// the THEATRE-LAND markers, as the global THEATRE_LAND. Each theatre has its own projection, so that a nautical mile is a
// nautical mile however far north it is: y = y0 + (lat1 - lat) x 60 and x = x0 + (lon - lon0) x 60 x cos(the box's middle
// latitude). Its world coordinates sit far from every other theatre's, so no land overlaps.
//
//   node tools/theatre.mjs [--src DIR]
//
// DIR holds ne_10m_land.geojson and ne_10m_minor_islands.geojson; without --src they are downloaded with curl into
// tools/.ne-cache (not committed). Only the polygons are read from them.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GAME = resolve(ROOT, 'divide-and-conquer.html');
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const FILES = ['ne_10m_land.geojson', 'ne_10m_minor_islands.geojson'];

// The theatres. box: the battle's longitudes and latitudes (east positive; past 180 written as more than 180). The land is
// kept out to `margin` degrees past the box, for the chart that runs on past it. tag: who owns a polygon, by its longitude.
export const THEATRES = {
  northpac: { name: 'North Pacific', lon: [165, 180], lat: [48, 56], x0: 3000, y0: -1500, margin: [6, 3],
              tag: lon => lon < 170 ? 'ru' : 'us' },        // the Commander Islands and Kamchatka are Russia's; the Aleutians America's
  // the Yellow Sea: the Shandong and Liaodong peninsulas, Bohai Bay's mouth and Korea's west coast
  yellow:   { name: 'Yellow Sea', lon: [118, 127], lat: [32.5, 40.5], x0: 3000, y0: -3000, margin: [4, 2],
              tag: (lon, lat) => lon < 124 || (lat > 39.9 && lon < 124.4) ? 'cn' : 'kr' },   // China west of about 124°E; Korea east
  // the Philippine Sea and the Mariana Islands: Guam, Rota, Tinian and Saipan, with the Mariana Trench to their east
  philsea:  { name: 'Philippine Sea and Guam', lon: [139, 150], lat: [9, 19], x0: 5000, y0: 1500, margin: [4, 2],
              tag: (lon, lat) => lon > 143 ? 'us' : 'fm' },  // Guam and the Northern Marianas are American; Yap and Ulithi, Micronesia's
  // the Coral Sea: Darwin, Timor Sea, northern Australia
  coral:    { name: 'Coral Sea', lon: [125, 136], lat: [-18, -7], x0: 7000, y0: 1500, margin: [4, 2],
              tag: (lon, lat) => lat < -11 ? 'au' : 'tl' },   // Australia south of about 11°S; Timor-Leste north
  // the Indian Ocean: Diego Garcia
  indian:   { name: 'Indian Ocean', lon: [69, 80], lat: [-10, 0], x0: 7000, y0: -1500, margin: [4, 2],
              tag: () => 'uk' },                                // Diego Garcia is British Indian Ocean Territory
  // the Strait of Malacca: Andaman Sea to the South China Sea entrance
  malacca:  { name: 'Strait of Malacca', lon: [95, 106], lat: [-1, 8], x0: 9000, y0: 1500, margin: [4, 2],
              tag: (lon, lat) => lon < 100 ? 'mm' : lat > 4 ? 'my' : 'id' },  // Myanmar west of 100°E; Malaysia north of 4°N; Indonesia south
  // the Horn of Africa and the Red Sea: Djibouti, Bab-el-Mandeb
  horn:     { name: 'Horn of Africa', lon: [41, 52], lat: [9, 17], x0: 9000, y0: -1500, margin: [4, 2],
              tag: (lon, lat) => lon < 44 ? 'dj' : lat < 12 ? 'so' : 'ye' },  // Djibouti west of 44°E; Somalia south of 12°N; Yemen north
  // Panama and the Caribbean: the canal, both locks
  panama:   { name: 'Panama and the Caribbean', lon: [-83, -72], lat: [6, 14], x0: 11000, y0: 1500, margin: [4, 2],
              tag: (lon, lat) => lon > -78 ? 'co' : lat > 10 ? 'cr' : 'pa' },  // Colombia east of 78°W; Costa Rica north of 10°N; Panama otherwise
  // the Southern Ocean: south of Australia
  'socean': { name: 'Southern Ocean', lon: [110, 121], lat: [-50, -40], x0: 11000, y0: -1500, margin: [4, 2],
              tag: () => 'au' },                                                // open ocean, nearest sovereign is Australia
  // the Eastern Pacific: San Diego to open ocean
  'e-pacific': { name: 'Eastern Pacific', lon: [-125, -114], lat: [28, 36], x0: 13000, y0: 1500, margin: [4, 2],
                 tag: (lon, lat) => lon > -121 ? 'us' : 'mx' },               // US east of 121°W; Mexico west
  // the Central Pacific: west of Hawaii
  'c-pacific': { name: 'Central Pacific', lon: [-165, -154], lat: [16, 24], x0: 13000, y0: -1500, margin: [4, 2],
                 tag: () => 'us' },                                            // Hawaiian Islands are US
  // the South Pacific: atoll anchorages
  's-pacific': { name: 'South Pacific', lon: [-170, -159], lat: [-18, -10], x0: 15000, y0: 1500, margin: [4, 2],
                 tag: (lon, lat) => lon < -168 ? 'to' : 'ws' },               // Tonga west of 168°W; Samoa east
  // the Arctic at the Bering Strait: Chukotka to western Alaska, with the antimeridian running through the middle.
  // Longitudes are written unwrapped (past 180): the western (Russian) coast sits around 173-180 and the eastern
  // (Alaskan) coast runs from ~187 (= -173) to ~200 (= -160). The shift logic in build() picks each ring up into this
  // range, so the two coasts meet without a seam at 180. Kotzebue Sound (Blue's rear) is at about 197.4 unwrapped.
  arctic:   { name: 'Arctic and the Bering Strait', lon: [173, 200], lat: [63, 70], x0: 15000, y0: -1500, margin: [4, 2],
              // St Lawrence Island (American) sits at about 188-192 unwrapped, 63-63.8°N: the latitude clause keeps
              // it out of the Russian half. Russia west of about 191 unwrapped, except the island.
              tag: (lon, lat) => (lon > 187.5 && lon < 192 && lat < 64.0) ? 'us' : lon < 191 ? 'ru' : 'us',
              // Pack ice is a constructed placeholder (Natural Earth has no sea-ice layer; NSIDC not on the allowlist).
              // The outline's cited source puts late-July ice north of 70°N around Alaska, but the box tops out at 70°,
              // so the approved plan's ~67°N edge is what puts ice on the map, as a band leaving open water both south
              // (for Red and Blue's ships) and north (where the Grey Team falls back on the ice edge).
              // One closed ring in [lon, lat]: the northern edge first, right-to-left along the map's top, then the
              // southern edge, left-to-right, with irregular wave-like serrations.
              ice: [[
                [173, 69.2], [176, 69.4], [179, 69.1], [182, 69.5], [185, 69.2], [188, 69.4],
                [191, 69.0], [194, 69.3], [197, 69.1], [200, 69.4],
                [200, 67.4], [197, 67.6], [194, 67.3], [191, 67.7], [188, 67.2], [185, 67.5],
                [182, 67.3], [179, 67.6], [176, 67.4], [173, 67.7]
              ]] },
};
const TOL = 0.4;           // nm: the simplified coast stays within this of the real one
const MIN_AREA = 0.15;     // square nm: smaller rocks are left out

function args() {
  const a = process.argv.slice(2), i = a.indexOf('--src');
  return { src: i >= 0 ? resolve(a[i + 1]) : null };
}
function source(src) {
  const dir = src || resolve(ROOT, 'tools/.ne-cache');
  mkdirSync(dir, { recursive: true });
  for (const f of FILES) {
    const p = resolve(dir, f);
    if (!existsSync(p)) { console.log('downloading ' + f); execFileSync('curl', ['-sSf', '-o', p, NE + f]); }
  }
  return FILES.map(f => JSON.parse(readFileSync(resolve(dir, f), 'utf8')));
}
// every outer ring of every polygon, in degrees
function rings(fc) {
  const out = [];
  for (const ft of fc.features) {
    const g = ft.geometry; if (!g) continue;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const p of polys) out.push(p[0]);
  }
  return out;
}
// Sutherland-Hodgman, against one edge at a time
function clip(ring, x0, y0, x1, y1) {
  const edges = [[p => p[0] >= x0, (a, b) => cut(a, b, 0, x0)], [p => p[0] <= x1, (a, b) => cut(a, b, 0, x1)],
                 [p => p[1] >= y0, (a, b) => cut(a, b, 1, y0)], [p => p[1] <= y1, (a, b) => cut(a, b, 1, y1)]];
  let r = ring;
  for (const [inside, x] of edges) {
    const o = [];
    for (let i = 0; i < r.length; i++) {
      const a = r[(i + r.length - 1) % r.length], b = r[i];
      if (inside(b)) { if (!inside(a)) o.push(x(a, b)); o.push(b); } else if (inside(a)) o.push(x(a, b));
    }
    r = o; if (!r.length) break;
  }
  return r;
}
function cut(a, b, k, v) { const t = (v - a[k]) / (b[k] - a[k]); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
function area(r) { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; }
// Douglas-Peucker on a closed ring
function simplify(r, tol) {
  if (r.length < 5) return r;
  const keep = new Uint8Array(r.length); keep[0] = 1;
  // split the ring at its far point from the first, so each half is an open line
  let far = 0, fd = -1; for (let i = 1; i < r.length; i++) { const d = Math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1]); if (d > fd) { fd = d; far = i; } }
  keep[far] = 1;
  const seg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; if (!L) return Math.hypot(p[0] - a[0], p[1] - a[1]);
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const st = [[0, far], [far, r.length]];
  while (st.length) {
    const [i, j] = st.pop(), b = r[j % r.length]; let m = -1, md = tol;
    for (let k = i + 1; k < j; k++) { const d = seg(r[k], r[i], b); if (d > md) { md = d; m = k; } }
    if (m >= 0) { keep[m] = 1; st.push([i, m], [m, j]); }
  }
  return r.filter((_, i) => keep[i]);
}
export function build(id, fcs) {
  const T = THEATRES[id], lat0 = (T.lat[0] + T.lat[1]) / 2, kx = 60 * Math.cos(lat0 * Math.PI / 180);
  const L0 = T.lon[0] - T.margin[0], L1 = T.lon[1] + T.margin[0], A0 = T.lat[0] - T.margin[1], A1 = T.lat[1] + T.margin[1];
  const proj = { lon0: T.lon[0], lat1: T.lat[1], x0: T.x0, y0: T.y0, kx: Math.round(kx * 1e4) / 1e4 };
  const P = ([lon, lat]) => [T.x0 + (lon - T.lon[0]) * kx, T.y0 + (T.lat[1] - lat) * 60];
  const land = []; const seen = new Set();
  for (const fc of fcs) for (const ring0 of rings(fc)) {
    // a ring west of 180 is taken as it is, one east of it (negative longitudes) moved on by 360
    for (const shift of [0, 360]) {
      const ring = ring0.map(([lon, lat]) => [lon + shift, lat]);
      let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
      for (const [x, y] of ring) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
      if (bx1 < L0 || bx0 > L1 || by1 < A0 || by0 > A1) continue;
      const c = clip(ring, L0, A0, L1, A1); if (c.length < 3) continue;
      const midLon = c.reduce((s, p) => s + p[0], 0) / c.length, midLat = c.reduce((s, p) => s + p[1], 0) / c.length;
      const q = simplify(c.map(P), TOL).map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
      if (q.length < 3 || area(q) < MIN_AREA) continue;
      const key = q.map(p => p.join(',')).join(';'); if (seen.has(key)) continue; seen.add(key);   // the two files share some islands
      land.push({ tag: T.tag(midLon, midLat), p: q.flat() });
    }
  }
  const box = [T.x0, T.y0, Math.round(T.x0 + (T.lon[1] - T.lon[0]) * kx), T.y0 + (T.lat[1] - T.lat[0]) * 60];
  const ice = (T.ice || []).map(ring => {
    const q = ring.map(P).map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
    return { p: q.flat() };
  });
  const out = { name: T.name, proj, box, land };
  if (ice.length) out.ice = ice;
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const fcs = source(args().src), out = {};
  for (const id in THEATRES) { out[id] = build(id, fcs); console.log(`${id}: ${out[id].land.length} polygons, ${out[id].land.reduce((s, o) => s + o.p.length / 2, 0)} points, box ${out[id].box}`); }
  const body = '// Built by tools/theatre.mjs from Natural Earth 1:10m land and minor islands (public domain). Do not edit by hand.\n'
    + 'const THEATRE_LAND = {\n' + Object.entries(out).map(([id, t]) => {
        const head = `  ${id.includes('-') ? JSON.stringify(id) : id}:{name:${JSON.stringify(t.name)}, proj:${JSON.stringify(t.proj)}, box:${JSON.stringify(t.box)}, land:[\n`;
        const landLines = t.land.map(o => `    {tag:'${o.tag}', p:[${o.p.join(',')}]}`).join(',\n');
        const iceOut = t.ice ? ',\n    ice:[\n' + t.ice.map(o => `      {p:[${o.p.join(',')}]}`).join(',\n') + ']' : '';
        return head + landLines + ']' + iceOut + '}';
      }).join(',\n') + '\n};\n';
  const html = readFileSync(GAME, 'utf8'), A = '/* THEATRE-LAND:BEGIN */', B = '/* THEATRE-LAND:END */';
  const i = html.indexOf(A), j = html.indexOf(B);
  if (i < 0 || j < i) { console.error('The THEATRE-LAND markers are not in the game file.'); process.exit(1); }
  writeFileSync(GAME, html.slice(0, i + A.length) + '\n' + body + html.slice(j));
  console.log('written into divide-and-conquer.html');
}
