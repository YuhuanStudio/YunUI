// node research/design-iteration/bench/run.mjs <built dir> [screens|catalog|growth]
// THROTTLE=1|4 (Chromium), ENGINE=webkit, PHONE=1, ONLY=chat,lists, MINUTES=10 (growth).
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
const require = createRequire(fileURLToPath(new URL("../../../site/package.json", import.meta.url)));
const { chromium, webkit } = require("@playwright/test");
const dir = process.argv[2] ?? "/tmp/yunui-bench";
const what = process.argv[3] ?? "screens";
const types = { js: "text/javascript", css: "text/css", html: "text/html" };
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://x").pathname;
  const file = `${dir}${path === "/" ? "/index.html" : path}`;
  if (!existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[file.split(".").pop()] ?? "application/octet-stream" });
  res.end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
const engine = process.env.ENGINE === "webkit" ? webkit : chromium;
const browser = await engine.launch();
async function open(query) {
  const page = await browser.newPage(process.env.PHONE ? { viewport: { width: 390, height: 844 }, isMobile: engine === chromium, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => console.log("  pageerror", e.message.slice(0, 200)));
  if (engine === chromium) { const cdp = await page.context().newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.THROTTLE ?? 4) }); await cdp.send("Performance.enable"); page.cdp = cdp; }
  await page.goto(base + query);
  await page.waitForFunction(() => window.__ready, null, { timeout: 180000 });
  return page;
}
// A locator by role walks all of a long page (70 ms of script at 4x for a thousand rows), inside the measured
// window and in the long tasks and dropped frames. The target is found before, and only pressed while measuring.
async function aim(page, locator) {
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const box = await locator.boundingBox();
  return () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
const metrics = async (page) => (page.cdp ? Object.fromEntries((await page.cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value])) : {});
const reset = (page) => page.evaluate(() => { const c = window.__c; c.commits = c.ms = c.renders = c.rafs = c.timeouts = 0; c.by = {}; c.long.length = 0; c.events.length = 0; window.__count = true; });
// `quiet` counts no frames: asking for every frame makes each one update the running animations (120 style
// recalculations in 2 s of an idle page that does 10 without it).
async function measure(page, label, act, { quiet = false } = {}) {
  await reset(page);
  const a = await metrics(page);
  const t = Date.now();
  await page.evaluate((quiet) => { const f = (window.__frames = []); if (quiet) return; let p = performance.now(); const s = (n) => { f.push(n - p); p = n; if (window.__count) window.__raf0(s); }; window.__raf0(s); }, quiet);
  await act();
  await page.evaluate(() => window.__painted());
  const b = await metrics(page);
  const out = await page.evaluate(() => { window.__count = false; const c = window.__c; const f = window.__frames; return { commits: c.commits, renders: c.renders, commitMs: +(c.ms / (c.commits || 1)).toFixed(2), frames: f.length, dropped: f.reduce((n, d) => n + Math.max(0, Math.round(d / 16.7) - 1), 0), longest: Math.round(Math.max(0, ...c.long)), inp: Math.max(0, ...c.events), timers: c.timeouts, rafs: c.rafs - f.length, top: Object.entries(c.by).sort((x, y) => y[1] - x[1]).slice(0, 8).map(([k, v]) => `${k}:${v}`).join(" ") }; });
  if (b.TaskDuration) Object.assign(out, { layouts: b.LayoutCount - a.LayoutCount, styles: b.RecalcStyleCount - a.RecalcStyleCount, styleMs: Math.round((b.RecalcStyleDuration - a.RecalcStyleDuration) * 1000), busyPct: Math.round(((b.TaskDuration - a.TaskDuration) * 100000) / (Date.now() - t)) });
  console.log(`  ${label.padEnd(26)}`, Object.entries(out).map(([k, v]) => `${k}=${v}`).join(" "));
  return out;
}
if (what === "catalog") {
  const page = await open("");
  const names = process.env.ONLY ? process.env.ONLY.split(",") : await page.evaluate(() => window.__catalog.names);
  const rows = [];
  for (const name of names) {
    const row = await page.evaluate((n) => window.__catalog.measure(n), name).catch((e) => ({ name, error: e.message.slice(0, 90) }));
    rows.push(row);
    if (rows.length % 25 === 0) console.log(rows.length, "of", names.length);
  }
  writeFileSync(`${dir}/catalog.json`, JSON.stringify(rows, null, 1));
  console.log("measured", rows.filter((r) => !r.error).length, "failed", rows.filter((r) => r.error).length);
} else if (what === "growth") {
  // the same things over and over: the heap, the listeners and the nodes must come back to where they were
  const page = await open("?s=shell");
  await page.cdp?.send("HeapProfiler.enable");
  const read = async () => { await page.cdp?.send("HeapProfiler.collectGarbage"); const m = await metrics(page); return `heap ${((m.JSHeapUsedSize ?? 0) / 1e6).toFixed(1)} MB nodes ${m.Nodes ?? "?"} listeners ${m.JSEventListeners ?? "?"} window-listeners ${await page.evaluate(() => window.__c.listeners)}`; };
  const minutes = Number(process.env.MINUTES ?? 10);
  let rounds = 0;
  const start = Date.now();
  let next = 0;
  while (Date.now() - start <= minutes * 60000) {
    if (Date.now() - start >= next) { console.log(`  minute ${Math.round((Date.now() - start) / 60000)} round ${rounds}: ${await read()}`); next += 120000; }
    for (const w of ["dialog", "sheet", "palette"]) {
      await page.getByRole("button", { name: `Open ${w}` }).click();
      await page.keyboard.press("Escape");
      // an Escape sent before the layer listens is counted and said, not waited on for ever
      await page.waitForFunction(() => !document.querySelector("[role=dialog]"), null, { timeout: 5000 }).catch(async () => {
        console.log(`  round ${rounds}: ${w} still open after Escape`);
        await page.evaluate(() => window.__ops.closeAll());
        await page.waitForFunction(() => !document.querySelector("[role=dialog]"));
      });
    }
    await page.getByRole("button", { name: "Open dialog" }).hover();
    await page.evaluate(() => { window.__ops.theme(); window.__ops.brand(); });
    rounds += 1;
  }
  console.log(`  end round ${rounds}: ${await read()}`);
} else {
  const screens = (process.env.ONLY ?? "chat,agent,dashboard,lists,forms,shell").split(",");
  for (const s of screens) {
    const page = await open(`?s=${s}${process.env.VARIANT ? `&v=${process.env.VARIANT}` : ""}${process.env.N ? `&n=${process.env.N}` : ""}`);
    console.log(s, await page.evaluate(() => `mount=${window.__mount.toFixed(0)}ms nodes=${document.getElementsByTagName("*").length} listeners=${window.__c.listeners} observers=${window.__c.observers} intervals=${window.__c.intervals.size}`));
    await page.waitForTimeout(1500);
    await measure(page, "idle 5 s", () => page.waitForTimeout(5000), { quiet: true });
    if (s === "chat") {
      await measure(page, "type 30 keys", () => page.locator("textarea").first().pressSequentially("typing into the composer here ", { delay: 40 }));
      await measure(page, "stream 80/s for 10 s", () => page.evaluate(() => window.__ops.stream(80, 10)));
      await measure(page, "stream + typing", () => Promise.all([page.evaluate(() => window.__ops.stream(80, 6)), page.locator("textarea").first().pressSequentially("meanwhile typing text ", { delay: 100 })]));
      await measure(page, "fast scroll 200 messages", () => page.evaluate(() => new Promise((done) => { const box = document.querySelector("[data-scroll-container]"); let i = 0; const step = () => { box.scrollTop += i < 60 ? -900 : 900; (i += 1) < 120 ? window.__raf0(step) : done(); }; window.__raf0(step); })));
      await measure(page, "hidden tab while streaming", async () => { const run = page.evaluate(() => window.__ops.stream(80, 4)); const other = await browser.newPage(); await other.bringToFront(); await other.waitForTimeout(2500); await page.bringToFront(); await run; await other.close(); });
      await measure(page, "scroll up and back", async () => { await page.mouse.move(640, 300); for (let i = 0; i < 20; i++) await page.mouse.wheel(0, -600); for (let i = 0; i < 20; i++) await page.mouse.wheel(0, 600); await page.waitForTimeout(500); });
    }
    if (s === "agent" || s === "dashboard") {
      await measure(page, "10 data updates", async () => { for (let i = 0; i < 10; i++) { await page.evaluate(() => window.__ops.tick()); await page.waitForTimeout(100); } });
    }
    if (s === "dashboard") await measure(page, "hover across charts", async () => { for (let y = 250; y < 800; y += 180) for (let x = 40; x < 1240; x += 40) await page.mouse.move(x, y); });
    if (s === "lists") {
      await measure(page, "sort", () => page.evaluate(() => window.__ops.sort()));
      await measure(page, "filter, 3 keys", () => page.getByLabel("filter").pressSequentially("m 9", { delay: 200 }));
      // the fill brings a thousand rows back: waited for, or its events are read as the next step's INP
      await page.getByLabel("filter").fill("");
      await page.evaluate(() => window.__painted());
      await page.waitForTimeout(1000);
      await measure(page, "select all", () => page.evaluate(() => window.__ops.all()));
      await measure(page, "check one row", await aim(page, page.getByRole("checkbox", { name: "Item 3", exact: true })));
      await measure(page, "hover sweep over rows", async () => { for (let y = 80; y < 860; y += 13) await page.mouse.move(200 + (y % 5) * 150, y); });
      await measure(page, "fast scroll", () => page.evaluate(() => new Promise((done) => { let i = 0; const step = () => { scrollBy(0, i < 60 ? 600 : -600); (i += 1) < 120 ? window.__raf0(step) : done(); }; window.__raf0(step); })));
      await page.evaluate(() => scrollTo(0, 0));
      const more = await aim(page, page.getByRole("button", { name: "More" }).nth(4));
      await measure(page, "open a row menu", async () => { await more(); await page.waitForTimeout(300); });
      await page.keyboard.press("Escape");
    }
    if (s === "datatable") {
      await measure(page, "sort", () => page.getByRole("button", { name: "Size" }).click());
      await measure(page, "check one row", await aim(page, page.getByRole("checkbox").nth(3)));
      await measure(page, "select all", await aim(page, page.getByRole("checkbox").first()));
    }
    if (s === "gallery") {
      await measure(page, "select one", () => page.evaluate(() => window.__ops.one()));
      await measure(page, "parent rerender", () => page.evaluate(() => window.__ops.tick()));
    }
    if (s === "picker") {
      await measure(page, "open", async () => { await page.getByRole("button", { name: "pick" }).or(page.getByRole("combobox", { name: "pick" })).first().click(); await page.waitForTimeout(300); });
      await measure(page, "type 4 keys", () => page.keyboard.type("n 42", { delay: 150 }));
      await measure(page, "20 arrows", async () => { for (let i = 0; i < 20; i++) await page.keyboard.press("ArrowDown"); });
    }
    if (s === "forms") {
      await measure(page, "type 10 keys", () => page.getByLabel("f0", { exact: true }).pressSequentially("abcdefghij", { delay: 80 }));
      await measure(page, "toggle a switch", () => page.getByRole("switch", { name: "f3", exact: true }).click());
    }
    if (s === "shell") {
      for (const what of ["dialog", "sheet", "palette"]) {
        await measure(page, `open ${what}`, async () => { await page.getByRole("button", { name: `Open ${what}` }).click(); await page.waitForTimeout(400); });
        if (what === "palette") await measure(page, "palette type + arrows", async () => { await page.keyboard.type("Command 1", { delay: 50 }); for (let i = 0; i < 5; i++) await page.keyboard.press("ArrowDown"); });
        await page.keyboard.press("Escape"); await page.evaluate(() => window.__ops.closeAll()); await page.waitForTimeout(400);
      }
      await measure(page, "theme switch", () => page.evaluate(() => window.__ops.theme()));
      await measure(page, "brand switch", () => page.evaluate(() => window.__ops.brand()));
      const before = await page.evaluate(() => ({ l: window.__c.listeners, o: window.__c.observers, n: document.getElementsByTagName("*").length }));
      for (let i = 0; i < 17; i++) for (const w of ["dialog", "sheet", "palette"]) { await page.getByRole("button", { name: `Open ${w}` }).click(); await page.keyboard.press("Escape"); if (w === "palette") await page.evaluate(() => window.__ops.closeAll()); await page.waitForFunction(() => !document.querySelector("[role=dialog]")); }
      console.log("  after 51 open/close      ", await page.evaluate((b) => `listeners +${window.__c.listeners - b.l} observers +${window.__c.observers - b.o} nodes +${document.getElementsByTagName("*").length - b.n}`, before));
    }
    await page.close();
  }
}
await browser.close();
server.close();
