import { expect, test } from "@playwright/test";

// Read from the rendered page: a rule can be in the stylesheet and still lose to a utility class on the same element.
type Part = [name: string, selector: string, property: "backgroundColor" | "borderTopColor" | "color"];
const PARTS: Part[] = [
  ["progress fill", '[role="progressbar"].yunui-progress > *:not(.yunui-progress-indeterminate)', "backgroundColor"],
  ["slider thumb", '[data-size] [role="slider"]', "borderTopColor"],
  ["slider range", '[data-size]:has([role="slider"]) > span > span', "backgroundColor"],
  ["navbar line", 'nav a[aria-current="page"] > span', "backgroundColor"],
  ["primary button", ".btn-primary", "backgroundColor"],
  ["checked switch", '[role="switch"][aria-checked="true"]', "backgroundColor"],
  ["checked checkbox", '[role="checkbox"][aria-checked="true"]', "backgroundColor"],
  ["chosen radio", '[role="radio"][data-state="checked"]', "borderTopColor"],
  ["active tab", '.yunui-tab-trigger[data-state="active"]', "color"],
  ["row line", ".nav-state-indicator[data-active=true]", "backgroundColor"],
];

const PAGES: [path: string, parts: Part[]][] = [
  ["/showcase", PARTS],
  ["/docs/components/progress", [["indeterminate progress", ".yunui-progress-indeterminate", "backgroundColor"]]],
];

for (const theme of ["light", "dark"]) for (const [path, parts] of PAGES) {
  test(`a brand colours every part that marks a choice or a fill: ${path} ${theme}`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
    await page.goto(path);
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
    const read = () => page.evaluate((all) => all.map(([name, selector, property]) => {
      const el = document.querySelector(selector);
      return [name, el ? getComputedStyle(el)[property] : "missing"];
    }), parts);
    await expect.poll(async () => (await read()).filter(([, value]) => value === "missing").map(([name]) => name)).toEqual([]);
    const plain = Object.fromEntries(await read());
    await page.evaluate(() => Object.assign(document.documentElement.dataset, { brand: "orange", accent: "orange", accentSource: "brand" }));
    const branded = await read();
    expect(branded.filter(([name, value]) => value === plain[name]).map(([name]) => name)).toEqual([]);
  });
}
