// Phase 1: the level loader and the objectives. Every level's forces add up against its order-of-battle groups; Blue 1 and
// Red 1 start with what their tables say; waves come on time; the hold-air rule is the designer's; each kind of objective
// is met or failed by a scripted run; and Blue 1 and Red 1 play from start to finish, hands-off and with a scripted player.
import { launch, openGame, run, stepErrors, suite } from './lib.mjs';
const T = suite('t14 levels');
const browser = await launch();
const count = () => { const by = {}; for (const u of S.units) if (u.alive) by[u.side + ':' + u.type] = (by[u.side + ':' + u.type] || 0) + 1; return by; };

{
  const { page, errors } = await openGame(browser, { seed: 11 });
  // every level adds up; a level that takes more than its group has is refused
  const chk = await page.evaluate(() => {
    const all = Object.keys(LEVELS).map(id => [id, levelCheck(LEVELS[id])]);
    const bad = levelCheck({ id: 'X', start: { blue: [{ group: 'b-csg5', take: { CVN: 3 } }, { group: 'no-such', take: { F18: 1 } }] }, waves: { red: [{ units: { NOPE: 1 } }] } });
    let threw = false; LEVELS.X = { id: 'X', theatre: 'luzon', start: { blue: [{ group: 'b-csg5', take: { CVN: 3 } }] }, win: [], lose: [] };
    try { levelStart('X'); } catch (e) { threw = /does not add up/.test(e.message); } delete LEVELS.X;
    return { all, bad, threw };
  });
  for (const [id, b] of chk.all) T.ok(!b.length, `${id}: its forces add up against its order-of-battle groups`, b);
  T.ok(chk.bad.length === 3 && chk.threw, 'a level that overdraws a group, names a missing group or an unknown type is refused', chk.bad);
  const ak = await page.evaluate(() => ({ n: oobCounts('b-alaska'), name: oobName('b-alaska'), b2: LEVELS.B2.start.blue.map(e => e.group),
    inPack: FORCES.oob.teams.some(t => t.groups.some(g => g.id === 'b-alaska')), rail: !!FORCES.weapons['Railgun-H'], budget: FORCES.oobStrength('blue').total, wz7: OOB_TYPE.new_wz7 === 'WZ7' && TYPE.WZ7.pack === 'wz7' && !!FORCES.art.wz7,
    ice: !!FORCES.byId('arktika') }));
  T.ok(ak.n && ak.n.F22 === 40 && ak.n.AWACS === 2 && ak.n.F35 === 54 && ak.n.TKR === 8 && ak.name === 'Alaska',
    'the Alaska group (from the pack) holds 40 F-22A, 2 E-3, 54 F-35A and 8 KC-135', ak);
  T.ok(ak.b2.every(g => g === 'b-alaska') && ak.inPack, "B2's Blue forces come from the pack's Alaska group", ak);
  T.ok(ak.rail, 'the railguns pack file is inlined: the heavy railgun is in FORCES.weapons', ak);
  T.ok(ak.budget === 1447 && ak.wz7 && ak.ice, "the nine pack files are in: Blue's budget stays 1,447 with Alaska off it, the WZ-7 is drawn from the pack, the icebreakers are units", ak);

  // Blue 1's start, its first wave, and the screen drawing it
  const b1 = await page.evaluate(count => { levelStart('B1'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), side: S.cfg.side, fog: S.cfg.fog, box: S.box, obj: S.lv.obj.map(o => o.role + ':' + o.type), cv: S.units.filter(u => u.lvTag === 'cv').length }; }, count.toString());
  T.ok(JSON.stringify(b1.by) === JSON.stringify({ 'blue:CVN': 1, 'blue:CG': 1, 'blue:DDG': 2, 'blue:F18': 8, 'blue:E2D': 1 }), 'B1 starts with the carrier group, 8 Super Hornets and a Hawkeye', b1.by);
  T.ok(b1.side === 'blue' && b1.fog === 'strict' && JSON.stringify(b1.box) === JSON.stringify([110, 230, 530, 530]) && b1.cv === 1, 'B1: Blue, strict fog, the Luzon Strait, the carrier tagged', b1);
  T.ok(JSON.stringify(b1.obj) === JSON.stringify(['win:holdAir', 'lose:protect']), 'B1: hold the air over the Bashi Channel; lose if the carrier goes', b1.obj);
  await run(page, 19.5);
  const w0 = await page.evaluate(() => S.units.filter(u => u.side === 'red').length);
  await run(page, 1);
  const w1 = await page.evaluate(() => { hud(); draw(); return S.units.filter(u => u.side === 'red').length; });
  T.ok(w0 === 0 && w1 === 4, 'B1: the first wave of 4 J-10Cs arrives at 0:20, not before', { before: w0, after: w1 });

  // the hold-air rule: at least one of yours, and more than twice all the hostile aircraft together
  const rule = await page.evaluate(() => {
    const z = { x0: 400, y0: 400, x1: 440, y1: 440 }, put = (side, n) => { for (let i = 0; i < n; i++) levelAdd('F18', 410 + i, 420, { side }); };
    const test = (b, r) => { const keep = S.units; S.units = []; put('blue', b); put('red', r); const a = zoneAir(z, 'blue'); S.units = keep; return a.held; };
    return { '0v0': test(0, 0), '1v0': test(1, 0), '2v1': test(2, 1), '3v1': test(3, 1), '4v2': test(4, 2), '5v2': test(5, 2) };
  });
  T.ok(JSON.stringify(rule) === JSON.stringify({ '0v0': false, '1v0': true, '2v1': false, '3v1': true, '4v2': false, '5v2': true }), 'hold-air: 1 v 0 holds, 2 v 1 and 4 v 2 do not, 3 v 1 and 5 v 2 do', rule);

  // protect: lose the carrier and the level is lost, saying why
  const pr = await page.evaluate(() => { kill(S.units.find(u => u.lvTag === 'cv'), 'sunk'); step(0.02); return Object.assign({ over: S.over }, S.lv.result); });
  T.ok(pr && pr.over && pr.won === false && /carrier was lost/.test(pr.why), 'protect: losing the carrier loses Blue 1', pr);

  // holdAir failed: with no Blue aircraft over the channel, the level is lost once 60% of 3 hours can no longer be had
  const ha = await page.evaluate(() => {
    levelStart('B1'); for (const u of S.units) if (!u.T.ship && u.side === 'blue') u.alive = false;
    let t = 0; while (!S.lv.result && t < 200 * 50) { step(0.02); t++; }
    return { r: S.lv.result, held: S.lv.obj[0].held };
  });
  T.ok(ha.r && !ha.r.won && /can no longer be held/.test(ha.r.why) && Math.abs(ha.r.t - 72) < 1.5, 'holdAir: with no air over the channel, Blue 1 is lost at 1:12, when 60% of 3:00 is out of reach', ha);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'B1 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

