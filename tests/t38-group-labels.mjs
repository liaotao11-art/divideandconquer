// t38 group labels: the inspector shows a ship's full strike-group name instead of just her hull number.
import { launch, openGame, suite } from './lib.mjs';

const browser = await launch();
const T = suite('t38 group labels');

// B1 is the first CSG level; its b-csg5 is placed with form:'csg'.
const { page, errors } = await openGame(browser, { seed: 1 });
await page.evaluate(() => { levelStart('B1'); });
await page.waitForFunction(() => S && S.lv);

const got = await page.evaluate(() => {
  const cvn = S.units.find(u=>u.alive && u.T.carrier && u.side === 'blue' && u.lvGrp);
  const ddg = S.units.find(u=>u.alive && u.T.ship && !u.T.carrier && u.side === 'blue' && u.lvGrp);
  const gLabel = cvn ? (S.lv.grp[cvn.lvGrp] || {}).label : null;
  return {
    hasCvn: !!cvn,
    hasDdg: !!ddg,
    cvnName: cvn ? inspName(cvn) : null,
    cvnUnit: cvn ? inspUnit(cvn) : null,
    ddgName: ddg ? inspName(ddg) : null,
    ddgUnit: ddg ? inspUnit(ddg) : null,
    groupLabel: gLabel,
  };
});

T.ok(got.hasCvn, 'B1 has a Blue carrier in a level group');
T.ok(got.hasDdg, 'B1 has a Blue escort in a level group');
T.ok(/Carrier Strike Group/.test(got.groupLabel || ''), 'CSG chip label is the full "Carrier Strike Group N" name', got.groupLabel);
T.ok(/^George Washington/.test(got.cvnName || ''), 'carrier inspName starts with her name', got.cvnName);
T.ok(got.cvnName && got.cvnName.includes('(Carrier Strike Group'), 'carrier inspName shows the group name in parentheses', got.cvnName);
T.ok(!/\(CVN-/.test(got.cvnName || ''), 'carrier inspName replaces the hull number with the group name', got.cvnName);
T.ok(got.ddgUnit && got.ddgUnit.includes('Carrier Strike Group'), 'escort inspUnit names her full strike group', got.ddgUnit);

T.ok(errors.length === 0, 'no page errors', errors);

T.done();
await browser.close();
