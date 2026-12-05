// Shared helpers for the headless tests.
// The pattern (handoff §3): seed Math.random and stub requestAnimationFrame before the page loads, open the game file
// over file://, call newGame(...), run step(0.02) 50 times per game minute, and read S and battleResult().
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// GAME=reference runs the suite against the untouched original; the default is the game being built
export const GAME_FILE = process.env.GAME === 'reference' ? resolve(ROOT, 'reference/Operation_Falcon_Sweep.html') : resolve(ROOT, 'divide-and-conquer.html');

// Playwright's own download may be blocked (no network): fall back to a Chromium already on the machine
function chromiumPath() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  for (const p of ['/opt/pw-browsers/chromium/chrome-linux64/chrome', '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome']) if (existsSync(p)) return p;
  return undefined;
}
export async function launch() {
  const executablePath = chromiumPath();
  try { return await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {}); }
  catch (e) { return await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : { args: ['--no-sandbox'] }); }
}

// A page with a seeded Math.random (mulberry32) and no animation loop, so only the test advances time.
export async function openGame(browser, { seed = 1, viewport = { width: 1366, height: 1024 }, file = GAME_FILE } = {}) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.addInitScript(s => {
    window.__seed = s >>> 0;
    window.__rng = function () { let t = window.__seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    Math.random = window.__rng;
    window.requestAnimationFrame = () => 0;        // nothing runs on its own
  }, seed);
  await page.goto('file://' + file);
  await page.waitForFunction(() => typeof newGame === 'function');
  return { page, errors, ctx };
}

// Runs the war for `minutes` of game time in 0.02-minute steps (50 a minute); stops when the battle is over.
// Returns the number of steps run. Errors thrown inside a step are collected, not fatal, so a soak reports them all.
export async function run(page, minutes, { every = 0, onTick } = {}) {
  return await page.evaluate(({ minutes }) => {
    const n = Math.round(minutes * 50); let i = 0; const errs = window.__stepErrs = window.__stepErrs || [];
    for (; i < n; i++) {
      if (S.over) break;
      try { step(0.02); } catch (e) { if (errs.length < 20) errs.push(String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); if (errs.length >= 20) break; }
    }
    return i;
  }, { minutes });
}
export const stepErrors = page => page.evaluate(() => window.__stepErrs || []);

// A tiny test runner: prints PASS/FAIL per check and sets the exit code.
export function suite(name) {
  const t0 = Date.now(); const res = { name, pass: 0, fail: 0, fails: [] };
  return {
    ok(cond, label, detail) { if (cond) { res.pass++; console.log('  PASS ' + label); } else { res.fail++; res.fails.push(label); console.log('  FAIL ' + label + (detail !== undefined ? '  -> ' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) : '')); } },
    note(s) { console.log('  .... ' + s); },
    done() { console.log(`${res.fail ? 'FAILED' : 'ok'}: ${name}  ${res.pass} passed, ${res.fail} failed  (${((Date.now() - t0) / 1000).toFixed(1)}s)`); if (res.fail) process.exitCode = 1; return res; },
  };
}
