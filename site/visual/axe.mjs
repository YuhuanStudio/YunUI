/**
 * Accessibility sweep — runs axe-core against a running build.
 *
 *   pnpm --filter yunui-site build && pnpm --filter yunui-site start -p 3000
 *   node visual/axe.mjs '[{"name":"/","url":"http://localhost:3000/"}]'
 *   node visual/axe.mjs                 # defaults below
 *
 * Prints per-page violation counts, then an aggregate ordered by impact, with
 * the offending selector and the reason. Kept because the first run of it found
 * a dozen real defects, including a Checkbox that could not be given an
 * accessible name at all.
 *
 * Failed routes and browser runtime errors are failures too: an unrendered
 * page is not an accessibility pass.
 */
import { chromium } from '@playwright/test';
import { assertExpectedPath, assertNoPageErrors, collectPageErrors, exitOnError, gotoChecked, loadAxe, parseJsonList, runAxe, validateAxeTarget } from './sweep-utils.mjs';
const AXE = loadAxe();
const DEFAULT_TARGETS = [
  { name: "/", url: "http://localhost:3000/" },
  { name: "/showcase", url: "http://localhost:3000/showcase" },
  { name: "/showcase mobile", url: "http://localhost:3000/showcase", vp: 390 },
  { name: "/docs", url: "http://localhost:3000/docs" },
  { name: "/changelog", url: "http://localhost:3000/changelog" },
];
let targets;
try { targets = process.argv[2] ? parseJsonList(process.argv[2], 'targets', validateAxeTarget) : DEFAULT_TARGETS; }
catch (error) { exitOnError(error); process.exit(); }
const b = await chromium.launch();
const all = {};
const failures = [];
for (const { name, url, vp } of targets) {
  const p = await b.newPage({ viewport: { width: vp ?? 1440, height: 900 } });
  const errors = collectPageErrors(p);
  try {
    await gotoChecked(p, url, { waitUntil: 'networkidle', timeout: 25000 }, name);
    assertExpectedPath(p, new URL(url).pathname, name);
    await p.waitForTimeout(1200);
    // the showcase draws what is near the screen: ask for all of it, as printing does. A part that comes brings more
    for (let quiet = 0; quiet < 3;) {
      await p.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
      await p.waitForTimeout(400);
      quiet = await p.locator('[data-showcase-demo="waiting"]').count() ? 0 : quiet + 1;
    }
    // what is off the screen is skipped by the browser, its fades stopped halfway: measure it as a reader sees it
    await p.addStyleTag({ content: '[data-showcase-demo]{content-visibility:visible!important}' });
    await p.waitForTimeout(800);
    // On a slow machine parts of the showcase are still waking up now, and a region gets its stop for Tab only then.
    // What is still out of reach after this is reported by axe below, as before.
    await p.waitForFunction(() => ![...document.querySelectorAll('main *')].some((el) => {
      if (el.tabIndex >= 0 || (el.scrollHeight <= el.clientHeight + 14 && el.scrollWidth <= el.clientWidth + 14)) return false;
      const { overflowX, overflowY } = getComputedStyle(el);
      return /auto|scroll/.test(overflowX + overflowY) && !el.querySelector('a[href], button, input, textarea, select, [tabindex="0"]');
    }), undefined, { timeout: 20000, polling: 500 }).catch(() => {});
    // colours are measured once what fades in has come: halfway, a button is 1.7:1
    await p.evaluate(() => Promise.race([
      Promise.allSettled(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished)),
      new Promise((done) => setTimeout(done, 4000)),
    ]).then(() => undefined));
    if (!await p.evaluate(() => Boolean(document.body?.innerText.trim()))) throw new Error('page body is empty');
    const r = await runAxe(p, AXE);
    assertNoPageErrors(errors, name);
    for (const v of r.violations) {
      const key = v.id;
      all[key] ??= { impact: v.impact, help: v.help, pages: new Set(), nodes: [] };
      all[key].pages.add(name);
      for (const n of v.nodes.slice(0, 2)) all[key].nodes.push(`${name}: ${n.target.join(' ')} — ${(n.failureSummary||'').split('\n')[1]?.trim()||''}`.slice(0,190));
    }
    console.log(`${name.padEnd(28)} ${r.violations.length} violation types`);
  } catch (e) { failures.push(`${name}: ${e.message}`); }
  await p.close();
}
await b.close();
console.log('\n=== AGGREGATED ===');
const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
for (const [id, v] of Object.entries(all).sort((a,b)=>(order[a[1].impact]??9)-(order[b[1].impact]??9))) {
  console.log(`\n[${v.impact}] ${id} — ${v.help}`);
  console.log(`  pages: ${[...v.pages].join(', ')}`);
  for (const n of [...new Set(v.nodes)].slice(0,3)) console.log(`   · ${n}`);
}

// Non-zero exit so CI gates on this rather than printing into the void.
const total = Object.keys(all).length;
if (failures.length) console.error(failures.join('\n'));
if (total || failures.length) { console.error(`\n${total} violation type(s), ${failures.length} runtime/route failure(s) — failing.`); process.exit(1); }
