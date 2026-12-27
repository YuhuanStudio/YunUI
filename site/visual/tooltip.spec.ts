import { expect, test } from "@playwright/test";

// The public Tooltip builds its Radix parts only once somebody comes to it: in a real engine it opens after the delay,
// opens at once for the keyboard, shuts with Escape, and the trigger is the same element throughout.
test("a tooltip opens by pointer and keyboard without replacing its trigger", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto("/docs/components/tooltip");
  const trigger = page.getByRole("button", { name: "Hover me" }).first();
  await trigger.scrollIntoViewIfNeeded();
  await expect(trigger).toHaveAttribute("data-state", "closed");
  await trigger.evaluate((node) => { (window as unknown as { kept: Element }).kept = node; });
  await page.waitForLoadState("networkidle");
  await expect(page.getByRole("tooltip")).toHaveCount(0);

  await trigger.hover();
  await expect(page.getByRole("tooltip")).toHaveText(/\S/);
  await expect(trigger).toHaveAttribute("data-state", "delayed-open");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.mouse.move(0, 0);

  await trigger.focus();
  await expect(page.getByRole("tooltip")).toHaveCount(1);
  await expect(trigger).toHaveAttribute("aria-describedby", /.+/);
  await trigger.blur();
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  expect(await trigger.evaluate((node) => node === (window as unknown as { kept: Element }).kept)).toBe(true);
  expect(errors).toEqual([]);
});
