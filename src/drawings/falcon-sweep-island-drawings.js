{\rtf1\ansi\ansicpg1252\cocoartf2870
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fmodern\fcharset0 Courier;}
{\colortbl;\red255\green255\blue255;\red0\green0\blue0;}
{\*\expandedcolortbl;;\cssrgb\c0\c0\c0;}
\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\deftab720
\pard\pardeftab720\partightenfactor0

\f0\fs26 \cf0 \expnd0\expndtw0\kerning0
\outl0\strokewidth0 \strokec2 // ===== The island's radars and point defences =====\
// Drawn from the photographs Ted supplied on 1 November 2026, in profile like the island's launchers: the\
// ground at 4.5, nose (or gun, or array face) to the left, about half a metre to a unit for the vehicles.\
// They use the launchers' helpers (gRect, gPoly, gSeg, gWheel, g8x8Cab, g8x8Jack, shadeHex).\
\
// a run of small squares in two shades and a brown, laid over a box: the island's digital camouflage\
function gPixCamo(c, sc, x0, y0, x1, y1, seed, d)\{\
  if(sc <= 0.7) return;\
  d = d || 0.42;\
  let s = seed >>> 0;\
  const rnd = ()=>\{ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s/4294967296; \};\
  const cols = [shadeHex(c, 0.55), 'rgba(112,88,56,.62)', shadeHex(c, 1.12)];\
  for(let y = y0; y < y1 - 0.01; y += d) for(let x = x0; x < x1 - 0.01; x += d)\{\
    const r = rnd(); if(r > 0.46) continue;\
    ctx.fillStyle = cols[Math.floor(r/0.46*3) % 3];\
    gRect(x, y, Math.min(x1, x + d), Math.min(y1, y + d));\
  \}\
\}\
\
// Leshan: the early-warning radar on top of its mountain, an AN/FPS-115 PAVE PAWS like the one at Cape Cod\
// in the photograph. The tall building with its array face tilted back 20 degrees and the great circle of\
// the array on it, the edge of the building beyond it; the low technical building to its left with the\
// fuel tank behind; a mast and a lamp post, and the fence round the site. A site, not a vehicle: about\
// 2.2 m to a unit, so the face is some 31 m high and the array 22 m across.\
function drawLeshan(c, sc, u)\{\
  const dk = shadeHex(c, 0.42), ln = shadeHex(c, 0.5), lt = shadeHex(c, 1.2);\
  // the fuel tank, behind the technical building\
  ctx.fillStyle = shadeHex(c, 0.92); gRect(-13.6, -2.4, -10.8, 4.5);\
  ctx.fillStyle = shadeHex(c, 1.05); ctx.beginPath(); ctx.ellipse(-12.2, -2.4, 1.4, 0.32, 0, 0, Math.PI*2); ctx.fill();\
  if(sc > 0.6)\{ ctx.strokeStyle = shadeHex(c, 0.7); for(const y of [-0.6, 1.2, 3.0]) gSeg(-13.6, y, -10.8, y, 0.08); \}\
  // the technical building: flat-roofed, a plant room on its roof, windows along it, a roller door\
  ctx.fillStyle = shadeHex(c, 1.02); gRect(-15.2, -0.5, -3.4, 4.5);\
  ctx.fillStyle = shadeHex(c, 0.86); gRect(-15.4, -0.8, -3.2, -0.5);          // the parapet\
  ctx.fillStyle = shadeHex(c, 0.92); gRect(-9.2, -1.9, -5.6, -0.8);           // the plant room\
  if(sc > 0.6)\{\
    ctx.fillStyle = 'rgba(14,44,56,.85)';\
    for(let x = -14.6; x < -9.6; x += 1.1) gRect(x, 0.5, x + 0.6, 1.1);\
    for(let x = -9.0; x < -4.0; x += 1.1) gRect(x, 0.5, x + 0.6, 1.1);\
    ctx.fillStyle = shadeHex(c, 0.62); gRect(-8.2, 2.1, -6.0, 4.5);           // the roller door\
    ctx.fillStyle = shadeHex(c, 0.5); gRect(-12.9, 2.6, -12.0, 4.5);           // a door\
    if(sc > 0.9)\{ ctx.strokeStyle = shadeHex(c, 0.5); for(let y = 2.4; y < 4.4; y += 0.32) gSeg(-8.2, y, -6.0, y, 0.05); \}\
  \}\
  // the building beyond the face, its edge turned away from us, a shade darker\
  ctx.fillStyle = shadeHex(c, 0.78);\
  gPoly([[11.0,4.5],[12.4,4.5],[12.4,-3.4],[9.2,-9.7],[8.4,-9.3],[11.0,-4.2]]);\
  // the roof, seen just from above\
  ctx.fillStyle = shadeHex(c, 0.95); gPoly([[-0.4,-9.3],[8.4,-9.3],[9.2,-9.7],[0.3,-9.7]]);\
  // the array face\
  ctx.fillStyle = lt; gPoly([[-3.0,4.5],[11.0,4.5],[11.0,-4.2],[8.4,-9.3],[-0.4,-9.3],[-3.0,-4.2]]);\
  // the array: 22 m across, foreshortened a little by the tilt\
  const ax = 4.0, ay = -2.1, rx = 5.1, ry = 4.8;\
  ctx.fillStyle = shadeHex(c, 0.88); ctx.beginPath(); ctx.ellipse(ax, ay, rx, ry, 0, 0, Math.PI*2); ctx.fill();\
  if(sc > 0.55)\{\
    ctx.save(); ctx.beginPath(); ctx.ellipse(ax, ay, rx, ry, 0, 0, Math.PI*2); ctx.clip();\
    ctx.strokeStyle = shadeHex(c, 0.72); ctx.lineWidth = sc > 1 ? 0.05 : 0.08;\
    const step = sc > 1 ? 0.42 : 0.84;\
    ctx.beginPath();\
    for(let x = ax - rx; x <= ax + rx; x += step)\{ ctx.moveTo(x, ay - ry); ctx.lineTo(x, ay + ry); \}\
    for(let y = ay - ry; y <= ay + ry; y += step)\{ ctx.moveTo(ax - rx, y); ctx.lineTo(ax + rx, y); \}\
    ctx.stroke(); ctx.restore();\
    ctx.strokeStyle = shadeHex(c, 0.62); ctx.lineWidth = 0.14;\
    ctx.beginPath(); ctx.ellipse(ax, ay, rx, ry, 0, 0, Math.PI*2); ctx.stroke();\
  \}\
  if(sc > 0.6)\{\
    ctx.strokeStyle = shadeHex(c, 0.8); ctx.lineWidth = 0.07; ctx.beginPath();     // the cladding's seams\
    ctx.moveTo(-3.0, -4.2); ctx.lineTo(11.0, -4.2); ctx.moveTo(-3.0, 3.6); ctx.lineTo(11.0, 3.6); ctx.stroke();\
    ctx.fillStyle = shadeHex(c, 0.5); gRect(9.3, 2.4, 10.3, 4.5);               // a door at its foot\
  \}\
  // a mast beside it, and a lamp post\
  ctx.strokeStyle = dk; gSeg(14.6, 4.5, 14.6, -3.4, 0.2);\
  if(sc > 0.6)\{ gSeg(13.9, -2.6, 15.3, -2.6, 0.12); gSeg(14.1, -1.2, 15.1, -1.2, 0.1); gSeg(-2.2, 4.5, -2.2, -2.6, 0.12); ctx.fillStyle = ln; gRect(-2.6, -2.9, -1.8, -2.6); \}\
  // the fence round the site, in front of it all\
  ctx.strokeStyle = ln;\
  gSeg(-16.0, 3.55, 16.0, 3.55, 0.1);\
  if(sc > 0.5)\{ for(let x = -16.0; x <= 16.01; x += 1.6) gSeg(x, 3.3, x, 4.5, 0.12); gSeg(-16.0, 4.05, 16.0, 4.05, 0.05); \}\
\}\
\
// Land-based Phalanx: the Mk 15 mount as it stands ashore, from the photograph: the tan carriage with its\
// steps, doors and caution plate on the base plate; the white radome above it, the infrared camera on its\
// side; the gun cradle's open truss in front of it, the six barrels raised to the left with the perforated\
// clamp at the muzzle, and the drum magazine below the gun with the belt of rounds looping from it.\
// About 0.45 m to a unit: 4.7 m high to the top of the dome.\
function drawLPWS(c, sc, u)\{\
  const dk = shadeHex(c, 0.42), ln = shadeHex(c, 0.5), lt = shadeHex(c, 1.22);\
  ctx.fillStyle = dk; gRect(-4.8, 3.95, 4.8, 4.5);                            // the base plate\
  ctx.fillStyle = shadeHex(c, 0.6); gRect(-4.8, 3.85, 4.8, 4.0);\
  // the carriage\
  ctx.fillStyle = shadeHex(c, 0.86); gPoly([[-3.3,3.9],[3.7,3.9],[3.25,-0.15],[-2.75,-0.15]]);\
  if(sc > 0.6)\{\
    ctx.strokeStyle = ln; ctx.lineWidth = 0.08;\
    ctx.strokeRect(0.7, 0.35, 2.0, 1.65); ctx.strokeRect(0.9, 2.25, 1.75, 1.3);   // its doors\
    ctx.beginPath(); ctx.moveTo(1.9, 0.9); ctx.lineTo(1.9, 1.4); ctx.moveTo(1.5, 2.6); ctx.lineTo(2.1, 2.6); ctx.stroke();\
    for(const y of [0.55, 1.45, 2.35, 3.25])\{ ctx.strokeRect(-2.95 + (y - 0.55)*0.1, y, 0.65, 0.26); \}   // the steps\
    ctx.fillStyle = 'rgba(232,196,64,.92)'; gRect(-0.4, 3.0, 0.25, 3.5);          // the caution plate\
  \}\
  // the radome, its dome on top\
  ctx.fillStyle = lt; gRect(0.2, -5.0, 3.0, -0.15);\
  ctx.beginPath(); ctx.ellipse(1.6, -5.0, 1.4, 1.3, 0, Math.PI, 0); ctx.fill();\
  if(sc > 0.6)\{\
    ctx.strokeStyle = shadeHex(c, 0.8); ctx.lineWidth = 0.08; ctx.beginPath();\
    ctx.moveTo(0.2, -4.1); ctx.lineTo(3.0, -4.1); ctx.moveTo(2.7, -4.0); ctx.lineTo(2.7, -0.3); ctx.stroke();\
    if(sc > 0.9)\{ ctx.fillStyle = shadeHex(c, 0.8); for(let y = -3.8; y < -0.4; y += 0.45) gRect(2.62, y, 2.78, y + 0.12); \}   // the rivets\
  \}\
  // the infrared camera on its bracket, the lens forward, its electronics box below it\
  ctx.fillStyle = shadeHex(c, 1.1); gRect(1.0, -3.55, 3.3, -2.65); gRect(1.6, -2.45, 3.5, -1.55);\
  ctx.strokeStyle = shadeHex(c, 0.6); gSeg(2.9, -2.65, 2.9, -2.45, 0.14);\
  ctx.fillStyle = shadeHex(c, 0.45); ctx.beginPath(); ctx.arc(1.0, -3.1, 0.4, 0, Math.PI*2); ctx.fill();\
  if(sc > 0.6)\{ ctx.fillStyle = 'rgba(14,44,56,.95)'; ctx.beginPath(); ctx.arc(1.0, -3.1, 0.22, 0, Math.PI*2); ctx.fill(); \}\
  // the drum magazine below the gun, raised with it, and the belt looping from its front\
  const el = 0.38;                                                            // the gun's elevation, 22 degrees\
  ctx.save(); ctx.translate(-1.0, 1.55); ctx.rotate(el);\
  ctx.fillStyle = shadeHex(c, 0.74); ctx.beginPath(); ctx.ellipse(-1.75, 0, 0.32, 0.8, 0, 0, Math.PI*2); ctx.fill();\
  gRect(-1.75, -0.8, 1.6, 0.8);\
  ctx.fillStyle = shadeHex(c, 0.66); ctx.beginPath(); ctx.ellipse(-1.75, 0, 0.32, 0.8, 0, 0, Math.PI*2); ctx.fill();\
  if(sc > 0.6)\{ ctx.strokeStyle = shadeHex(c, 0.56); for(const x of [-0.7, 0.5]) gSeg(x, -0.8, x, 0.8, 0.07); \}\
  ctx.restore();\
  ctx.strokeStyle = shadeHex(c, 0.6); ctx.lineWidth = 0.34; ctx.lineCap = 'round';\
  ctx.beginPath(); ctx.moveTo(-2.75, 0.7); ctx.quadraticCurveTo(-3.4, 3.2, -1.6, 3.1); ctx.quadraticCurveTo(-0.7, 3.0, -0.4, 2.4); ctx.stroke();\
  if(sc > 0.8)\{ ctx.strokeStyle = shadeHex(c, 0.85); ctx.lineWidth = 0.1; ctx.setLineDash([0.08, 0.14]);\
    ctx.beginPath(); ctx.moveTo(-2.75, 0.7); ctx.quadraticCurveTo(-3.4, 3.2, -1.6, 3.1); ctx.quadraticCurveTo(-0.7, 3.0, -0.4, 2.4); ctx.stroke(); ctx.setLineDash([]); \}\
  ctx.lineCap = 'butt';\
  // the cradle's truss: a back plate, the frame and its diagonals\
  ctx.fillStyle = shadeHex(c, 0.66); gPoly([[-2.6,-1.75],[0.3,-1.75],[0.3,0.35],[-2.0,0.35]]);\
  if(sc > 0.5)\{\
    ctx.strokeStyle = shadeHex(c, 0.9); ctx.lineWidth = 0.2; ctx.lineJoin = 'round';\
    ctx.beginPath(); ctx.moveTo(-2.6, -1.75); ctx.lineTo(0.3, -1.75); ctx.lineTo(0.3, 0.35); ctx.lineTo(-2.0, 0.35); ctx.closePath();\
    ctx.moveTo(-2.6, -1.75); ctx.lineTo(-1.0, 0.35); ctx.moveTo(-1.0, -1.75); ctx.lineTo(0.3, -0.2); ctx.moveTo(-1.0, -1.75); ctx.lineTo(-2.3, -0.4); ctx.stroke();\
    ctx.lineJoin = 'miter';\
  \}\
  // the gun: six barrels raised to the left, a clamp halfway along and the perforated clamp at the muzzle\
  const bx = -2.3, by = -0.75, ca = Math.cos(el), sa = Math.sin(el), L = 4.9;\
  const at = t=>[bx - ca*L*t, by - sa*L*t];\
  ctx.strokeStyle = shadeHex(c, 0.45); ctx.lineCap = 'butt';\
  let p = at(-0.06), q = at(1); gSeg(p[0], p[1], q[0], q[1], 0.56);\
  ctx.strokeStyle = shadeHex(c, 0.36); p = at(0.82); q = at(1); gSeg(p[0], p[1], q[0], q[1], 0.82);\
  p = at(0.42); q = at(0.47); gSeg(p[0], p[1], q[0], q[1], 0.74);\
  ctx.fillStyle = shadeHex(c, 0.5); ctx.beginPath(); ctx.arc(bx + 0.15, by + 0.06, 0.62, 0, Math.PI*2); ctx.fill();   // the gun's housing in the cradle\
  if(sc > 0.8)\{ ctx.fillStyle = shadeHex(c, 0.75); for(const t of [0.86, 0.91, 0.96])\{ const [x, y] = at(t); ctx.beginPath(); ctx.arc(x, y, 0.09, 0, Math.PI*2); ctx.fill(); \} \}\
\}\
\
// Land Sea Oryx: the island's short-range missile on a truck, from the NCSIST video still: an 8x8 in digital\
// camouflage, the cab forward, an equipment box behind it, then the bed with its three boxes of electronics\
// and power and, on a turntable in the middle of them, the launcher standing tall between its side frames,\
// the infrared sensor at its top corner; jacks down behind the front axles and an outrigger at the back.\
function drawSeaOryxL(c, sc, u)\{\
  const dk = shadeHex(c, 0.42), ln = shadeHex(c, 0.5), glass = 'rgba(14,44,56,.92)';\
  ctx.fillStyle = dk; gRect(-9.9, 1.55, 9.7, 2.35); gRect(-10.6, 1.7, -9.85, 2.45);   // chassis, bumper\
  gRect(9.2, 1.7, 11.0, 2.0); gRect(10.55, 1.9, 10.85, 4.3); gRect(10.2, 4.25, 11.2, 4.5);   // the rear outrigger\
  g8x8Jack(-0.7, sc, c);\
  g8x8Cab(-10.5, -5.0, -2.3, glass, c, sc, false);\
  if(sc > 0.75)\{ ctx.strokeStyle = ln; gSeg(-5.6, -2.3, -5.6, -4.6, 0.5/sc); \}  // an aerial on the cab\
  ctx.fillStyle = shadeHex(c, 0.72); gRect(-4.9, -1.1, -2.1, 1.55);           // the equipment box behind the cab\
  ctx.fillStyle = shadeHex(c, 0.62); gRect(-4.6, -1.5, -2.6, -1.1);\
  if(sc > 0.7)\{ ctx.strokeStyle = ln; ctx.lineWidth = 0.4/sc; ctx.beginPath(); for(let y = -0.6; y < 1.3; y += 0.32)\{ ctx.moveTo(-4.4, y); ctx.lineTo(-3.0, y); \} ctx.stroke(); \}   // its louvres\
  ctx.fillStyle = shadeHex(c, 0.6); gRect(-2.1, 1.15, 9.7, 1.55);             // the bed\
  // the boxes on the bed\
  ctx.fillStyle = shadeHex(c, 0.76); gRect(0.0, -0.6, 3.0, 1.15); gRect(6.2, -0.7, 8.6, 1.15);\
  ctx.fillStyle = shadeHex(c, 0.7); gRect(3.0, -0.3, 6.2, 1.15);\
  // the launcher on its turntable: the side frames, the box of cells held up between them, the sensor\
  ctx.fillStyle = dk; gRect(2.8, -0.75, 6.6, -0.3);                           // the turntable\
  ctx.fillStyle = shadeHex(c, 0.66); gRect(3.3, -2.9, 6.1, -0.75);            // its pedestal\
  ctx.fillStyle = shadeHex(c, 0.56); gRect(2.5, -4.9, 3.05, -0.75); gRect(6.35, -4.9, 6.9, -0.75);   // the side frames\
  ctx.fillStyle = shadeHex(c, 0.82); gRect(2.85, -7.5, 6.55, -2.9);          // the box of cells\
  ctx.fillStyle = shadeHex(c, 0.92); gRect(2.85, -7.8, 6.55, -7.5);          // its lid\
  ctx.fillStyle = shadeHex(c, 0.7); gRect(2.45, -7.3, 2.9, -6.3);            // the infrared sensor\
  ctx.fillStyle = glass; gRect(2.33, -7.1, 2.5, -6.5);\
  ctx.fillStyle = shadeHex(c, 0.5); ctx.beginPath(); ctx.arc(2.78, -4.0, 0.22, 0, Math.PI*2); ctx.arc(6.62, -4.0, 0.22, 0, Math.PI*2); ctx.fill();   // the trunnions\
  if(sc > 0.7)\{ ctx.strokeStyle = ln; ctx.lineWidth = 0.4/sc; ctx.beginPath(); ctx.moveTo(2.85, -5.2); ctx.lineTo(6.55, -5.2); ctx.moveTo(4.7, -7.5); ctx.lineTo(4.7, -2.9); ctx.stroke(); \}\
  // the camouflage over it all\
  gPixCamo(c, sc, -4.9, -1.1, -2.1, 1.55, 11);\
  gPixCamo(c, sc, 2.85, -7.5, 6.55, -2.9, 23, 0.36);\
  gPixCamo(c, sc, 0.0, -0.6, 3.0, 1.15, 37); gPixCamo(c, sc, 6.2, -0.7, 8.6, 1.15, 41); gPixCamo(c, sc, 3.0, -0.3, 6.2, 1.15, 43);\
  gPixCamo(c, sc, -10.3, 0.15, -5.1, 1.9, 53);\
  for(const x of [-8.3, -6.1, 4.3, 6.5]) gWheel(x, 3.2, 1.3, c, sc);\
\}\
\
// Tien Kung III's battery radar, from the render supplied (most reports call the TK-III's mobile radar the\
// Chang-Shan): a 6x6 with a tall forward-control cab, the national roundel on its door, an equipment box\
// behind it; on the bed the radar's base and, standing on it, the big planar array of horizontal rows, a\
// bar across its top with two whips rising from it and a brace behind it.\
function drawTK3Radar(c, sc, u)\{\
  const dk = shadeHex(c, 0.42), ln = shadeHex(c, 0.5), glass = 'rgba(14,44,56,.92)';\
  if(sc > 0.6)\{ ctx.strokeStyle = ln; gSeg(2.6, -8.3, 2.6, -13.6, 0.6/sc); gSeg(5.9, -8.3, 5.9, -13.6, 0.6/sc); \}   // the whips\
  ctx.fillStyle = dk; gRect(-9.8, 1.55, 8.9, 2.4); gRect(-10.25, 1.7, -9.75, 2.5);    // chassis, bumper\
  // the cab\
  ctx.fillStyle = shadeHex(c, 0.82);\
  gPoly([[-10.2,2.3],[-10.2,-1.6],[-9.85,-2.7],[-5.3,-2.7],[-5.3,2.3]]);\
  ctx.fillStyle = shadeHex(c, 0.68); gRect(-10.0, -3.0, -5.4, -2.7);          // its roof\
  ctx.fillStyle = glass; gPoly([[-9.95,-1.6],[-9.7,-2.35],[-8.9,-2.35],[-8.9,-0.6],[-9.95,-0.6]]);\
  gRect(-7.0, -2.35, -5.65, -0.6);\
  if(sc > 0.8)\{\
    ctx.strokeStyle = ln; ctx.lineWidth = 0.45/sc; ctx.beginPath(); ctx.moveTo(-7.25, -2.5); ctx.lineTo(-7.25, 2.1); ctx.stroke();\
    ctx.fillStyle = 'rgba(40,70,140,.95)'; ctx.beginPath(); ctx.arc(-6.3, 0.55, 0.42, 0, Math.PI*2); ctx.fill();   // the roundel\
    ctx.fillStyle = 'rgba(240,240,240,.95)'; ctx.beginPath(); ctx.arc(-6.3, 0.55, 0.2, 0, Math.PI*2); ctx.fill();\
  \}\
  ctx.fillStyle = shadeHex(c, 0.72); gRect(-5.2, -0.9, -3.2, 1.55);           // the equipment box\
  ctx.fillStyle = shadeHex(c, 0.6); gRect(-3.2, 1.15, 8.9, 1.55);             // the bed\
  // the radar's base on the bed, and the brace behind the array\
  ctx.fillStyle = shadeHex(c, 0.7); gRect(0.4, -0.5, 6.6, 1.15);\
  ctx.fillStyle = shadeHex(c, 0.6); gRect(1.0, -1.1, 6.0, -0.5);\
  ctx.strokeStyle = dk; gSeg(7.25, -0.6, 8.0, 1.15, 0.22);\
  // the array: rows of horizontal elements between two uprights, standing up from its base\
  const x0 = -0.5, x1 = 7.5, y0 = -8.0, y1 = -1.1;\
  ctx.fillStyle = shadeHex(c, 0.58); gRect(x0, y0, x1, y1);\
  ctx.fillStyle = shadeHex(c, 0.78); gRect(x0 + 0.5, y0 + 0.1, x1 - 0.5, y1 - 0.1);\
  ctx.strokeStyle = shadeHex(c, 0.5);\
  const rows = sc > 0.9 ? 0.24 : sc > 0.5 ? 0.6 : 0;\
  if(rows)\{ ctx.lineWidth = sc > 0.9 ? 0.07 : 0.12; ctx.beginPath(); for(let y = y0 + 0.25; y < y1 - 0.1; y += rows)\{ ctx.moveTo(x0, y); ctx.lineTo(x1, y); \} ctx.stroke(); \}\
  ctx.fillStyle = shadeHex(c, 0.5); gRect(x0, y0, x0 + 0.28, y1); gRect(x1 - 0.28, y0, x1, y1);   // the uprights\
  ctx.fillStyle = shadeHex(c, 0.7); gRect(0.2, -8.6, 6.9, -8.0);              // the bar across the top\
  if(sc > 0.7)\{ ctx.strokeStyle = ln; ctx.lineWidth = 0.4/sc; ctx.beginPath(); for(const x of [1.6, 3.5, 5.4])\{ ctx.moveTo(x, -8.55); ctx.lineTo(x, -8.05); \} ctx.stroke(); \}\
  for(const x of [-6.6, 3.4, 6.2]) gWheel(x, 3.25, 1.25, c, sc);\
  if(sc > 0.7)\{ ctx.fillStyle = 'rgba(112,88,56,.6)'; gRect(-9.6, -0.2, -8.4, 0.9); gRect(-4.9, -0.4, -3.9, 0.6); gRect(1.2, -0.3, 2.6, 0.6); \}\
\}\
\
// Patriot's radar, the AN/MPQ-65, from the model supplied: the shelter on its trailer, the tandem axle under\
// its back end and an outrigger at each corner; the main array at the front, tilted back over the shelter,\
// its lower band of cooling panels, with the platform under it; on the roof the small array and a hatch\
// propped open; doors and a cabinet in the shelter's side.\
function drawMPQ65(c, sc, u)\{\
  const dk = shadeHex(c, 0.42), ln = shadeHex(c, 0.5);\
  // the far outriggers, a shade darker, behind\
  ctx.strokeStyle = shadeHex(c, 0.36); gSeg(-8.6, 2.0, -10.6, 4.2, 0.32); gSeg(6.6, 2.0, 8.4, 4.2, 0.32);\
  ctx.fillStyle = dk; gRect(-10.0, 1.7, 7.4, 2.3);                            // the trailer's frame\
  // the platform under the array, jutting forward\
  ctx.fillStyle = shadeHex(c, 0.7); gRect(5.2, 0.9, 11.2, 1.45); ctx.fillStyle = shadeHex(c, 0.55); gRect(10.8, 1.45, 11.2, 2.0);\
  ctx.strokeStyle = dk; gSeg(7.0, 1.45, 7.8, 2.4, 0.2); gSeg(9.4, 1.45, 8.8, 2.4, 0.2);\
  // the shelter\
  ctx.fillStyle = shadeHex(c, 0.82); gRect(-9.2, -3.4, 3.8, 1.7);\
  ctx.fillStyle = shadeHex(c, 0.7); gRect(-9.2, -3.7, 3.8, -3.4);\
  if(sc > 0.6)\{\
    ctx.strokeStyle = ln; ctx.lineWidth = 0.4/sc;\
    ctx.strokeRect(-8.2, -2.6, 2.0, 3.6); ctx.strokeRect(-6.1, -2.6, 2.0, 3.6); ctx.strokeRect(-3.4, -2.8, 1.8, 4.1); ctx.strokeRect(-1.2, -2.8, 1.8, 4.1);\
    ctx.beginPath(); ctx.moveTo(-8.2, -0.8); ctx.lineTo(-4.1, -0.8); ctx.moveTo(1.2, -3.4); ctx.lineTo(1.2, 1.7); ctx.stroke();\
  \}\
  // on the roof: the hatch propped open and the small array\
  ctx.fillStyle = shadeHex(c, 0.74); gPoly([[-7.6,-3.7],[-6.6,-3.7],[-5.5,-6.6],[-6.4,-6.9]]);\
  ctx.fillStyle = shadeHex(c, 0.66); gPoly([[-3.6,-3.7],[-0.6,-3.7],[-0.9,-5.9],[-3.3,-6.2]]);\
  // the main array, tilted back: its thick edge, its face and the lower band\
  const BL = [3.4,0.9], BR = [9.2,0.5], TR = [7.2,-8.2], TL = [1.6,-8.0];\
  const at = (a, b, t)=>[a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t];\
  ctx.fillStyle = shadeHex(c, 0.56); gPoly([[2.8,1.0], BL, TL, [1.0,-7.7]]);\
  ctx.fillStyle = shadeHex(c, 0.88); gPoly([BL, BR, TR, TL]);\
  const ml = at(BL, TL, 0.2), mr = at(BR, TR, 0.2);\
  ctx.fillStyle = shadeHex(c, 0.74); gPoly([BL, BR, mr, ml]);\
  if(sc > 0.6)\{\
    ctx.strokeStyle = shadeHex(c, 0.6); ctx.lineWidth = 0.4/sc; ctx.beginPath();\
    for(const s of [0.25, 0.5, 0.75])\{ const a = at(BL, BR, s), b = at(ml, mr, s); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); \}\
    const a2 = at(TL, TR, 0.06), b2 = at(BL, BR, 0.06), a3 = at(TL, TR, 0.94), b3 = at(BL, BR, 0.94);\
    ctx.moveTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.moveTo(a3[0], a3[1]); ctx.lineTo(b3[0], b3[1]); ctx.stroke();\
  \}\
  // the near outriggers and their feet, the axle's wheels\
  ctx.strokeStyle = dk; gSeg(-9.4, 2.0, -11.2, 4.25, 0.36); gSeg(4.6, 2.1, 6.0, 4.25, 0.36); gSeg(9.8, 1.6, 11.6, 4.25, 0.36);\
  ctx.fillStyle = dk; gRect(-11.8, 4.2, -10.6, 4.5); gRect(5.4, 4.2, 6.6, 4.5); gRect(11.0, 4.2, 12.2, 4.5);\
  gWheel(-7.4, 3.4, 1.1, c, sc); gWheel(-5.0, 3.4, 1.1, c, sc);\
\}\
}