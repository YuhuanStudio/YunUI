// Usage: node shoot.mjs <outdir-suffix>   (needs dev/prod server on PORT)
import { webkit } from "../../site/node_modules/@playwright/test/index.mjs";
import { mkdirSync } from "node:fs";
const PORT = process.env.PORT ?? 3990, tag = process.argv[2] ?? "before";
const out = new URL(`./shots/${tag}/`, import.meta.url).pathname; mkdirSync(out, { recursive: true });
const browser = await webkit.launch();
const sections = ["button","button-states","input","toggles","select","badge","alert","tabs","card","table","overlays","misc"];
for (const [w, h] of [[1440, 1000], [402, 874]]) for (const theme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 500 });
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  const n = `${w}-${theme}`;
  const open = async () => { await page.goto(`http://localhost:${PORT}/gallery`); await page.waitForSelector("[data-g]"); await page.waitForTimeout(600); };
  await open();
  for (const s of sections) await page.locator(`[data-g=${s}]`).screenshot({ path: `${out}${n}-${s}.png` });
  // states
  await page.hover("#btn-hover"); await page.waitForTimeout(250);
  await page.locator("[data-g=button-states]").screenshot({ path: `${out}${n}-state-hover.png` });
  const b = await page.locator("#btn-press").boundingBox();
  await page.mouse.move(b.x + 5, b.y + 5); await page.mouse.down(); await page.waitForTimeout(250);
  await page.locator("[data-g=button-states]").screenshot({ path: `${out}${n}-state-pressed.png` }); await page.mouse.up();
  await page.keyboard.press("Tab"); await page.focus("#btn-focus"); await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab"); await page.waitForTimeout(200);
  await page.locator("[data-g=button-states]").screenshot({ path: `${out}${n}-state-focus.png` });
  await page.focus("#in-focus"); await page.waitForTimeout(200);
  await page.locator("[data-g=input]").screenshot({ path: `${out}${n}-state-input-focus.png` });
  // overlays
  for (const id of ["open-dialog","open-menu","open-popover","open-tooltip","open-sheet","open-sheet-long","open-modal","open-toast"]) {
    await open();
    if (id === "open-tooltip") await page.hover("#" + id); else await page.click("#" + id);
    await page.waitForTimeout(id === "open-tooltip" ? 1200 : 500);
    await page.screenshot({ path: `${out}${n}-${id}.png` });
  }
  await ctx.close();
}
await browser.close();
