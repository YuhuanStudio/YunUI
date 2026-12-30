import { expect, type Page } from "@playwright/test";

/** The showcase at one of its groups, with every example of the page drawn, not only those near the screen. */
export async function openShowcase(page: Page, group?: string) {
  await page.goto("/showcase", { waitUntil: "load" });
  const waiting = page.locator('[data-showcase-demo="waiting"]');
  // what printing asks for; a part that arrives brings examples that wait again
  await expect.poll(async () => { await page.evaluate(() => window.dispatchEvent(new Event("beforeprint"))); return waiting.count(); }, { timeout: 45_000 }).toBe(0);
  await page.waitForLoadState("networkidle");
  // their files have come, and they answer
  await expect(page.locator("[data-late]")).toHaveCount(0);
  if (group) await page.locator(`#${group}`).scrollIntoViewIfNeeded();
}
