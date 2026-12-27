import { expect, test } from "@playwright/test";

// While a menu or a dialog of ours locks the scroll, the body keeps its own position where no scrollbar takes room
// (the lock would make it `relative`, a walk of the whole page), and nothing on the page moves.
test("opening and closing a menu moves nothing and leaves the body static", async ({ page }) => {
  await page.goto("/docs/components/dropdown-menu");
  await page.waitForLoadState("networkidle");
  const room = await page.evaluate(() => window.innerWidth - document.documentElement.clientWidth);
  // something placed against the page's right and bottom, which a positioned body would take along
  await page.evaluate(() => {
    const mark = document.createElement("div");
    mark.id = "mark";
    mark.style.cssText = "position:absolute;right:10px;top:300px;width:10px;height:10px";
    document.body.appendChild(mark);
  });
  const where = () => page.evaluate(() => { const r = document.getElementById("mark")!.getBoundingClientRect(); return [r.x, r.y + window.scrollY]; });
  // the demo whose menu is modal, so that the scroll is locked
  const trigger = page.getByRole("button", { name: "Document" });
  // brought into view first: the press would otherwise scroll the page between the two readings
  await trigger.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const before = await where();
  await trigger.click();
  await expect(page.getByRole("menu")).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute("data-scroll-locked", "1");
  expect(await page.evaluate(() => getComputedStyle(document.body).position)).toBe(room === 0 ? "static" : "relative");
  expect(await where()).toEqual(before);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await expect(page.locator("body")).not.toHaveAttribute("data-yunui-still-body", "");
  expect(await where()).toEqual(before);
});
