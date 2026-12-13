// The Grey Team's strike groups (the designer, 6 December): Habakkuk's group is Strike group 1, the Ulyanovsks' Sea groups
// 1 to 3, the CL-1201s' Air groups 1 to 3, each placed whole as its order of battle prescribes, with one card for it. The
// arsenal ships carry no US prefix, and the banner carries the game's name.
import { launch, openGame, run, suite } from './lib.mjs';
const T = suite('t26 Grey strike groups, names and banner');
const browser = await launch();
const { page, errors } = await openGame(browser, { seed: 3, viewport: { width: 1366, height: 1024 } });

const nm = await page.evaluate(() => ({ groups: FORCES.oob.teams.find(t => t.side === 'grey').groups.map(g => g.name), as: TYPE.AS01.n, pack: FORCES.byId('as01').name,
  banner: el('banner').textContent }));
T.ok(nm.groups.join() === 'Strike group 1,Sea group 1,Sea group 2,Sea group 3,Air group 1,Air group 2,Air group 3', 'the Grey groups are Strike group 1, Sea groups 1–3 and Air groups 1–3', nm.groups);
T.ok(!/USS/.test(nm.as + nm.pack) && /New York/.test(nm.as), 'the arsenal ships carry no US prefix', nm);
T.ok(nm.banner === 'Divide & Conquer: Indo-Pacific', 'the banner carries the game\'s name', nm.banner);

await page.evaluate(() => {
  for (const s of ['brief', 'debrief', 'night']) el(s).classList.add('hidden');
  LEVELS.X = { id: 'X', name: 'Strike groups', theatre: 'philsea', player: 'grey', sides: ['grey', 'blue', 'red'],
    points: { a: [5200, 1800], b: [5350, 1700], c: [5350, 1900] }, zones: {}, home: { blue: 'east', red: 'west' },
    start: { grey: [{ group: 'g-habakkuk', form: 'group', at: 'a' }, { group: 'g-uly1', form: 'group', at: 'b' }, { group: 'g-cl1201-1', form: 'group', at: 'c', order: { at: 'c' } },
                    { group: 'g-uly1', take: { YAK44: 1 }, at: 'b', order: { at: 'b' } }] },
    win: [{ type: 'killCount', side: 'grey', n: 99, cls: 'fighter', by: 999 }], lose: [] };
  levelStart('X'); S.speed = 1;
});
await run(page, 0.5);
const g = await page.evaluate(() => {
  const by = l => { const k = Object.keys(S.lv.grp).find(k => S.lv.grp[k].label === l); const c = {}; for (const u of S.units.filter(u => u.lvGrp === k)) c[u.type] = (c[u.type] || 0) + 1; return { c, n: S.lv.grp[k].n, tab: S.lv.grp[k].tab }; };
  const cvs = S.cvgs.map(c => c.type), esc = S.units.filter(u => u.screen && u.side === 'grey');
  return { sg: by('Strike group 1'), s1: by('Sea group 1'), a1: by('Air group 1'), wing: Object.values(S.lv.grp).map(x => x.label), cvs,
    escOk: esc.every(u => S.cvgs[u.cvi] && S.cvgs[u.cvi].lvGrp === u.lvGrp), helos: S.units.filter(u => u.type === 'KA29').every(h => byId(h.ship) && byId(h.ship).type === 'ANCHAR' && byId(h.ship).lvGrp === h.lvGrp),
    load: S.units.filter(u => u.T.flycv).map(u => flyAboard(u)), cards: [...document.querySelectorAll('#roster .chip[data-lg] .cid')].map(c => c.textContent) };
});
T.ok(JSON.stringify(g.sg.c) === JSON.stringify({ HABAKKUK: 1, AS01: 6, ANCHAR: 12, K278: 1, KA29: 12 }) && g.sg.tab === 'navy',
  'Strike group 1: Habakkuk, 6 arsenal ships, 12 Anchars each with a Ka-29, and the Komsomolets', g.sg);
T.ok(JSON.stringify(g.s1.c) === JSON.stringify({ ULY: 1, AS01: 2, ANCHAR: 4, KA29: 4 }), 'Sea group 1: an Ulyanovsk, 2 arsenal ships and 4 Anchars each with a Ka-29', g.s1);
T.ok(JSON.stringify(g.a1.c) === JSON.stringify({ CL1201: 1, AN225: 4, A380: 8 }) && g.a1.n === 99 && g.a1.tab === 'air' && g.load.slice().sort((a, b) => b - a).join() === '22,8,8,8,8,4,4,4,4,4,4,4,4',
  'Air group 1: a CL-1201 (22 aboard), 4 An-225s (8 each) and 8 A380s (4 each), counted 99 on its card, on the Air Force tab', { a1: g.a1, load: g.load });
