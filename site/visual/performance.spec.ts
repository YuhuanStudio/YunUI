import { expect, test, type Page } from "./test";
import { openShowcase } from "./showcase";

/** React has taken the page over. A runner without a graphics card needs several seconds for the showcase. */
const live = (page: Page) => expect.poll(() => page.locator("#nd-page button").first().evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps"))), { timeout: 20_000 }).toBe(true);

// Budgets, not timings: each is a count that says the same on any machine.

test("a docs page does not grow its script", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "bytes are the same in every engine");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  const scripts = new Set<string>();
  let bytes = 0;
  // files a page asks for and the build does not have
  const missing: string[] = [];
  page.on("response", (response) => { if (response.status() === 404) missing.push(response.url()); });
  cdp.on("Network.responseReceived", (event) => { if (event.type === "Script") scripts.add(event.requestId); });
  cdp.on("Network.loadingFinished", (event) => { if (scripts.has(event.requestId)) bytes += event.encodedDataLength; });
  await page.goto("/docs/components/button", { waitUntil: "networkidle" });
  // 700 KB since each demo comes with the pages that show it; it was 1010. Lower it when the page shrinks.
  expect(bytes / 1024).toBeLessThan(720);
  expect(missing).toEqual([]);
});

test("nothing endless runs out of sight on the showcase", async ({ page }) => {
  await openShowcase(page);
  await page.waitForTimeout(1000);
  const running = await page.evaluate(() => document.getAnimations().filter((animation) => {
    const target = (animation.effect as KeyframeEffect | null)?.target;
    if (animation.playState !== "running" || animation.effect?.getTiming().iterations !== Infinity || !target) return false;
    // what the browser skips is not animated, though it still says "running"
    if (!target.checkVisibility({ contentVisibilityAuto: true })) return false;
    const box = target.getBoundingClientRect();
    return box.bottom < -200 || box.top > window.innerHeight + 200;
  }).length);
  expect(running).toBe(0);
});

test("opening a page changes no theme", async ({ page }) => {
  // What a theme change does (hold every transition, write to <html>) looks at each element of the page. Done on every
  // load, by the theme hook and by next-themes' `disableTransitionOnChange`, it doubled the time to a live page in WebKit.
  await page.addInitScript(() => {
    const seen: string[] = ((window as unknown as { seen: string[] }).seen = []);
    new MutationObserver((records) => {
      for (const one of records) {
        if (one.type === "attributes" && one.target === document.documentElement && /^data-(yunui-still|brand|accent|neutral|accent-source|theme)$/.test(one.attributeName!)) seen.push(one.attributeName!);
        for (const node of Array.from(one.addedNodes)) if (node.nodeName === "STYLE" && /^\s*\*[^{]*\{[^}]*transition:\s*none/.test(node.textContent!)) seen.push("a sheet against every transition");
      }
    }).observe(document, { attributes: true, childList: true, subtree: true });
  });
  await page.goto("/showcase");
  await live(page);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([]);
});

test("a docs page at rest asks for no animation frame", async ({ page }) => {
  await page.goto("/docs/components/button", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const frames = await page.evaluate(async () => {
    let asked = 0;
    const request = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => { asked += 1; return request(callback); };
    await new Promise((done) => setTimeout(done, 2000));
    window.requestAnimationFrame = request;
    return asked;
  });
  expect(frames).toBe(0);
});

test("the showcase draws what is near the screen and nothing else", async ({ page }) => {
  await page.goto("/showcase", { waitUntil: "networkidle" });
  // every component has its place on the one page from the start
  expect(await page.locator("[data-showcase-demo]").count()).toBeGreaterThan(250);
  await expect.poll(() => page.locator('[data-showcase-demo="drawn"]').count()).toBeGreaterThan(0);
  expect(await page.locator('[data-showcase-demo="drawn"]').count()).toBeLessThan(15);
});

test("a link to one example lands on it and the sidebar says so; going back up, nothing jumps", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/showcase#log-viewer");
  const off = (id: string) => page.locator(`#${id}`).evaluate((el) => Math.abs(el.getBoundingClientRect().top - 96));
  await expect(page.locator("#log-viewer")).toHaveAttribute("data-showcase-demo", "drawn");
  await expect.poll(() => off("log-viewer")).toBeLessThan(4);
  const lit = page.locator("#nd-sidebar a[data-active=true]");
  await expect(lit).toHaveAttribute("href", "/showcase#log-viewer");
  await page.locator('#nd-sidebar a[href="/showcase#live-call"]').click();
  await expect(page).toHaveURL(/#live-call$/);
  await expect.poll(() => off("live-call")).toBeLessThan(4);
  await page.waitForTimeout(2700);
  // over examples never seen: each takes its real height as it is drawn, above the reader
  await page.mouse.move(900, 450);
  const worst = await page.evaluate(async () => {
    let most = 0;
    for (let i = 0; i < 40; i += 1) {
      const seen = document.elementFromPoint(innerWidth - 80, 400)?.closest("[data-showcase-demo]");
      const top = seen?.getBoundingClientRect().top;
      scrollBy({ top: -80, behavior: "instant" });
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      if (seen?.isConnected && top !== undefined) most = Math.max(most, Math.abs(seen.getBoundingClientRect().top - top - 80));
    }
    return most;
  });
  expect(worst).toBeLessThan(40);
});