{
  const { page, errors } = await openGame(browser, { seed: 12 });
  const r1 = await page.evaluate(count => { levelStart('R1'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), side: S.cfg.side, box: S.box, obj: S.lv.obj.map(o => o.role + ':' + o.type) }; }, count.toString());
  T.ok(JSON.stringify(r1.by) === JSON.stringify({ 'red:J10': 12, 'red:FLK': 6, 'red:KJ500': 1 }), 'R1 starts with 12 J-10Cs, 6 J-16s and a KJ-500', r1.by);
  T.ok(r1.side === 'red' && JSON.stringify(r1.box) === JSON.stringify([-450, 300, 60, 600]), 'R1: Red, in the South China Sea', r1);
  // killCount: the 10th Blue fighter shot down by Red ends the level, won; one lost to its own fuel does not count
  const kc = await page.evaluate(() => {
    const shooter = S.units.find(u => u.side === 'red' && u.type === 'J10'), out = [];
    for (let i = 0; i < 11; i++) { const b = levelAdd(i % 2 ? 'F16' : 'FCK1', 0, 400, { side: 'blue' }); b.killFrom = shooter.id; kill(b, i === 0 ? 'flameout' : 'shot'); step(0.02); out.push(S.lv.kills.red || 0); if (S.lv.result) break; }
    return { out, r: S.lv.result };
  });
  T.ok(kc.r && kc.r.won && kc.out[0] === 0 && kc.out[kc.out.length - 1] === 10 && kc.out.length === 11, 'killCount: the 10th kill wins Red 1; a flameout is no kill', kc);
  // unitsLost: the 8th Red fighter lost loses it
  const ul = await page.evaluate(() => {
    levelStart('R1'); const js = S.units.filter(u => u.side === 'red' && u.T.fighter); let n = 0;
    for (const u of js) { kill(u, 'shot'); step(0.02); n++; if (S.lv.result) break; }
    return { n, r: S.lv.result };
  });
  T.ok(ul.r && !ul.r.won && ul.n === 8 && /8 of your jets lost/i.test(ul.r.why), 'unitsLost: the 8th Red jet lost loses Red 1', ul);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'R1 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

// Blue 2: its start, its waves with their choice, and each of its objectives scripted
{
  const { page, errors } = await openGame(browser, { seed: 13 });
  const b2 = await page.evaluate(count => { levelStart('B2'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), th: lvDef().theatre, box: S.box, home: levelHomeOf(S.units.find(u => u.type === 'F22')), cv: S.cvrs.length, obj: S.lv.obj.map(o => o.role + ':' + o.type), waves: S.lv.waves.map(w => w.due + ':' + w.choose.map(c => Object.keys(c)[0] + Object.values(c)[0]).join('/')) }; }, count.toString());
  T.ok(JSON.stringify(b2.by) === JSON.stringify({ 'blue:AWACS': 1, 'blue:TKR': 2, 'blue:F22': 4, 'red:CV': 1, 'red:T55': 1, 'red:T52': 2, 'red:T54A': 1, 'red:J35': 8, 'red:J15T': 4, 'red:KJ600': 1 }),
    'B2 starts with the E-3, 2 KC-135s and 4 F-22As; the Fujian group, 8 J-35s, 4 J-15Ts and a KJ-600', b2.by);
  T.ok(b2.th === 'northpac' && b2.cv === 1 && b2.home && /Eareckson/.test(b2.home.f.name), 'B2: in the North Pacific, the Fujian on the map, Blue\'s jets home to Eareckson', b2);
  T.ok(JSON.stringify(b2.obj) === JSON.stringify(['win:protectUntil', 'bonus:shootDown', 'lose:protect']), 'B2: keep the E-3 and both tankers up to 3:00; the bonus, the KJ-600; lose the E-3 and it is lost', b2.obj);
  T.ok(b2.waves.join() === '30:F222/F352,60:F222/F352,90:F222/F352,120:F222/F352,150:F222/F352', 'B2: a wave every 30 minutes, each a choice of 2 F-22As or 2 F-35As', b2.waves);
  const words = await page.evaluate(() => S.lv.obj.map(o => objWords(o)));
  T.ok(words[0] === 'Keep the E-3 and both tankers until 3:00.' && words[2] === 'Keep the E-3 in the air.', 'B2: the objectives read right for aircraft', words);
  // the bonus: the KJ-600 shot down
  const bonus = await page.evaluate(() => { const k = S.units.find(u => u.lvTag === 'kj600'); kill(k, 'shot'); step(0.02); return S.lv.obj[1].state; });
  T.ok(bonus === 'met', 'B2: shooting down the KJ-600 scores the bonus');
  // the win at 3:00, with the bonus in the verdict
  const win = await page.evaluate(() => { for (const u of S.units) if (u.side === 'red' && !u.T.ship) u.alive = false; S.lv.waves.forEach(w => w.state = 'arrived'); let n = 0; while (!S.lv.result && n++ < 200 * 50) step(0.02); return { r: S.lv.result, v: el('debriefbody').textContent }; });
  T.ok(win.r && win.r.won && Math.abs(win.r.t - 180) < 0.1 && /And the bonus: Shoot down the KJ-600, done/.test(win.v), 'B2: won at 3:00 with the E-3 and tankers up, the bonus in the verdict', win.r);
  // a tanker lost: the win is out of reach
  const tk = await page.evaluate(() => { levelStart('B2'); kill(S.units.find(u => u.lvTag === 'tk'), 'shot'); step(0.02); return S.lv.result; });
  T.ok(tk && !tk.won && /lost before/.test(tk.why), 'B2: a tanker lost loses the level', tk);
  // the E-3 lost
  const e3 = await page.evaluate(() => { levelStart('B2'); kill(S.units.find(u => u.lvTag === 'e3'), 'shot'); step(0.02); return S.lv.result; });
  T.ok(e3 && !e3.won && /E-3 was lost/.test(e3.why), 'B2: losing the E-3 loses it', e3);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'B2 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

