// Phase 4 step 4: veterancy (the outline's §Veterancy). In a campaign level aircraft earn ranks by kills — Veteran, Elite,
// Heroic (one, two and three chevrons) — and each rank adds hit chance, evasion and a shorter turnaround. The kill tally lives
// in S.lv.kc, keyed by each unit's lasting vid, so it survives a turnaround, the pilot dying with a missile still in the air,
// and a save and reload. Veterans who survive carry over to the next level of the campaign. Ranks work only in a level (the
// war is untouched), every side earns them, but only the player's carry over, and under strict fog chevrons show on your own
// aircraft alone.
import { launch, openGame, suite } from './lib.mjs';
const T = suite('t31 veterancy');
const browser = await launch();

// a controlled level: start it, clear the map, and give us a known shooter and foe
const setup = (page, level) => page.evaluate((level) => {
  for (const s of ['brief', 'debrief', 'night']) { const e = document.getElementById(s); if (e) e.classList.add('hidden'); }
  levelStart(level); const o = document.getElementById('objstart'); if (o) o.classList.add('hidden'); S.gate = null;
  const me = mineSide(), foeSide = ['blue', 'red', 'grey'].find(s => s !== me && hostile(me, s));
  const meT = me === 'blue' ? 'F18' : me === 'red' ? 'J10' : 'YF23', foeT = me === 'blue' ? 'J10' : 'F18';
  return { me, foeSide, meT, foeT };
}, level);

