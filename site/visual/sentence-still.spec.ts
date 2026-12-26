import { expect, test } from "@playwright/test";

// Taking an offered ending of AutomationSentence changes ink and ground, never where a letter stands: what is written
// does not wrap anew because of what comes after it.
const WIDTHS = [375, 360, 344];

for (const [language, tab] of [["English", "English"], ["zh-CN", "简体"], ["zh-TW", "繁體"]] as const) {
  test(`no letter moves as Tab writes the sentence (${language})`, async ({ page }) => {
    await page.setViewportSize({ width: WIDTHS[0], height: 900 });
    await page.goto("/docs/ai/automation-sentence");
    await page.getByRole("tab", { name: tab }).or(page.getByRole("radio", { name: tab })).or(page.getByRole("button", { name: tab })).first().click();
    const card = page.locator("[data-yunui=automation-sentence]").filter({ has: page.getByRole("combobox") }).first();
    const field = card.getByRole("combobox");
    // where every letter of the sentence stands, offered or written
    const letters = () => card.getByRole("group").evaluate((group) => {
      const found: { letter: string; x: number; y: number }[] = [];
      const walk = document.createTreeWalker(group, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) {
        for (let i = 0; i < node.data.length; i++) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const box = range.getBoundingClientRect();
          if (box.width > 1 && node.data[i].trim()) found.push({ letter: node.data[i], x: box.x, y: box.y });
        }
      }
      return found;
    });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.getByRole("button", { name: /Start over|重写|重寫/ }).first().click();
      await field.focus();
      for (let step = 1; step <= 3; step++) {
        await expect(card.locator("[data-ghost]")).toBeVisible();
        const before = await letters();
        await page.keyboard.press("Tab");
        await expect(card.locator("[data-value]")).toHaveCount(step);
        const after = await letters();
        const moved = before.filter((was, i) => after[i]?.letter === was.letter && Math.hypot(after[i].x - was.x, after[i].y - was.y) > 1);
        expect(moved.map((l) => l.letter).join(""), `${width}px, Tab ${step}`).toBe("");
      }
    }
  });
}