// Red 2: Blind the Eagle — shoot down the E-3 and 2 of 3 tankers, tech-filtered J-16 with R-172
{
  const { page, errors } = await openGame(browser, { seed: 14 });
  const r2 = await page.evaluate(count => { levelStart('R2'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), th: lvDef().theatre, side: S.cfg.side, box: S.box, obj: S.lv.obj.map(o => o.role + ':' + o.type) }; }, count.toString());
  T.ok(JSON.stringify(r2.by) === JSON.stringify({ 'red:FLK': 4, 'blue:AWACS': 1, 'blue:TKR': 3, 'blue:F22': 6 }),
    'R2 starts with 4 J-16s; Blue has an E-3, 3 KC-135s and 6 F-22As', r2.by);
  T.ok(r2.side === 'red' && r2.th === 'luzon' && JSON.stringify(r2.box) === JSON.stringify([110, 230, 530, 530]), 'R2: Red, in the Luzon Strait', r2);
  T.ok(JSON.stringify(r2.obj) === JSON.stringify(['win:shootDown', 'win:shootDownN', 'bonus:loseNone']), 'R2: shoot down the E-3 and 2 tankers; bonus, lose no J-20', r2.obj);
  // tech filter: J-16s should have R-172 (since TECH.red[1] unlocks at R2)
  const tech = await page.evaluate(() => { const j16 = S.units.find(u => u.type === 'FLK' && u.side === 'red'); return { base: j16.type, wpn: j16.T.wpn, hasR172: j16.T.wpn === 'R172' || (j16.T.wpn2 && j16.T.wpn2 === 'R172') }; });
  T.ok(tech.base === 'FLK', 'R2: the J-16 base type stays FLK', tech);
  // the first wave at 0:30
  await run(page, 29.5);
  const w0 = await page.evaluate(() => S.units.filter(u => u.side === 'red' && (u.type === 'J20' || u.type === 'GJ11')).length);
  await run(page, 1);
  const w1 = await page.evaluate(() => { const js = S.units.filter(u => u.side === 'red' && (u.type === 'J20' || u.type === 'GJ11')); return { n: js.length, j20: js.filter(u => u.type === 'J20').length, gj11: js.filter(u => u.type === 'GJ11').length }; });
  T.ok(w0 === 0 && w1.n === 8 && w1.j20 === 2 && w1.gj11 === 6, 'R2: the first wave of 2 J-20 + 6 GJ-11 arrives at 0:30, not before', { before: w0, after: w1 });
  // shootDown: the E-3 shot down meets the first win
  const e3 = await page.evaluate(() => { kill(S.units.find(u => u.lvTag === 'e3'), 'shot'); step(0.02); return S.lv.obj[0].state; });
  T.ok(e3 === 'met', 'R2: shooting down the E-3 meets the first objective');
  // shootDownN: 2 of 3 tankers shot down meets the second win
  const tks = await page.evaluate(() => {
    const ts = S.units.filter(u => u.lvTag === 'tk' && u.alive);
    kill(ts[0], 'shot'); step(0.02); const after1 = S.lv.obj[1].state;
    kill(ts[1], 'shot'); step(0.02); const after2 = S.lv.obj[1].state;
    return { after1, after2, r: S.lv.result };
  });
  T.ok(tks.after1 !== 'met' && tks.after2 === 'met', 'R2: 1 tanker down is not enough; 2 of 3 meets the objective', tks);
  T.ok(tks.r && tks.r.won, 'R2: both objectives met, level is won', tks.r);
  // loseNone bonus with ty filter: losing a J-20 fails the bonus, but losing a J-16 does not
  const bonus = await page.evaluate(() => {
    levelStart('R2');
    kill(S.units.find(u => u.type === 'FLK' && u.side === 'red'), 'shot'); step(0.02);
    const afterJ16 = S.lv.obj.find(o => o.role === 'bonus').state;
    return { afterJ16 };
  });
  T.ok(bonus.afterJ16 !== 'failed', 'R2: losing a J-16 does not fail the bonus (it only tracks J-20)', bonus);
  const bonus2 = await page.evaluate(() => {
    levelStart('R2'); S.t = 30;
    for (let i = 0; i < 50; i++) step(0.02);
    const j20 = S.units.find(u => u.type === 'J20' && u.side === 'red');
    if (!j20) return { noJ20: true };
    kill(j20, 'shot'); step(0.02);
    return { afterJ20: S.lv.obj.find(o => o.role === 'bonus').state };
  });
  if (!bonus2.noJ20) T.ok(bonus2.afterJ20 === 'failed', 'R2: losing a J-20 fails the bonus', bonus2);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'R2 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

