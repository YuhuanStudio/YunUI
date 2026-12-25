import { expect, test } from "@playwright/test";

// Read from the painted button: a rule can be in the stylesheet and still lose to the unlayered tokens.
for (const dark of [false, true]) test(`a gray brand leaves the solid button in ink (${dark ? "dark" : "light"})`, async ({ page }) => {
  await page.addInitScript((theme) => localStorage.setItem("theme", theme), dark ? "dark" : "light");
  await page.goto("/docs/components/button", { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
  const read = () => page.evaluate(() => getComputedStyle(document.querySelector("#nd-page .btn-primary")!).backgroundColor);
  const plain = await read();
  await page.evaluate(() => Object.assign(document.documentElement.dataset, { brand: "gray", accent: "gray", accentSource: "brand" }));
  expect(await read()).toBe(plain);
});
