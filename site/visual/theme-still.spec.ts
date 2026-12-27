import { expect, test, type Page } from "@playwright/test";

// A theme change is made without a colour fade whoever makes it: applyTheme, next-themes, or the host's own line of
// code flipping a class or an attribute on <html>. Hover fades stay. Anything else on <html> is no theme change.
test.use({ colorScheme: "light" });

async function open(page: Page) {
  await page.goto("/docs/components/button");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => {
    const w = window as unknown as { runs: string[] };
    w.runs = [];
    document.addEventListener("transitionrun", (event) => w.runs.push(event.propertyName), true);
  });
}
/** Transitions of colours that started in the second after `act`. */
async function colourRuns(page: Page, act: () => Promise<unknown>) {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(600);
  await page.evaluate(() => ((window as unknown as { runs: string[] }).runs.length = 0));
  await act();
  await page.waitForTimeout(900);
  return page.evaluate(() => (window as unknown as { runs: string[] }).runs.filter((name) => /color|background|fill|stroke|shadow/.test(name)).length);
}
const flip = (page: Page, change: string) => () => page.evaluate((code) => new Function(code)(), change);

for (const [who, change] of [
  ["a class on <html>", "document.documentElement.classList.toggle('dark')"],
  ["data-theme", "document.documentElement.setAttribute('data-theme', document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark')"],
  ["a palette", "document.documentElement.setAttribute('data-accent-source', 'brand'); document.documentElement.setAttribute('data-brand', 'violet')"],
] as const) {
  test(`a theme changed by ${who} starts no colour transition`, async ({ page }) => {
    await open(page);
    expect(await colourRuns(page, flip(page, change))).toBe(0);
    // and again, after the hold has been given back
    expect(await colourRuns(page, flip(page, change.replace("'violet'", "'orange'")))).toBe(0);
  });
}

test("hover still fades after a theme change", async ({ page }) => {
  await open(page);
  await flip(page, "document.documentElement.classList.toggle('dark')")();
  await page.waitForTimeout(900);
  // one of our own buttons where nothing lies over it: its fill fades in under the pointer
  await page.evaluate(() => {
    const button = document.createElement("button");
    button.id = "probe";
    button.className = "btn btn-ghost";
    button.textContent = "probe";
    button.style.cssText = "position:fixed;left:40%;top:40%;z-index:2147483647";
    document.body.appendChild(button);
  });
  const button = page.locator("#probe");
  expect(await colourRuns(page, () => button.hover())).toBeGreaterThan(0);
});

test("something else on <html> leaves transitions alone", async ({ page }) => {
  await open(page);
  const held = await page.evaluate(async () => {
    const root = document.documentElement;
    root.classList.add("host-scrolled");
    root.style.setProperty("--host-width", "10px");
    await new Promise((done) => setTimeout(done, 0));
    return document.adoptedStyleSheets.length;
  });
  expect(held).toBe(0);
});

test("the hold is taken off again, and the sheet it uses is adopted once", async ({ page }) => {
  await open(page);
  for (let i = 0; i < 3; i++) {
    await page.evaluate(() => document.documentElement.classList.toggle("dark"));
    await expect(page.locator("html")).not.toHaveAttribute("data-yunui-still", "");
  }
  expect(await page.evaluate(() => document.adoptedStyleSheets.length)).toBe(1);
});