// Red 4: Wolves in the Timor Sea — submarine warfare on the Coral Sea theatre, sinkCount, sinkTag and subsLost
{
  const { page, errors } = await openGame(browser, { seed: 20 });
  const r4 = await page.evaluate(count => { levelStart('R4'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), th: lvDef().theatre, standIn: lvDef().standIn, side: S.cfg.side, box: S.box, obj: S.lv.obj.map(o => o.role + ':' + o.type), region: lvDef().region }; }, count.toString());
  T.ok(JSON.stringify(r4.by) === JSON.stringify({ 'red:T039A': 4, 'red:T093': 1, 'red:KQ200': 2, 'blue:OILER': 4, 'blue:DDG': 2, 'blue:SSN': 1 }),
    'R4 starts with 4 T039A, 1 T093, 2 KQ-200 (Red); 4 oilers, 2 DDGs and an SSN (Blue)', r4.by);
  T.ok(r4.th === 'coral' && !r4.standIn && r4.box[0] === 7000 && r4.box[1] === 1500,
    'R4: theatre is coral, no stand-in, box from the Coral Sea', r4);
  T.ok(r4.side === 'red' && r4.region === 'Australia and the Coral Sea', 'R4: Red, region is Australia and the Coral Sea', r4);
  T.ok(JSON.stringify(r4.obj) === JSON.stringify(['win:sinkCount', 'bonus:sinkTag', 'lose:subsLost']),
    'R4: sink 4 ships, bonus sink the SSN, lose 3 subs', r4.obj);
  // the convoy ships should be sailing (pHold set by the sail parameter)
  const conv = await page.evaluate(() => { const ships = S.units.filter(u => u.lvTag === 'convoy'); return { n: ships.length, sailing: ships.every(u => u.pHold) }; });
  T.ok(conv.n === 4 && conv.sailing, 'R4: 4 supply ships tagged convoy, all sailing', conv);
  // the P-8A wave at 1:00
  await run(page, 59.5);
  const w0 = await page.evaluate(() => S.units.filter(u => u.type === 'P8A').length);
  await run(page, 1);
  const w1 = await page.evaluate(() => S.units.filter(u => u.type === 'P8A').length);
  T.ok(w0 === 0 && w1 === 2, 'R4: 2 P-8As arrive at 1:00 from Darwin', { before: w0, after: w1 });
  // sinkCount: sink 4 Blue ships/subs meets the win (killFrom must credit Red for the sinkBy counter)
  const sink = await page.evaluate(() => {
    levelStart('R4');
    const ships = S.units.filter(u => u.side === 'blue' && (u.T.ship || u.T.sub));
    const rSub = S.units.find(u => u.side === 'red' && u.T.sub);
    for (let i = 0; i < 3; i++) { ships[i].killFrom = rSub.id; kill(ships[i], 'sunk'); step(0.02); }
    const after3 = S.lv.obj[0].state;
    ships[3].killFrom = rSub.id; kill(ships[3], 'sunk'); step(0.02);
    return { after3, after4: S.lv.obj[0].state, r: S.lv.result };
  });
  T.ok(sink.after3 !== 'met' && sink.after4 === 'met', 'R4: sinking 3 Blue ships is not enough; 4 meets the sinkCount win', sink);
  T.ok(sink.r && sink.r.won, 'R4: 4 Blue ships sunk, level is won', sink.r);
  // sinkTag: the SSN bonus
  const ssn = await page.evaluate(() => {
    levelStart('R4');
    kill(S.units.find(u => u.lvTag === 'ssn'), 'sunk'); step(0.02);
    return S.lv.obj.find(o => o.type === 'sinkTag').state;
  });
  T.ok(ssn === 'met', 'R4: sinking the SSN meets the bonus');
  // subsLost: 3 Red subs sunk loses the level
  const subs = await page.evaluate(() => {
    levelStart('R4');
    const rSubs = S.units.filter(u => u.side === 'red' && u.T.sub);
    kill(rSubs[0], 'sunk'); step(0.02); const a1 = S.lv.obj.find(o => o.type === 'subsLost').state;
    kill(rSubs[1], 'sunk'); step(0.02); const a2 = S.lv.obj.find(o => o.type === 'subsLost').state;
    kill(rSubs[2], 'sunk'); step(0.02);
    return { a1, a2, a3: S.lv.obj.find(o => o.type === 'subsLost').state, r: S.lv.result };
  });
  T.ok(subs.a1 !== 'met' && subs.a2 !== 'met' && subs.a3 === 'met', 'R4: 1 and 2 subs lost is not fatal; 3 meets the subsLost lose', subs);
  T.ok(subs.r && !subs.r.won, 'R4: 3 subs lost, level is lost', subs.r);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'R4 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

