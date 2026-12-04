import { test, expect } from "@playwright/test";

// `.hit-area` (styles/yunui.css) gives a small control an invisible ::after of at least 24 x 24 px
// on both axes; the control's own box is unchanged. Checked at desktop and phone width.
for (const [name, width] of [["desktop", 1440], ["phone", 390]] as const) {
  test(`IconButton xs: 11 px glyph box, 24 px hit area (${name})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/docs/components/icon-button");
    const xs = page.locator("button.hit-area").first();
    await expect(xs).toBeVisible();
    const m = await xs.evaluate((el) => {
      const own = el.getBoundingClientRect();
      const after = getComputedStyle(el, "::after");
      return {
        ownW: own.width,
        ownH: own.height,
        afterW: parseFloat(after.width),
        afterH: parseFloat(after.height),
        content: after.content,
        position: after.position,
      };
    });
    expect(m.ownW).toBe(11);
    expect(m.ownH).toBe(11);
    expect(m.position).toBe("absolute");
    expect(m.content).not.toBe("none");
    expect(m.afterW).toBeGreaterThanOrEqual(24);
    expect(m.afterH).toBeGreaterThanOrEqual(24);
  });

  test(`Button variant link: 14 px text box, 24 px hit area (${name})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/docs/components/button");
    const link = page.locator("button.btn-link.hit-area").first();
    await expect(link).toBeVisible();
    const m = await link.evaluate((el) => {
      const own = el.getBoundingClientRect();
      const after = getComputedStyle(el, "::after");
      return { ownH: own.height, afterW: parseFloat(after.width), afterH: parseFloat(after.height) };
    });
    expect(m.ownH).toBe(14);
    expect(m.afterW).toBeGreaterThanOrEqual(24);
    expect(m.afterH).toBeGreaterThanOrEqual(24);
  });
}
