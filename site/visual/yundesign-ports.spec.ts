import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

// Contracts for the YunDesign ports (SegmentMeter, ScrollFade, SegmentedSelect wrap/fill,
// DisclosureCard, DetailRow, WorkspaceLayout, BoundedText, HoverRow, EmptyState inline,
// TimeSeriesChart idle): no page errors, no horizontal overflow, axe AA, real behavior.
const axe = readFileSync(new URL("../node_modules/axe-core/axe.min.js", import.meta.url), "utf8");

const PAGES = [
  "/docs/components/segment-meter",
  "/docs/components/scroll-fade",
  "/docs/components/segmented-select",
  "/docs/components/empty-state",
  "/docs/components/analytics-charts",
  "/docs/patterns/disclosure-card",
  "/docs/patterns/detail-row",
  "/docs/patterns/workspace-layout",
  "/docs/patterns/bounded-message",
  "/docs/patterns/hover-row",
];

for (const theme of ["light", "dark", "true-black"]) {
  for (const width of [390, 768, 1440]) {
    test(`yundesign ports ${theme} ${width}`, async ({ page }, testInfo) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      // WebKit reports aborted Next.js RSC prefetches as access-control errors when we navigate quickly.
      page.on("pageerror", (error) => { if (!/access control checks/.test(error.message)) errors.push(error.message); });
      await page.setViewportSize({ width, height: 1000 });
      await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
      for (const path of PAGES) {
        const response = await page.goto(path);
        expect(response?.status(), path).toBe(200);
        await expect(page.locator("html")).toHaveClass(new RegExp(`(^| )${theme}( |$)`));
        const slug = path.split("/").pop();
        await page.screenshot({ path: testInfo.outputPath(`${slug}.png`), fullPage: true });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${path} overflow`).toBe(true);
        await page.addScriptTag({ content: axe });
        const violations = await page.evaluate(async () => (await (window as any).axe.run({
          // Site chrome mid-transition and the pre-existing active and bar charts are not under test here.
          exclude: [['[class*="transition-[opacity"]'], ['[data-yunui="time-series-chart"]:not(:has(svg[data-idle]))'], ['button[aria-label^="Qwen"]']],
        }, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
        })).violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => n.target) })));
        expect(violations, path).toEqual([]);
      }
      expect(errors).toEqual([]);
    });
  }
}

test("segmented select wrap balances 3 + 3 and fill is flush", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 1000 });
  await page.goto("/docs/components/segmented-select");
  const demo = page.locator('[data-yunui="segmented-select"]');
  await expect(demo).toHaveCount(2);
  for (const layout of ["wrap", "fill"]) {
    const el = page.locator(`[data-yunui="segmented-select"][data-layout="${layout}"]`);
    await el.scrollIntoViewIfNeeded();
    const counts = await el.evaluate((node) => Array.from(node.querySelectorAll("[data-line]"), (l) => l.querySelectorAll("button").length));
    expect(counts, layout).toEqual([3, 3]);
  }
  const fill = page.locator('[data-yunui="segmented-select"][data-layout="fill"]');
  const edges = await fill.evaluate((node) => {
    const box = node.getBoundingClientRect();
    return Array.from(node.querySelectorAll("[data-line]"), (line) => {
      const bs = line.querySelectorAll("button");
      return [bs[0]!.getBoundingClientRect().left - box.left, box.right - bs[bs.length - 1]!.getBoundingClientRect().right];
    });
  });
  // The tray keeps 2px around its segments, the same at both ends of every line.
  for (const [left, right] of edges) {
    expect(Math.abs(left! - 2)).toBeLessThan(1);
    expect(Math.abs(right! - 2)).toBeLessThan(1);
  }
});

test("scroll fade follows the scroll position", async ({ page }) => {
  await page.goto("/docs/components/scroll-fade");
  const fade = page.locator('[data-yunui="scroll-fade"]').first();
  await fade.scrollIntoViewIfNeeded();
  await expect(fade).toHaveAttribute("data-more", "true");
  expect(await fade.evaluate((el) => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage)).toContain("linear-gradient");
  await fade.evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await expect(fade).toHaveAttribute("data-more", "false");
  expect(await fade.evaluate((el) => getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage)).toBe("none");
});

test("disclosure card shows its summary only while collapsed", async ({ page }) => {
  await page.goto("/docs/patterns/disclosure-card");
  const card = page.locator('[data-yunui="disclosure-card"]').first();
  await card.scrollIntoViewIfNeeded();
  await expect(card.locator('[data-slot="summary"]')).toHaveText("MacBook Pro mic to YunAudio");
  const trigger = card.getByRole("button").first();
  await trigger.click();
  await expect(card.locator('[data-slot="summary"]')).toHaveCount(0);
  // WebKit does not focus a button on click; focus it explicitly before using the keyboard.
  await trigger.focus();
  await page.keyboard.press("Space");
  await expect(card.locator('[data-slot="summary"]')).toHaveCount(1);
});

test("workspace layout fixes the inspector column at xl", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto("/docs/patterns/workspace-layout");
  const detail = page.locator('[data-yunui="workspace-layout"] [data-slot="detail"]').first();
  await detail.scrollIntoViewIfNeeded();
  expect(Math.round((await detail.boundingBox())!.width)).toBe(280);
});