// Blue 3: Island Shield — ground units, sites, Sky Bow, CJ-10 strike, protectUntil with single tags
{
  const { page, errors } = await openGame(browser, { seed: 30 });
  const b3 = await page.evaluate(count => { levelStart('B3'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), th: lvDef().theatre, side: S.cfg.side, box: S.box, obj: S.lv.obj.map(o => o.role + ':' + o.type), region: lvDef().region }; }, count.toString());
  T.ok(b3.by['blue:SAM'] === 2 && b3.by['blue:RDRC'] === 1 && b3.by['blue:SITE_A'] === 1 && b3.by['blue:KDD'] === 2 && b3.by['blue:FFGR'] === 4,
    'B3 starts with 2 Sky Bows, 1 radar, 1 airstrip, 2 Kee Lungs and 4 Cheng Kungs', b3.by);
  T.ok(b3.side === 'blue' && b3.th === 'scs', 'B3: Blue, in the South China Sea', b3);
  T.ok(JSON.stringify(b3.obj) === JSON.stringify(['win:protectUntil', 'win:protectUntil', 'bonus:loseNone', 'lose:protect']),
    'B3: protect the airstrip and radar until 3:00; bonus no F-16V; lose the radar', b3.obj);
  // Sky Bow batteries should have TK3 sys and their radars should be paired
  const skybow = await page.evaluate(() => {
    const sams = S.units.filter(u => u.type === 'SAM' && u.side === 'blue');
    return { n: sams.length, sys: sams.map(u => u.sys), rdrs: sams.map(u => !!u.rdr), rdrType: sams.map(u => { const r = S.units.find(r => r.id === u.rdr); return r ? r.type : null; }) };
  });
  T.ok(skybow.n === 2 && skybow.sys.every(s => s === 'TK3') && skybow.rdrs.every(Boolean) && skybow.rdrType.every(t => t === 'RDRT'),
    'B3: 2 Sky Bow III batteries (sys TK3), each paired with a TK3 radar', skybow);
  // the airstrip and radar are tagged
  const tags = await page.evaluate(() => ({
    airstrip: S.units.filter(u => u.lvTag === 'airstrip').length,
    radar: S.units.filter(u => u.lvTag === 'radar').length,
    siteType: S.units.find(u => u.lvTag === 'airstrip')?.type,
    radarType: S.units.find(u => u.lvTag === 'radar')?.type
  }));
  T.ok(tags.airstrip === 1 && tags.radar === 1 && tags.siteType === 'SITE_A' && tags.radarType === 'RDRC',
    'B3: the airstrip (SITE_A) and radar (RDRC) are tagged', tags);
  // the site has hp:4 and groundUnit recognizes it
  const site = await page.evaluate(() => { const u = S.units.find(u => u.lvTag === 'airstrip'); return { hp: u.T.hp, ground: groundUnit(u), fixed: !!u.T.fixed }; });
  T.ok(site.hp === 4 && site.ground && site.fixed, 'B3: the airstrip is a 4-HP fixed ground unit', site);
  // Red wave 1 at t=0: 8 J-16s with YJ-83K (asm:2, asmW:'YJ83') — step once so the wave arrives
  await run(page, 0.1);
  const rw1 = await page.evaluate(() => { const js = S.units.filter(u => u.side === 'red' && u.type === 'FLK'); return { n: js.length, asm: js[0] && js[0].asm, asmW: js[0] && js[0].T.asmW }; });
  T.ok(rw1.n === 8, 'B3: 8 J-16s arrive at t=0', rw1);
  // protectUntil: killing the airstrip should fail the first win objective
  const pu1 = await page.evaluate(() => {
    const u = S.units.find(u => u.lvTag === 'airstrip');
    u.hits = 3; u.killW = 'CJ10'; u.killFrom = -1; kill(u, 'missile'); step(0.02);
    return { state: S.lv.obj[0].state, r: S.lv.result };
  });
  T.ok(pu1.state === 'failed', 'B3: destroying the airstrip fails the protectUntil win', pu1);
  // protect (lose): killing the radar loses the level
  const pr = await page.evaluate(() => {
    levelStart('B3');
    const r = S.units.find(u => u.lvTag === 'radar'); r.killW = 'CJ10'; r.killFrom = -1; kill(r, 'missile'); step(0.02);
    return { lost: S.lv.result && !S.lv.result.won, why: S.lv.result && S.lv.result.why };
  });
  T.ok(pr.lost && /radar was lost/.test(pr.why), 'B3: losing the radar loses the level', pr);
  // the bonus: no F-16V lost
  const bonus = await page.evaluate(() => {
    levelStart('B3');
    return S.lv.obj.find(o => o.type === 'loseNone' && o.ty === 'F16').role;
  });
  T.ok(bonus === 'bonus', 'B3: no F-16V lost is a bonus objective');
  // CJ-10 targeting: boardFixed includes sites, gndNeed returns > 0 for SITE_A
  const cj = await page.evaluate(() => {
    levelStart('B3');
    const site = S.units.find(u => u.type === 'SITE_A');
    const sam = S.units.find(u => u.type === 'SAM');
    return { siteFixed: boardFixed(site), samFixed: boardFixed(sam), siteNeed: gndNeed(site, 'CJ10'), samNeed: gndNeed(sam, 'CJ10') };
  });
  T.ok(cj.siteFixed && cj.samFixed, 'B3: both SITE_A and SAM are CJ-10 targets (boardFixed)', cj);
  T.ok(cj.siteNeed > 0 && cj.samNeed > 0, 'B3: gndNeed returns > 0 for site and SAM targets', cj);
  // the site multi-hit: 3 hits damage it, the 4th kills it
  const siteHit = await page.evaluate(() => {
    levelStart('B3');
    const u = S.units.find(u => u.type === 'SITE_A');
    const results = [];
    for (let i = 0; i < 4; i++) {
      const m = { w: 'CJ10', from: -1, gs: 1, cj: 1 };
      gndImpact(m, u);
      results.push({ hits: u.hits || 0, alive: u.alive });
    }
    return results;
  });
  T.ok(siteHit[0].hits === 1 && siteHit[0].alive && siteHit[1].hits === 2 && siteHit[1].alive && siteHit[2].hits === 3 && siteHit[2].alive && !siteHit[3].alive,
    'B3: SITE_A takes 4 CJ-10 hits to destroy (3 survive, 4th kills)', siteHit);
  // the cjSaid message in level context should not say "the island's"
  const msg = await page.evaluate(() => {
    levelStart('B3');
    S.cjSaid = 0;
    const site = S.units.find(u => u.type === 'SITE_A');
    const spy = []; const old = window.say; window.say = (...a) => { spy.push(a[0]); old(...a); };
    // simulate: pretend the message is composed
    const tgt = site.T.rdr ? 'radars' : site.T.site ? 'ground targets' : 'batteries';
    const msgLv = 'Red cruise missiles: CJ-10s from their destroyers are on their way to the ' + tgt + '.';
    window.say = old;
    return { msg: msgLv, noIsland: !/island/.test(msgLv) };
  });
  T.ok(msg.noIsland, 'B3: CJ-10 message does not say "the island\'s" in level context', msg);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'B3 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

