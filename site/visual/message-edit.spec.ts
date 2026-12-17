import { test, expect } from "@playwright/test";
import axe from "axe-core";

for (const theme of ["light", "dark"] as const) for (const width of [390, 1440]) {
  test(`message edit, versions and files ${theme} ${width}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: theme });
    await page.addInitScript(value => localStorage.setItem("theme", value), theme);
    expect((await page.goto("/docs/chat/message-edit"))?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    const demo = page.getByTestId("message-edit-demo");
    await expect(demo).toBeVisible();
    // Regenerate keeps the first reply as a version.
    await demo.getByRole("button", { name: "Regenerate" }).click();
    const replies = demo.getByRole("group", { name: "Message versions" });
    await expect(replies).toContainText("2 / 2");
    await replies.getByRole("button", { name: "Previous version" }).click();
    await expect(replies).toContainText("1 / 2");
    // Up Arrow in the empty composer opens the editor; saving resends as version 2 of the prompt.
    await demo.getByRole("textbox", { name: /Message|Paste or drop/ }).first().click();
    await page.keyboard.press("ArrowUp");
    const editor = demo.getByRole("textbox", { name: "Edit message" });
    await expect(editor).toBeFocused();
    await editor.fill("Summarise the release notes in one line.");
    await demo.getByRole("button", { name: "Save and send" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Host resent the edited prompt" })).toBeVisible();
    await expect(demo).toContainText("2 / 2");
    // A dropped file shows the hint and lands in the host's attachment list.
    const composer = demo.locator('[data-yunui="chat-composer"]');
    const dt = await page.evaluateHandle(() => { const d = new DataTransfer(); d.items.add(new File(["x"], "notes.pdf", { type: "application/pdf" })); return d; });
    await composer.dispatchEvent("dragenter", { dataTransfer: dt });
    await expect(demo.getByText("Drop files to attach")).toBeVisible();
    await composer.dispatchEvent("drop", { dataTransfer: dt });
    await expect(demo.getByText("notes.pdf")).toBeVisible();
    // No horizontal overflow of the page at this width.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.addScriptTag({ content: axe.source });
    const result = await page.evaluate(async () => (await (window as unknown as { axe: { run: (c: Element) => Promise<{ violations: { id: string }[] }> } }).axe.run(document.querySelector('[data-testid="message-edit-demo"]')!)).violations.map(v => v.id));
    expect(result).toEqual([]);
    expect(errors.map(e => e.slice(0, 1500))).toEqual([]);
  });
}

test("shortcut sheet opens from the docs demo and lists its keys", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/docs/patterns/shortcut-sheet");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Show shortcuts" }).click();
  const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await expect(dialog.getByText("Edit the last message")).toBeVisible();
  await expect(dialog.locator("kbd")).toHaveCount(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});
