// The flow around the messages, in a real browser: where the thread stands, and what a press does.
import { expect, test, type Locator, type Page } from "@playwright/test";

async function open(page: Page) {
  await page.goto("/docs/chat/chat-message-list");
  const demo = page.locator('[data-demo="chat-flow"]');
  await demo.scrollIntoViewIfNeeded();
  // hydrated: the list has gone to its end
  await expect.poll(() => demo.locator("[data-scroll-container]").evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  return demo;
}
/** How far under the top of the thread an element starts. */
const under = (demo: Locator, selector: string) =>
  demo.evaluate((root, selector) => {
    const list = root.querySelector("[data-scroll-container]")!;
    const all = root.querySelectorAll(selector);
    return Math.round(all[all.length - 1]!.closest(".yunui-chat-row")!.getBoundingClientRect().top - list.getBoundingClientRect().top);
  }, selector);
const prompt = (demo: Locator) => demo.getByRole("textbox", { name: "Message prompt" });

test("a sent message stands at the top, and follow-ups wait in a queue", async ({ page }) => {
  const demo = await open(page);
  await prompt(demo).fill("What about the slipway?");
  await prompt(demo).press("Enter");
  await expect.poll(() => under(demo, '[data-role="user"]')).toBeLessThanOrEqual(10);
  await prompt(demo).fill("And the channel?");
  await prompt(demo).press("Enter");
  await prompt(demo).fill("Then the breakwater");
  await prompt(demo).press("Enter");
  const queue = demo.getByRole("list", { name: "Queued" });
  await expect(queue.getByRole("listitem")).toHaveCount(2);
  // by keyboard: the second goes first
  await queue.getByRole("button", { name: "Move: Then the breakwater" }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Space");
  await expect(queue.getByRole("listitem").first()).toContainText("Then the breakwater");
  await queue.getByRole("listitem").first().getByRole("button", { name: "Delete" }).click();
  await expect(queue.getByRole("listitem")).toHaveCount(1);
});

test("a reply that grows does not pull back whoever reads further up", async ({ page }) => {
  const demo = await open(page);
  const list = demo.locator("[data-scroll-container]");
  await prompt(demo).fill("What about the slipway?");
  await prompt(demo).press("Enter");
  await expect.poll(() => under(demo, '[data-role="user"]')).toBeLessThanOrEqual(10);
  await list.hover();
  await page.mouse.wheel(0, -2000);
  await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeLessThan(300);
  // earlier messages are put in front meanwhile, so the place is told by the words in the middle of the thread, not by scrollTop
  await list.evaluate((el) => { const box = el.getBoundingClientRect(); (window as unknown as { read: Element }).read = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)!.closest(".yunui-chat-row")!; });
  const place = () => page.evaluate(() => { const row = (window as unknown as { read: Element }).read; return row.isConnected ? Math.round(row.getBoundingClientRect().top) : NaN; });
  let last = NaN;
  await expect.poll(async () => { const at = await place(); const rest = at === last; last = at; return rest; }).toBe(true);
  const words = () => demo.locator('[data-role="assistant"]').last().evaluate((el) => el.textContent!.length);
  const before = await words();
  await expect.poll(words).toBeGreaterThan(before);
  await page.waitForTimeout(500);
  expect(Math.abs((await place()) - last)).toBeLessThan(2);
});

test("a button at the foot of the model menu is pressed", async ({ page }) => {
  const demo = await open(page);
  await demo.getByRole("button", { name: /Select a model/ }).click();
  await page.getByRole("button", { name: "All models…" }).click();
  await expect(page.getByRole("dialog", { name: "All models" })).toBeVisible();
});

test("selected words of a reply are quoted into the composer", async ({ page }) => {
  const demo = await open(page);
  const reply = demo.locator('[data-role="assistant"] p, [data-role="assistant"] li').last();
  const bar = demo.getByRole("toolbar", { name: "Selected text" });
  // dragged again if the page was still moving under the first one
  await expect(async () => {
    await reply.scrollIntoViewIfNeeded();
    const box = (await reply.boundingBox())!;
    await page.mouse.click(box.x + 300, box.y + 8);
    await page.mouse.move(box.x + 2, box.y + 8);
    await page.mouse.down();
    await page.mouse.move(box.x + 160, box.y + 8, { steps: 6 });
    await page.mouse.up();
    await expect(bar).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await bar.getByRole("button", { name: "Quote" }).click();
  await expect(demo.locator('[data-yunui="chat-composer-quote"]')).toBeVisible();
});

test("earlier messages are put in front without moving what is read", async ({ page }) => {
  const demo = await open(page);
  const list = demo.locator("[data-scroll-container]");
  const count = () => demo.locator(".yunui-chat-row").count();
  const before = await count();
  await list.hover();
  for (let i = 0; i < 30 && (await list.evaluate((el) => el.scrollTop)) > 0; i++) await page.mouse.wheel(0, -900);
  const y = () => demo.locator('[data-message-id="q1"]').evaluate((el) => Math.round(el.getBoundingClientRect().top));
  await page.waitForTimeout(300);
  const at = await y();
  await expect.poll(count).toBeGreaterThan(before);
  await page.waitForTimeout(300);
  expect(Math.abs((await y()) - at)).toBeLessThanOrEqual(2);
  // and the pill leads back to the newest
  await demo.getByRole("button", { name: "Jump to latest" }).click();
  await expect.poll(() => list.evaluate((el) => Math.round(el.scrollHeight - el.clientHeight - el.scrollTop))).toBeLessThanOrEqual(2);
});

test("a conversation is renamed from its menu, deleted and taken back", async ({ page }) => {
  await page.goto("/docs/chat/conversation-list");
  const demo = page.locator('[data-demo="conversation-list"]');
  const row = (name: string) => demo.locator("[data-row]", { hasText: name });
  await row("Dredging quote comparison").hover();
  await demo.getByRole("button", { name: "More: Dredging quote comparison" }).click();
  await page.getByRole("menuitem", { name: "Rename" }).click();
  const field = demo.getByRole("textbox", { name: "Conversation title" });
  await expect(field).toBeFocused();
  await field.fill("Dredging, second quote");
  await field.press("Enter");
  await expect(row("Dredging, second quote")).toBeFocused();
  await page.keyboard.press("Delete");
  await expect(row("Dredging, second quote")).toHaveCount(0);
  await demo.getByRole("button", { name: "Undo" }).click();
  await expect(row("Dredging, second quote")).toBeFocused();
});