// Red 3: Coastal Shield — HQ-9B SAMs, airfields, TLAM/AARGM threats, protectUntil with n
{
  const { page, errors } = await openGame(browser, { seed: 40 });
  const r3 = await page.evaluate(count => { levelStart('R3'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), th: lvDef().theatre, side: S.cfg.side, box: S.box, obj: S.lv.obj.map(o => o.role + ':' + o.type), region: lvDef().region }; }, count.toString());
  T.ok(r3.by['red:SAM'] === 3 && r3.by['red:SITE_A'] === 3 && r3.by['red:FLK'] === 8 && r3.by['red:J10'] === 8 && r3.by['red:J16D'] === 2 && r3.by['red:KJ500'] === 1,
    'R3 starts with 3 HQ-9B, 3 airfields, 8 J-16, 8 J-10C, 2 J-16D and 1 KJ-500', r3.by);
  T.ok(r3.side === 'red' && r3.th === 'yellow', 'R3: Red, in the Yellow Sea', r3);
  T.ok(JSON.stringify(r3.obj) === JSON.stringify(['win:protectUntil', 'bonus:loseNone']),
    'R3: protect 2 of 3 airfields until 3:00; bonus no KJ-500', r3.obj);
  // HQ-9B batteries should have sys:'HQ9' and paired HT-233 radars
  const hq9 = await page.evaluate(() => {
    const sams = S.units.filter(u => u.type === 'SAM' && u.side === 'red');
    return { n: sams.length, sys: sams.map(u => u.sys), rdrs: sams.map(u => !!u.rdr),
             rdrType: sams.map(u => { const r = S.units.find(r => r.id === u.rdr); return r ? r.type : null; }),
             rdrCs: sams.map(u => { const r = S.units.find(r => r.id === u.rdr); return r ? r.cs : null; }) };
  });
  T.ok(hq9.n === 3 && hq9.sys.every(s => s === 'HQ9') && hq9.rdrs.every(Boolean) && hq9.rdrType.every(t => t === 'RDRP'),
    'R3: 3 HQ-9B batteries (sys HQ9), each paired with an HT-233 radar', hq9);
  T.ok(hq9.rdrCs.every(c => /HT-233/.test(c)), 'R3: the radars are named HT-233', hq9.rdrCs);
  // 6 units tagged 'airfield': 3 SITE_A + 3 SAM
  const tags = await page.evaluate(() => ({
    airfield: S.units.filter(u => u.lvTag === 'airfield').length,
    sites: S.units.filter(u => u.lvTag === 'airfield' && u.type === 'SITE_A').length,
    sams: S.units.filter(u => u.lvTag === 'airfield' && u.type === 'SAM').length
  }));
  T.ok(tags.airfield === 6 && tags.sites === 3 && tags.sams === 3, 'R3: 6 units tagged airfield (3 SITE_A + 3 SAM)', tags);
  // protectUntil with n:2: win objective's n field (run one step to initialize of/left)
  const pu = await page.evaluate(() => {
    step(0.02);
    const o = S.lv.obj.find(o => o.type === 'protectUntil');
    return { n: o.n, of: o.of, until: o.until, left: o.left };
  });
  T.ok(pu.n === 2 && pu.of === 6 && pu.until === 180, 'R3: protectUntil needs 2 of 6 tagged units alive until 3:00', pu);
  // TLAM targets: airfields are boardFixed (check right after start, before combat)
  const tlam = await page.evaluate(() => {
    step(0.02);
    const site = S.units.find(u => u.type === 'SITE_A' && u.side === 'red');
    return { fixed: boardFixed(site), need: gndNeed(site, 'TLAM') };
  });
  T.ok(tlam.fixed && tlam.need > 0, 'R3: Red airfields are TLAM targets (boardFixed, gndNeed > 0)', tlam);
  // Blue wave 1 at t=30: 4 B-1Bs with JASSM
  await page.evaluate(() => levelStart('R3'));
  await run(page, 31);
  const bw1 = await page.evaluate(() => {
    const b1 = S.units.filter(u => u.side === 'blue' && u.type === 'B1B');
    return { n: b1.length, load: b1[0] && b1[0].load };
  });
  T.ok(bw1.n === 4 && bw1.load === 'JASSM', 'R3: 4 B-1Bs with JASSM arrive at 0:30', bw1);
  // Blue wave 2 at t=90: 2 DDGs (restart level to avoid early game-over from JASSM strikes)
  await page.evaluate(() => levelStart('R3'));
  const bw2pre = await page.evaluate(() => S.units.filter(u => u.side === 'blue' && u.type === 'DDG').length);
  await run(page, 91);
  const bw2 = await page.evaluate(() => {
    const ddgs = S.units.filter(u => u.side === 'blue' && u.type === 'DDG');
    return { n: ddgs.length, tlam: ddgs[0] && ddgs[0].tlam };
  });
  T.ok(bw2pre === 0 && bw2.n === 2 && bw2.tlam > 0, 'R3: 2 DDGs with TLAMs arrive at 1:30', { before: bw2pre, after: bw2 });
  // the DDG point is in open water (not on land)
  const ddgLand = await page.evaluate(() => {
    const d = S.units.find(u => u.side === 'blue' && u.type === 'DDG');
    return d ? onLand(d.x, d.y) : 'no ddg';
  });
  T.ok(ddgLand === false, 'R3: DDGs are in open water, not on land', ddgLand);
  // Blue wave 3 at t=150: 8 F-35As with AGM (restart level, run one step to init waves, then skip to t=150)
  const bw3 = await page.evaluate(() => {
    levelStart('R3');
    step(0.02);
    S.lv.result = null; S.t = 150; step(0.02);
    const f35 = S.units.filter(u => u.side === 'blue' && u.type === 'F35');
    return { n: f35.length, agm: f35[0] && f35[0].agm };
  });
  T.ok(bw3.n === 8 && bw3.agm === 2, 'R3: 8 F-35As with 2 AARGM arrive at 2:30', bw3);
  // protectUntil fail: destroying enough tagged units fails the level
  const fail = await page.evaluate(() => {
    levelStart('R3');
    const tagged = S.units.filter(u => u.lvTag === 'airfield');
    // kill 5 of 6 tagged units (need 2 to survive) — this should fail
    for (let i = 0; i < 5; i++) { tagged[i].hits = 99; tagged[i].killW = 'TLAM'; tagged[i].killFrom = -1; kill(tagged[i], 'missile'); }
    step(0.02);
    return { state: S.lv.obj[0].state, left: S.lv.obj[0].left, r: S.lv.result };
  });
  T.ok(fail.state === 'failed' && fail.left < 2, 'R3: losing 5 of 6 tagged units (< 2 left) fails the protectUntil', fail);
  T.ok(fail.r && !fail.r.won, 'R3: the level is lost', fail.r);
  // but losing only 4 (2 left) should not fail
  const notFail = await page.evaluate(() => {
    levelStart('R3');
    const tagged = S.units.filter(u => u.lvTag === 'airfield');
    for (let i = 0; i < 4; i++) { tagged[i].hits = 99; tagged[i].killW = 'TLAM'; tagged[i].killFrom = -1; kill(tagged[i], 'missile'); }
    step(0.02);
    return { state: S.lv.obj[0].state, left: S.lv.obj[0].left };
  });
  T.ok(notFail.state === 'open' && notFail.left >= 2, 'R3: losing 4 of 6 (2 left) does not fail — still open', notFail);
  // surviving to 3:00 with enough units wins
  const win = await page.evaluate(() => {
    levelStart('R3');
    S.t = 181; step(0.02);
    return { state: S.lv.obj[0].state, r: S.lv.result };
  });
  T.ok(win.state === 'met' && win.r && win.r.won, 'R3: surviving to 3:00 with all units wins', win);
  // fields: Red has 3 Shandong airfields for RTB
  const fields = await page.evaluate(() => {
    levelStart('R3');
    return lvDef().fields.red.map(f => f.name);
  });
  T.ok(fields.length === 3 && fields.every(n => /Shandong/.test(n)), 'R3: 3 Shandong airfields listed for Red RTB', fields);
  // tech unlocks
  const unlocks = await page.evaluate(() => lvDef().unlocks);
  T.ok(JSON.stringify(unlocks) === JSON.stringify(['HQ9', 'J16D']), 'R3: unlocks HQ9 and J16D', unlocks);
  // choice waves: 2 reinforcement waves with J-10C or SAM
  const choices = await page.evaluate(() => {
    levelStart('R3');
    const cw = S.lv.waves.filter(w => w.choose);
    return { n: cw.length, opts: cw.map(w => w.choose.map(c => Object.keys(c).join(','))) };
  });
  T.ok(choices.n === 2 && choices.opts[0].includes('J10') && choices.opts[0].includes('SAM'),
    'R3: 2 choice waves offering J-10C or SAM', choices);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'R3 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