for (const vp of [{ width: 1366, height: 1024 }, { width: 1920, height: 1080 }]) {
  const tag = `${vp.width}x${vp.height}`;
  const { page, errors } = await openGame(browser, { seed: 31, viewport: vp });

  // --- kill credit, and who does not earn it
  const credit = await page.evaluate((s) => {
    S.units = [];
    const shooter = addUnit(s.meT, 5200, 1900, { side: s.me }), vid = shooter.vid;
    const foe = addUnit(s.foeT, 5200, 1860, { side: s.foeSide }); foe.killFrom = shooter.id; kill(foe, 'missile');
    const one = S.lv.kc[vid] || 0;
    const ff = addUnit(s.foeT, 5200, 1850, { side: s.foeSide }); ff.killFrom = shooter.id; kill(ff, 'flameout');
    const fr = addUnit(s.meT, 5200, 1840, { side: s.me }); fr.killFrom = shooter.id; kill(fr, 'missile');
    return { one, afterFlameout: S.lv.kc[vid] || 0, afterFriendly: S.lv.kc[vid] || 0 };
  }, await setup(page, 'B1'));
  T.ok(credit.one === 1, `${tag}: a hostile kill credits the shooter`, credit);
  T.ok(credit.afterFlameout === 1, `${tag}: a flameout earns no one credit`, credit);
  T.ok(credit.afterFriendly === 1, `${tag}: a friendly-fire loss earns no credit`, credit);

  // --- rank thresholds and effect sizes (Veteran 3, Elite 7, Heroic 12)
  const ranks = await page.evaluate((s) => {
    S.units = []; const u = addUnit(s.meT, 5200, 1900, { side: s.me }), v = u.vid, out = {};
    for (const k of [0, 2, 3, 6, 7, 11, 12]) { S.lv.kc[v] = k; out['r' + k] = rankOf(u); }
    S.lv.kc[v] = 12; out.hit = +vetHit(u).toFixed(3); out.eva = +vetEva(u).toFixed(3); out.turn = +vetTurn(u).toFixed(3);
    S.lv.kc[v] = 0; out.plainHit = vetHit(u); out.plainEva = vetEva(u); out.plainTurn = vetTurn(u);
    return out;
  }, await setup(page, 'B1'));
  T.ok(ranks.r0 === 0 && ranks.r2 === 0 && ranks.r3 === 1 && ranks.r6 === 1 && ranks.r7 === 2 && ranks.r11 === 2 && ranks.r12 === 3,
    `${tag}: rankOf steps through Veteran (3), Elite (7) and Heroic (12) kills`, ranks);
  T.ok(ranks.hit > 1 && ranks.eva < 1 && ranks.turn < 1, `${tag}: a rank adds hit chance and evasion and shortens turnaround`, ranks);
  T.ok(ranks.plainHit === 1 && ranks.plainEva === 1 && ranks.plainTurn === 1, `${tag}: an unranked aircraft has no bonus`, ranks);

  // --- the war (no level) earns no ranks and no bonus
  const war = await page.evaluate(() => {
    newGame(Object.assign({}, cfg, FIXED, { side: 'blue' }));
    const u = addUnit('F18', 100, 100, { side: 'blue' });
    return { lv: !!S.lv, rank: rankOf(u), hit: vetHit(u), eva: vetEva(u), turn: vetTurn(u) };
  });
  T.ok(!war.lv && war.rank === 0 && war.hit === 1 && war.eva === 1 && war.turn === 1, `${tag}: no ranks or bonus in the war`, war);

  // --- a shot in the air credits its pilot even after they have trapped aboard (identity kept in S.vmap)
  const late = await page.evaluate((s) => {
    S.units = [];
    const shooter = addUnit(s.meT, 5200, 1900, { side: s.me }), vid = shooter.vid, id = shooter.id;
    S.byId.delete(id); S.units = S.units.filter(u => u.id !== id);     // she has gone back aboard: off the live list
    const foe = addUnit(s.foeT, 5200, 1860, { side: s.foeSide }); foe.killFrom = id; kill(foe, 'missile');
    return { credited: S.lv.kc[vid] || 0, vmap: !!(S.vmap && S.vmap.get(id)) };
  }, await setup(page, 'B1'));
  T.ok(late.credited === 1 && late.vmap, `${tag}: a missile still in the air credits a pilot who has trapped aboard`, late);

  // --- a veteran turned round keeps her rank, and her turnaround is shorter
  const trap = await page.evaluate((s) => {
    const me = s.me;
    let jet = S.units.find(u => u.alive && u.side === me && vetType(u.type) && u.T.deck) || addUnit('F18', 5000, 2000, { side: me });
    const vid = jet.vid; S.lv.kc[vid] = 8;                             // Elite (7 kills or more)
    const base = 15, eta = S.t + base * vetTurn(jet), shorter = +(eta - S.t).toFixed(2);
    jet.alive = false;                                                 // she has trapped aboard: only the turn record carries her now
    S.lv.turn.push({ type: jet.type, side: jet.side, cs: jet.cs, grp: jet.lvGrp, deck: 1, field: null, vid, eta });
    if (!carriersOf(me).some(c => c.alive)) addUnit(me === 'red' ? 'CV' : 'CVN', 5000, 2000, { side: me, cvi: 0, orbit: [5000, 2000], home: [5000, 2000] });
    S.t = eta + 0.1; stepLevel(0.02);
    const back = S.units.find(u => u.alive && u.vid === vid);
    return { shorter, backRank: back ? rankOf(back) : null, keptVid: !!back };
  }, await setup(page, 'B1'));
  T.ok(trap.shorter === 12.6, `${tag}: an Elite's deck turnaround is 12.6 minutes, not 15`, trap);
  T.ok(trap.keptVid && trap.backRank === 2, `${tag}: a veteran turned round keeps her rank`, trap);

  // --- carry-over store: a Blue-1 win keeps its F/A-18E survivors under the level's own id
  const store = await page.evaluate((s) => {
    try { progReset(); } catch (e) {}
    const me = s.me;
    const jets = S.units.filter(u => u.alive && u.side === me && u.type === 'F18').slice(0, 2);
    while (jets.length < 2) { const j = addUnit('F18', 5000 + jets.length * 5, 2000, { side: me }); jets.push(j); }
    S.lv.kc[jets[0].vid] = 9; S.lv.kc[jets[1].vid] = 4;
    const deck = addUnit('F18', 5000, 2000, { side: me }); S.lv.kc[deck.vid] = 6; deck.alive = false;   // on deck at the end: a survivor
    S.lv.turn.push({ type: 'F18', side: me, cs: 'DECK', grp: deck.lvGrp, deck: 1, vid: deck.vid, eta: S.t + 5 });
    const low = addUnit('F18', 5010, 2000, { side: me }); S.lv.kc[low.vid] = 1;                        // below Veteran: dropped
    PROG.blue.vets.B5 = { F18: [20] };                                                                 // a later level's ace, which a B1 replay must not touch
    progWin(S.lv);
    return { b1: (PROG.blue.vets.B1 && PROG.blue.vets.B1.F18) || null, b5: (PROG.blue.vets.B5 && PROG.blue.vets.B5.F18) || null };
  }, await setup(page, 'B1'));
  T.ok(JSON.stringify(store.b1) === '[9,6,4]', `${tag}: a win stores its survivors under its own level id, high-to-low (deck pilot kept, rookie dropped)`, store);
  T.ok(JSON.stringify(store.b5) === '[20]', `${tag}: replaying a level leaves a later level's veterans untouched`, store);

  // --- carry-over seed via the pool: the next level reads the previous won level's vets, and levelAdd pops from the pool
  //     best-first (B2 fields no F/A-18Es in Act I, so we add some via levelAdd to exercise the mechanism)
  const seed = await page.evaluate(() => {
    PROG.blue.vets = { B1: { F18: [9, 6, 4] } }; PROG.blue.won = { B1: 1 };
    levelStart('B2');
    for (let i = 0; i < 3; i++) levelAdd('F18', 5000 + i * 5, 2000, { side: 'blue' });
    const seeded = S.units.filter(u => u.alive && u.side === 'blue' && u.type === 'F18').map(u => S.lv.kc[u.vid] || 0).sort((a, b) => b - a);
    return { seeded: seeded.slice(0, 3), pool: S.lv.vetPool };
  });
  T.ok(JSON.stringify(seed.seeded) === '[9,6,4]', `${tag}: levelAdd pops from the core-force pool, best first`, seed);

  // --- core-force pool: veterans carry across a level that does not field their type. B2 never fields F-18, so progWin
  //     merges the unused F-18 pool entries into B2's vets. Then B3 (which fields F-18) reads them from B2.
  const bank = await page.evaluate(() => {
    progReset();
    PROG.blue.won = { B1: 1 };
    PROG.blue.vets = { B1: { F18: [9, 6] } };
    levelStart('B2');
    // B2 has no F-18 units, so the pool's F-18 entries are unused; win and check the merge
    progWin(S.lv);
    const b2f18 = (PROG.blue.vets.B2 && PROG.blue.vets.B2.F18) || null;
    // now start B2 again with the merged vets and add F-18s — they should get the aces
    PROG.blue.won.B2 = 1;
    levelStart('B2');
    for (let i = 0; i < 3; i++) levelAdd('F18', 5000 + i * 5, 2000, { side: 'blue' });
    const seeded = S.units.filter(u => u.alive && u.side === 'blue' && u.type === 'F18').map(u => S.lv.kc[u.vid] || 0).sort((a, b) => b - a);
    return { b2f18, seeded: seeded.slice(0, 3) };
  });
  T.ok(JSON.stringify(bank.b2f18) === '[9,6]', `${tag}: progWin merges unused pool entries into the level's vets`, bank);
  T.ok(JSON.stringify(bank.seeded) === '[9,6,0]', `${tag}: pool-carried aces seed the next level's aircraft of their type`, bank);

  // --- core-force pool: aces whose type was fielded and all died do not carry forward (pool entries were popped and used)
  const died = await page.evaluate(() => {
    progReset();
    PROG.blue.won = { B1: 1 };
    PROG.blue.vets = { B1: { F18: [9, 6] } };
    levelStart('B2');
    // add F-18s via levelAdd so they pop the pool's F-18 entries, then kill them all
    const jets = []; for (let i = 0; i < 2; i++) jets.push(levelAdd('F18', 5000 + i * 5, 2000, { side: 'blue' }));
    for (const j of jets) kill(j, 'missile');
    progWin(S.lv);
    const b2f18 = (PROG.blue.vets.B2 && PROG.blue.vets.B2.F18) || null;
    return { b2f18 };
  });
  T.ok(died.b2f18 === null, `${tag}: aces whose type was fielded and all died do not carry through`, died);

  // --- surplus pool entries carry forward: if the level fields fewer aircraft than the pool has, the extras survive
  const surplus = await page.evaluate(() => {
    progReset();
    PROG.blue.won = { B1: 1 };
    PROG.blue.vets = { B1: { F18: [9, 6, 4, 3, 2] } };
    levelStart('B2');
    // only 2 F-18s fielded — 3 aces stay in the pool
    for (let i = 0; i < 2; i++) levelAdd('F18', 5000 + i * 5, 2000, { side: 'blue' });
    progWin(S.lv);
    const b2f18 = (PROG.blue.vets.B2 && PROG.blue.vets.B2.F18) || null;
    return { b2f18 };
  });
  T.ok(surplus.b2f18 && surplus.b2f18.length === 5, `${tag}: surplus pool entries carry forward when fewer aircraft are fielded than the pool has`, surplus);

  // --- a within-visual-range (gun/dogfight) kill credits the shooter too (the merge sets killFrom)
  const merge = await page.evaluate((s) => {
    S.units = [];
    const win = addUnit(s.meT, 5200, 1900, { side: s.me }); win.wvr = 4; win.bvr = 0;        // armed for the merge
    const vid = win.vid;
    const prey = addUnit(s.foeT, 5200.3, 1900, { side: s.foeSide }); prey.wvr = 0; prey.bvr = 0; prey.gunB = 0;   // defenceless
    buildCaches();                                                                           // so the merge step sees the pair
    let died = false; for (let i = 0; i < 400 && !died; i++) { resolveMerges(0.2); died = !prey.alive; }
    return { died, killFrom: prey.killFrom === win.id, credited: S.lv.kc[vid] || 0 };
  }, await setup(page, 'B1'));
  T.ok(merge.died && merge.killFrom && merge.credited === 1, `${tag}: a gun/dogfight kill credits the pilot who made it`, merge);

  // --- the real recovery path: a veteran flown home lands into S.lv.turn with her vid and a short turnaround, and comes back ranked
  const home = await page.evaluate((s) => {
    const me = s.me;
    const cv = carriersOf(me).find(c => c.alive); if (!cv) return { skip: 'no carrier' };
    const jet = addUnit('F18', cv.x + 2, cv.y + 2, { side: me, cs: 'ACE' });
    const vid = jet.vid; S.lv.kc[vid] = 8;                                   // Elite (7 or more)
    jet.bvr = 0; jet.wvr = 0; jet.asm = 0; jet.agm = 0; jet.fuel = 1; jet.lvHome = 1;   // dry and heading home
    let landed = false; for (let i = 0; i < 2000 && !landed; i++) { levelHome(jet, 0.02); landed = !jet.alive; }
    const rec = (S.lv.turn || []).find(g => g.vid === vid);
    const dt = rec ? +(rec.eta - S.t).toFixed(1) : null;
    let backRank = null;
    if (rec) { S.t = rec.eta + 0.1; stepLevel(0.02); const back = S.units.find(u => u.alive && u.vid === vid); backRank = back ? rankOf(back) : null; }
    return { landed, hasRec: !!rec, deck: rec && !!rec.deck, dt, backRank };
  }, await setup(page, 'B1'));
  T.ok(home.landed && home.hasRec && home.dt === 12.6, `${tag}: a veteran flown home lands into the turn queue with her vid and a 12.6-minute deck turnaround`, home);
  T.ok(home.backRank === 2, `${tag}: she comes back off the deck still an Elite`, home);

  // --- a save and reload mid-level keeps the tallies
  const save = await page.evaluate((s) => {
    S.units = []; const u = addUnit(s.meT, 5200, 1900, { side: s.me }); S.lv.kc[u.vid] = 7;
    const before = rankOf(u);
    const S2 = saveDec(saveEnc(S)); saveFix();
    const kc2 = S2.lv && S2.lv.kc, u2 = S2.units.find(x => x.id === u.id);
    const kept = !!(kc2 && u2 && kc2[u2.vid] === 7);
    return { before, kept };
  }, await setup(page, 'B1'));
  T.ok(save.before === 2 && save.kept, `${tag}: the kill tally survives a save and reload`, save);

  // --- chevrons stay on your own side: an enemy flight shows none (strict fog)
  const fog = await page.evaluate((s) => {
    S.units = [];
    const mine = addUnit(s.meT, 5200, 1900, { side: s.me }); S.lv.kc[mine.vid] = 12;
    const foe = addUnit(s.foeT, 4000, 1900, { side: s.foeSide }); S.lv.kc[foe.vid] = 12;   // just as decorated, were it shown
    return { ownRank: flightRank([mine]), foeRank: flightRank([foe]), foeUnknown: unknownContact(foe) };
  }, await setup(page, 'B1'));
  T.ok(fog.ownRank === 3, `${tag}: your own veteran flight shows its rank`, fog);
  T.ok(fog.foeRank === 0, `${tag}: an enemy flight shows no chevrons under fog`, fog);

  // --- it all draws without error
  await page.evaluate(() => { S.sel = S.units.filter(u => u.side === mineSide()).slice(0, 3).map(u => u.id); draw(); hud(); });
  T.ok(!errors.length, `${tag}: no page errors`, errors.slice(0, 3));
}
await browser.close();
T.done();
