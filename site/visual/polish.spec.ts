import { test, expect } from "@playwright/test";

// Sheet redesign: phone = content-height bottom card with grabber; desktop = inset floating card.
for (const [name, width, height] of [["phone", 402, 874], ["desktop", 1440, 1000]] as const) {
  for (const theme of ["light", "dark"]) {
    test(`sheet ${name} ${theme}`, async ({ page, browserName }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
      await page.goto("/gallery");
      await page.click("#open-sheet");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toHaveAttribute("data-state", "open");
      await page.waitForTimeout(400);
      const box = (await dialog.boundingBox())!;
      if (name === "phone") {
        expect(box.height).toBeLessThan(height * 0.5); // content height, not full-height
        expect(box.y + box.height).toBeLessThanOrEqual(height - 7); // floats above the edge
        await expect(dialog.locator("[data-sheet-grabber]")).toBeVisible();
      } else {
        expect(box.x + box.width).toBeLessThanOrEqual(width - 11); // inset from the right edge
        expect(box.y).toBeGreaterThanOrEqual(11);
        await expect(dialog.locator("[data-sheet-grabber]")).toBeHidden();
      }
      await expect(dialog.locator("[data-sheet-footer]")).toBeVisible();
      if (browserName === "chromium") await expect(page).toHaveScreenshot(`sheet-${name}-${theme}.png`);
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0, { timeout: 2000 });
    });
  }
}

test("popover and modal panels are opaque", async ({ page }) => {
  await page.goto("/gallery");
  await page.click("#open-popover");
  const bg = await page.locator("[data-radix-popper-content-wrapper] > *").first().evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(bg).not.toMatch(/rgba\(.*,\s*0?\.\d+\)$/);
});