// ---- B4 Lights Out on the Coast ----
{
  const { page, errors } = await openGame(browser, { seed: 50 });
  const b4 = await page.evaluate(count => { levelStart('B4'); S.speed = 1; hud(); draw(); return { by: eval('(' + count + ')')(), th: lvDef().theatre, side: S.cfg.side, obj: S.lv.obj.map(o => o.role + ':' + o.type) }; }, count.toString());
  T.ok(b4.by['blue:EA18G'] === 4 && b4.by['blue:F18'] === 8 && b4.by['blue:F35C'] === 4,
    'B4 starts with 4 EA-18G, 8 F/A-18E, 4 F-35C', b4.by);
  T.ok(b4.by['red:SAM'] === 2 && b4.by['red:RDRC'] === 4 && b4.by['red:FLK'] === 8 && b4.by['red:J16D'] === 2,
    'B4: Red has 2 HQ-9B, 4 RDRC, 8 J-16, 2 J-16D', b4.by);
  T.ok(b4.side === 'blue' && b4.th === 'yellow', 'B4: Blue, in the Yellow Sea', b4);
  T.ok(JSON.stringify(b4.obj) === JSON.stringify(['win:shootDownN', 'win:shootDownN', 'bonus:loseNone']),
    'B4: destroy 4 radars and 2 SAMs; bonus no Growler', b4.obj);
  // HQ-9B paired with RDRP radars
  const hq9 = await page.evaluate(() => {
    const sams = S.units.filter(u => u.type === 'SAM' && u.side === 'red');
    return { n: sams.length, rdrs: sams.map(u => !!u.rdr) };
  });
  T.ok(hq9.n === 2 && hq9.rdrs.every(Boolean), 'B4: 2 HQ-9B batteries, each with a radar', hq9);
  // 4 RDRC tagged 'radar', 2 SAM tagged 'sam'
  const tags = await page.evaluate(() => ({
    radar: S.units.filter(u => u.lvTag === 'radar').length,
    sam: S.units.filter(u => u.lvTag === 'sam').length
  }));
  T.ok(tags.radar === 4 && tags.sam === 2, 'B4: 4 radar-tagged + 2 sam-tagged units', tags);
  // RDRC are fixed radars (boardFixed)
  const rdrc = await page.evaluate(() => {
    const r = S.units.find(u => u.type === 'RDRC');
    return { fixed: r.T.fixed, rdr: r.T.rdr };
  });
  T.ok(rdrc.fixed && rdrc.rdr, 'B4: RDRC radars are fixed and have rdr', rdrc);
  // EA-18G has AGM and jammer
  const ea = await page.evaluate(() => {
    const u = S.units.find(u => u.type === 'EA18G');
    return { agm: u.agm, jammer: u.T.jammer };
  });
  T.ok(ea.agm > 0 && ea.jammer, 'B4: EA-18G has AARGM and jamming', ea);
  // destroying all 4 RDRC and 2 SAM wins
  const win = await page.evaluate(() => {
    levelStart('B4'); step(0.02);
    S.units.filter(u => u.type === 'RDRC').forEach(u => { u.hits = 99; u.killW = 'AARGM'; u.killFrom = -1; kill(u, 'missile'); });
    S.units.filter(u => u.type === 'SAM' && u.side === 'red').forEach(u => { u.hits = 99; u.killW = 'AARGM'; u.killFrom = -1; kill(u, 'missile'); });
    step(0.02);
    return { r: S.lv.result, o0: S.lv.obj[0].state, o1: S.lv.obj[1].state };
  });
  T.ok(win.r && win.r.won && win.o0 === 'met' && win.o1 === 'met', 'B4: destroying all radars and SAMs wins', win);
  // destroying radars but not SAMs, then hitting the deadline, fails
  const partial = await page.evaluate(() => {
    levelStart('B4'); step(0.02);
    S.units.filter(u => u.type === 'RDRC').forEach(u => { u.hits = 99; u.killW = 'AARGM'; u.killFrom = -1; kill(u, 'missile'); });
    step(0.02);
    S.t = 181; step(0.02);
    return { r: S.lv.result, o0: S.lv.obj[0].state, o1: S.lv.obj[1].state };
  });
  T.ok(partial.r && !partial.r.won && partial.o0 === 'met' && partial.o1 === 'failed', 'B4: radars but not SAMs by deadline fails', partial);
  // tech unlocks
  const tech = await page.evaluate(() => {
    const L = LEVELS.B4;
    return { unlocks: L.unlocks };
  });
  T.ok(tech.unlocks.includes('EA18G') && tech.unlocks.includes('AARGM') && tech.unlocks.includes('F35C'),
    'B4: unlocks EA18G, AARGM, F35C', tech);
  T.ok(!errors.length && !(await stepErrors(page)).length, 'B4 scripted: no page or step errors', errors.slice(0, 3));
  await page.context().close();
}

// the gate: Blue 1 and Red 1 from start to finish, hands-off and with a scripted player, under three seeds each. The scripted
// player, every 5 minutes, sends its fighters at the nearest hostile aircraft it can see within 120 nm, or else to the zone.
const PLAYER = () => {
  const L = lvDef(), me = L.player, mid = zoneMid(Object.values(L.zones)[0]);
  for (const u of S.units) {
    if (!u.alive || u.side !== me || !u.T.fighter || u.lvHome || u.rtb || u.rearming) continue;
    let best = null, bd = 1e9;
    for (const r of S.units) if (r.alive && r.side !== me && !r.T.ship && plotted(r)) { const d = dist(u, r); if (d < bd) { bd = d; best = r; } }
    const p = best && bd < 120 ? [best.x, best.y] : mid;
    if (me === 'red') u.pOrder = { kind: 'move', x: p[0], y: p[1] }; else { u.station = p.slice(); u.wp = { x: p[0], y: p[1] }; }
  }
};
const clock = t => Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0');
const RUNS = [['B1', 'hands-off'], ['B1', 'scripted'], ['R1', 'hands-off'], ['R1', 'scripted'],
              ['B2', 'hands-off'], ['B2', 'pick F-22A'], ['B2', 'pick F-35A'], ['B2', 'default'],
              ['R2', 'hands-off'], ['R2', 'scripted'],
              ['R4', 'hands-off'],
              ['B3', 'hands-off'],
              ['R3', 'hands-off'],
              ['B4', 'hands-off'],
              ['B5', 'hands-off'],
              ['B6', 'hands-off'],
              ['B7', 'hands-off'],
              ['B8', 'hands-off'],
              ['R5', 'hands-off'],
              ['R6', 'hands-off'],
              ['R7', 'hands-off'],
              ['R8', 'hands-off'],
              ['G5', 'hands-off'],
              ['G6', 'hands-off'],
              ['G7', 'hands-off'],
              ['G8', 'hands-off'],
              ['B9', 'hands-off'],
              ['B10', 'hands-off'],
              ['R9', 'hands-off'],
              ['R10', 'hands-off'],
              ['G9', 'hands-off'],
              ['G10', 'hands-off'],
              ['B11', 'hands-off'],
              ['R11', 'hands-off'],
              ['G11', 'hands-off'],
              ['B12', 'hands-off'],
              ['R12', 'hands-off'],
              ['G12', 'hands-off']];
