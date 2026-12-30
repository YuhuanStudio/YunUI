import { expect, test } from "./test";

// The wheel over an open list moves it and leaves it there, wherever the list is.
test("a list keeps where the wheel put it", async ({ page }) => {
  await page.goto("/showcase#chat-agent");
  const composer = page.getByTestId("agent-workspace").locator('[data-yunui="chat-composer"]');
  await composer.scrollIntoViewIfNeeded();
  await expect.poll(() => composer.locator("button").first().evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps")))).toBe(true);
  await composer.getByRole("button", { name: /^Select a model/ }).click();
  const list = page.locator('[data-yunui="chat-composer-models"] [role="listbox"]');
  await list.hover();
  const top = () => list.evaluate((el) => { let most = 0; for (let e: Element | null = el; e && !e.matches('[data-yunui="chat-composer-models"]'); e = e.parentElement) most = Math.max(most, e.scrollTop); return most; });
  await page.mouse.wheel(0, 120);
  await expect.poll(top).toBeGreaterThan(0);
  const was = await top();
  // the row now under the pointer fades in its colour, which used to put the list back to its top
  await page.waitForTimeout(700);
  expect(await top()).toBe(was);
});