T.ok(g.cvs.join() === 'HABAKKUK,ULY' && g.escOk && g.helos, 'each sea group\'s carrier is a Grey deck and her escorts keep station on her; every Ka-29 flies from an Anchar of her own group', g);
T.ok(g.wing.includes('Sea group 1 · Yak-44E'), 'aircraft taken from a sea group\'s wing are carded under the group\'s name', g.wing);

// the whole of Sea group 1 sent north: the carrier goes, the escorts stay in her screen
await page.evaluate(() => { const k = Object.keys(S.lv.grp).find(k => S.lv.grp[k].label === 'Sea group 1'); S.sel = S.units.filter(u => u.lvGrp === k && u.alive && u.T.ship).map(u => u.id);
  const c = S.cvgs[1]; const [x, y] = w2s(c.x, c.y - 40); tapGrey(x, y); });
await run(page, 30);
const mv = await page.evaluate(() => { const c = S.cvgs[1], e = S.units.filter(u => u.cvi === 1 && u.screen && u.side === 'grey'); return { cy: c.y, d: e.map(u => Math.round(dist(u, c))), ord: e.filter(u => u.ordered).length }; });
T.ok(mv.cy < 1690 && mv.ord === 0 && mv.d.every(d => d < 45), 'sent north, Sea group 1 moves as one: its escorts within 45 nm of the Ulyanovsk', mv);

// the air group's formation, from the outline's slot table: the CL-1201 leads, every aircraft in its place round her, on station and when sent
const shape = () => page.evaluate(() => { const fc = S.units.filter(u => u.T.flycv && u.alive), F = S.lv.form[fc[0].formG], L = formLead(F);
  let m = 1e9, off = 0; for (const a of fc) { for (const b of fc) if (a !== b) m = Math.min(m, dist(a, b)); if (a !== L) { const p = formSpot(F, a, L); off = Math.max(off, Math.hypot(a.x - p[0], a.y - p[1])); } }
  const front = fc.filter(u => F.slots[u.id][1] < 0).map(u => u.type).join(), wide = new Set(fc.filter(u => u.type !== 'A380').map(u => F.slots[u.id][0])).size;
  return { n: fc.length, lead: L.type, min: +m.toFixed(2), off: +off.toFixed(2), front, wide, x: Math.round(L.x), y: Math.round(L.y), hdg: +L.hdg.toFixed(2) }; });
const fm = await shape();
T.ok(fm.n === 13 && fm.lead === 'CL1201' && fm.front === '' && fm.wide === 5 && fm.off < 0.01 && fm.min > 5 && fm.min < 8.5,
  'placed by the outline\'s slot table: the CL-1201 leads at the front of the main V, the An-225s behind her on its arms, 1.4 times the real spacing', fm);
await run(page, 5);
const fm1 = await shape();
T.ok(fm1.off < 1, 'on station, circling, every aircraft keeps its place', fm1);
await page.evaluate(() => { const fc = S.units.filter(u => u.T.flycv); S.sel = fc.map(u => u.id); const [x, y] = w2s(5350, 1850); tapGrey(x, y); });
await run(page, 2);
const fm2a = await shape();
await run(page, 18);
const fm2 = await shape();
T.ok(fm2.y < fm.y - 5 && fm2.off < 1 && fm2.min > 5, 'sent north, the group turns and flies there in its places, the V facing the way it flies', { fm2a, fm2 });
// lose the CL-1201: the front An-225 takes the lead and the rest hold their places on her
await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201'); cl.alive = false; });
await run(page, 3);
const fm3 = await shape();
T.ok(fm3.lead === 'AN225' && fm3.off < 1, 'with the CL-1201 lost, an An-225 leads and the group holds together', fm3);
await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201'); cl.alive = true; });

// the fighters it launches fly under its card
const ln = await page.evaluate(() => { const cl = S.units.find(u => u.type === 'CL1201'); cl.flyLaunch = S.t; cl.flyNext = 0; return cl.lvGrp; });
await run(page, 2);
const ln2 = await page.evaluate(k => S.units.filter(u => u.alive && u.mother != null && u.lvGrp === k).length, ln);
T.ok(ln2 > 0, 'the fighters the CL-1201 launches fly under Air group 1\'s card', ln2);

await page.evaluate(() => { delete LEVELS.X; });
T.ok(!errors.length, 'no page errors', errors.slice(0, 3));
await browser.close();
T.done();
