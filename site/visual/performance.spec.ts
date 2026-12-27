import { expect, test } from "@playwright/test";

// Budgets, not timings: each is a count that says the same on any machine.

test("a docs page does not grow its script", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "bytes are the same in every engine");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  const scripts = new Set<string>();
  let bytes = 0;
  cdp.on("Network.responseReceived", (event) => { if (event.type === "Script") scripts.add(event.requestId); });
  cdp.on("Network.loadingFinished", (event) => { if (scripts.has(event.requestId)) bytes += event.encodedDataLength; });
  await page.goto("/docs/components/button", { waitUntil: "networkidle" });
  // 970 KB when this was written (research/design-iteration/PERFORMANCE.md). Lower it when the page shrinks.
  expect(bytes / 1024).toBeLessThan(1010);
});

test("nothing endless runs out of sight on the showcase", async ({ page }) => {
  await page.goto("/showcase", { waitUntil: "networkidle" });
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