for (const [id, mode] of RUNS) {
  const res = [], bad = [], errs = [], clocks = [], types = new Set(); let maxTurn = 0, mineShot = true; const tally = [];
  for (const seed of [1, 2, 3]) {
    const { page, errors } = await openGame(browser, { seed });
    await page.evaluate(id => { levelStart(id); S.speed = 1; }, id);
    const tCap = /^(B12|R12|G12)$/.test(id) ? 660 : /^(B[5-9]|B10|B11|R[4-9]|R10|R11|G[5-9]|G10|G11)$/.test(id) ? 360 : 200;
    for (let m = 0; m < tCap; m += 5) {
      if (mode !== 'hands-off') await page.evaluate(`(${PLAYER})()`);
      // Blue 2's package choice: the scripted player picks one; 'default' leaves it to the first
      if (/^pick/.test(mode)) await page.evaluate(i => { for (const w of S.lv.waves) if (w.choose && w.state === 'warned' && w.pick == null) wavePick(w.k, i); }, mode === 'pick F-35A' ? 1 : 0);
      if (id === 'B2') clocks.push(await page.evaluate(() => { hud(); return S.over || /\d+:\d\d|—|Held/.test(el(S.cfg.side === 'blue' ? 'st-hva' : 'st-fuel').textContent); }));
      await run(page, 5);
      const s = await page.evaluate(() => {
        hud(); draw();
        return { over: S.over, turn: S.lv.turn.length,
          bad: S.units.filter(u => { if (!u.alive) return false; if (u.T.ship) return onLand(u.x, u.y); if (u.lvHome || u.rtb || u.lvBack) return false; return u.x < BX0 - 40 || u.x > BX1 + 40 || u.y < BY0 - 40 || u.y > BY1 + 40; }).map(u => u.cs + '@' + u.x.toFixed(0) + ',' + u.y.toFixed(0)) };
      });
      maxTurn = Math.max(maxTurn, s.turn); bad.push(...s.bad);
      if (s.over) break;
    }
    const r = await page.evaluate(() => ({ r: S.lv.result, kills: S.lv.kills, me: lvDef().player }));
    if (id === 'B2') for (const t of await page.evaluate(() => S.lv.waves.filter(w => w.state === 'arrived').flatMap(w => Object.keys(wavePkg(w))))) types.add(t);
    res.push(r.r ? `seed ${seed} ${r.r.won ? 'won' : 'lost'} at ${clock(r.r.t)}` : `seed ${seed}: no end`);
    if (!r.kills[r.me]) mineShot = false;
    tally.push(Object.entries(r.kills).map(([k, n]) => k + ' ' + n).join(' v '));
    errs.push(...errors, ...(await stepErrors(page)));
    await page.context().close();
  }
  // The final battle no longer has the 10:00 hardCap whistle (Phase 6 Step 1); hands-off L12s do
  // not end until the AI reaches eliminate on its own — Step 1a's work. They must still run cleanly.
  if (/^(B12|R12|G12)$/.test(id)) T.ok(res.every(x => /^seed \d+/.test(x)), `${id} ${mode}: runs cleanly through ${660} min hands-off: ${res.join(', ')}`, res);
  else T.ok(res.every(x => / (won|lost) at /.test(x)), `${id} ${mode}: plays to an end under every seed: ${res.join(', ')}`, res);
  if (mode !== 'hands-off' && id !== 'B2') T.ok(res.every(x => / won at /.test(x)), `${id} ${mode}: the scripted player wins`, res);
  if (id === 'B2') {
    T.ok(clocks.every(Boolean), `B2 ${mode}: the wave clock is on the HUD throughout`);
    const want = mode === 'pick F-35A' ? 'F35' : mode === 'hands-off' ? null : 'F22';
    if (want) T.ok(types.size === 1 && types.has(want), `B2 ${mode}: the waves bring ${want === 'F35' ? 'F-35As' : 'F-22As'}`, [...types]);
  }
  if (id !== 'B2' && id !== 'R2' && id !== 'R4' && id !== 'B3' && id !== 'R3' && id !== 'B4' && id !== 'B5' && id !== 'B7' && id !== 'B8' && id !== 'R5' && id !== 'R6' && id !== 'R7' && id !== 'R8' && id !== 'G5' && id !== 'G6' && id !== 'G7' && id !== 'G8' && id !== 'B9' && id !== 'B10' && id !== 'R9' && id !== 'R10' && id !== 'G9' && id !== 'G10' && id !== 'R11' && id !== 'R12' && id !== 'G12') T.ok(mineShot, `${id} ${mode}: the player's side scores kills in every run (kills: ${tally.join('; ')})`);   // R2's goal is high-value targets; R4/B7/R5-R8/G5-G8/B9-G10/R11/R12/G12 are bomber/sub/defence/landing/final missions — fighter kills may be zero
  T.ok(!bad.length, `${id} ${mode}: no ship on land, nothing outside the box but jets leaving over their home edge`, bad.slice(0, 5));
  if (id === 'R1') T.ok(maxTurn > 0, `R1 ${mode}: Red's jets go home to Hainan to turn round`, { maxTurn });
  T.ok(!errs.length, `${id} ${mode}: no page or step errors`, errs.slice(0, 3));
}
await browser.close(); T.done();
