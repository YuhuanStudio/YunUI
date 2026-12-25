import { expect, test } from "@playwright/test";

// What arrives late (Mermaid, images, formulas) must have its room held: WebKit does not anchor scrolling,
// so anything that grows above the reader moves the page under them.
test("nothing below the showcase's content section moves after load", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { shift: number }).shift = 0;
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!entry.hadRecentInput) (window as unknown as { shift: number }).shift += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    } catch { /* WebKit has no layout-shift entries: the position below is the check there */ }
  });
  await page.goto("/showcase", { waitUntil: "domcontentloaded" });
  const top = () => page.evaluate(() => document.querySelector("#chat")!.getBoundingClientRect().top + window.scrollY);
  const before = await top();
  await expect(page.locator("#content .mermaid-container [role=button]")).toHaveCount(2, { timeout: 30_000 });
  await page.waitForTimeout(1500);
  expect(Math.abs((await top()) - before)).toBeLessThan(10);
  expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.1);
});
