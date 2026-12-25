import { test, expect, type Page } from "@playwright/test";
import axe from "axe-core";

/** The showcase's scripted agent: every scenario played through, then the other two views. */
const workspace = (page: Page) => page.getByTestId("agent-workspace");

async function open(page: Page, width: number, theme: string) {
  await page.setViewportSize({ width, height: 1000 });
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.goto("/showcase");
  await workspace(page).scrollIntoViewIfNeeded();
  // A press before the page is live is lost, and WebKit under load is slow to get there.
  await expect.poll(() => workspace(page).locator("button").first().evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps")))).toBe(true);
  // Pictures and diagrams further up still arrive, and WebKit does not hold the scroll position while they do.
  await page.waitForFunction(() => {
    const seen = window as unknown as { height?: number; since?: number };
    const height = document.documentElement.scrollHeight;
    if (seen.height !== height) Object.assign(seen, { height, since: performance.now() });
    return document.querySelector(".mermaid-container svg") && performance.now() - seen.since! > 600;
  });
  await workspace(page).scrollIntoViewIfNeeded();
}

async function clean(page: Page, state: string) {
  // A status word that is rolling away is half transparent for a moment; judge the settled screen.
  await expect(page.locator(".yunui-roll-out")).toHaveCount(0);
  // The same for a control that is fading in, such as "Jump to latest".
  await workspace(page).evaluate((root) => Promise.all(root.getAnimations({ subtree: true }).filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => {}))));
  if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ content: axe.source });
  const found = await page.evaluate(async () => {
    const { axe: run } = window as unknown as { axe: typeof axe };
    return (await run.run('[data-testid="agent-workspace"]')).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
  expect(found, state).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${state}: no sideways scroll`).toBe(true);
}

for (const [width, theme] of [[390, "light"], [390, "dark"], [1440, "light"], [1440, "true-black"]] as const) {
  test(`agent workspace ${width}px ${theme}`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, width, theme);
    const ws = workspace(page);
    await clean(page, "empty");
    const scenario = (name: string) => ws.getByRole("navigation", { name: "Scenario" }).getByRole("button", { name, exact: true });

    // coding, the first shown: a plan, edits, a failing test, a fix, a permission to push
    await ws.getByRole("button", { name: "The date range picker drops the last day. Fix it." }).click();
    const allow = ws.getByRole("button", { name: "Allow", exact: true });
    await expect(allow).toBeVisible({ timeout: 25_000 });
    await expect(ws.getByText("Thought for 2.2 s")).toBeVisible();
    await expect(ws.getByRole("button", { name: /Plan 3 of 4/ })).toBeVisible();
    await clean(page, "approval");
    await allow.click();
    await expect(ws.getByText("The last day is now included.")).toBeVisible({ timeout: 10_000 });
    await expect(ws.getByRole("button", { name: /Plan 4 of 4/ })).toBeVisible();
    await clean(page, "coding done");

    // research, by command: sub-agents, pause and resume, a cited report that opens
    const prompt = ws.getByRole("textbox", { name: "Message" });
    await prompt.fill("/research");
    await prompt.press("Escape");
    await ws.getByRole("button", { name: "Send" }).click();
    await expect(ws.getByRole("progressbar", { name: "Research progress" })).toBeVisible();
    await ws.getByRole("button", { name: "Pause" }).click();
    await clean(page, "paused");
    await ws.getByRole("button", { name: "Resume" }).click();
    await expect(ws.getByRole("button", { name: /2 sources/ })).toBeVisible({ timeout: 20_000 });
    await ws.getByRole("button", { name: "Open the report" }).click();
    await expect(page.getByRole("dialog", { name: "Caching the API: three approaches" })).toBeVisible();
    await page.keyboard.press("Escape");
    await clean(page, "report");

    // operations: a query, a chart, a change that waits, then a rollout
    await scenario("Operations").click();
    await ws.getByRole("button", { name: "Jobs are piling up since this morning. Find out why." }).click();
    await ws.getByRole("button", { name: "Approve", exact: true }).click({ timeout: 15_000 });
    await expect(ws.getByRole("progressbar", { name: "Rollout progress" })).toBeVisible();
    await expect(ws.getByText("The wait is back to 3 s.")).toBeVisible({ timeout: 15_000 });
    await clean(page, "rolled out");

    // browsing: pictures of the page, a question in the middle
    await scenario("Browsing").click();
    await ws.getByRole("button", { name: "Book a meeting room for Thursday afternoon." }).click();
    const room = ws.getByRole("radio", { name: /Large room/ });
    await expect(room).toBeVisible({ timeout: 15_000 });
    await clean(page, "question");
    await room.click();
    await ws.getByRole("button", { name: "Book it" }).click();
    await expect(ws.getByText("It is in your calendar.")).toBeVisible({ timeout: 15_000 });
    await clean(page, "booked");

    // learning: a cited answer, a quiz with one mistake, then the nudge
    await scenario("Learning").click();
    await ws.getByRole("button", { name: "Why are there two high tides a day? Then quiz me." }).click();
    await expect(ws.getByRole("button", { name: /2 sources/ })).toBeVisible({ timeout: 20_000 });
    await expect(ws.getByText("Thought for 2.2 s")).toBeVisible();
    await ws.getByRole("radio", { name: "12 hours 25 minutes" }).click();
    await ws.getByRole("checkbox", { name: "At new moon" }).click();
    await ws.getByRole("radio", { name: "False" }).click();
    await ws.getByRole("button", { name: "Submit" }).click();
    await expect(ws.getByText("2 / 3 correct")).toBeVisible();
    await expect(page.getByText("You missed one about spring tides.")).toBeVisible();
    await clean(page, "graded");
    await page.locator("[data-yunui=chat-nudge-bubble]").getByRole("button", { name: "Dismiss" }).click();

    await expect(ws.getByRole("tab", { name: "Memory" })).toHaveCount(0);
    await ws.getByRole("button", { name: /^Context: / }).click();
    await page.getByRole("button", { name: "Usage details" }).click();
    const usage = page.getByRole("dialog", { name: "Usage" });
    await expect(usage.getByText("Claude Opus 5.6")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(usage).toHaveCount(0);
  });
}

for (const width of [390, 1440]) {
  test(`composer controls ${width}px`, async ({ page }) => {
    await open(page, width, "light");
    const ws = workspace(page);
    const message = ws.getByRole("textbox", { name: "Message" });
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpEWQAAAABJRU5ErkJggg==", "base64");
    await ws.locator("input[type=file]").setInputFiles({ name: "shot.png", mimeType: "image/png", buffer: png });
    await expect(ws.getByRole("list", { name: "Files to send" }).locator('[title="shot.png"] img')).toBeVisible();

    await ws.getByRole("button", { name: "Add files and tools" }).click();
    await page.getByRole("menuitemcheckbox", { name: "Web search" }).click();
    await expect(page.getByRole("menu")).toHaveCount(0);

    // connectors and permissions have their own buttons, or rows in the same menu when there is no room
    if (width < 500) {
      await ws.getByRole("button", { name: "Add files and tools" }).click();
      await page.getByRole("menuitem", { name: /^Connectors/ }).click();
    } else {
      await expect(ws.getByRole("button", { name: "Web search" })).toHaveAttribute("aria-pressed", "true");
      await expect(ws.getByRole("button", { name: "Permissions: Approve for me" })).toBeVisible();
      await ws.getByRole("button", { name: "Connectors: 2 on" }).click();
    }
    const connectors = page.getByRole("dialog", { name: "Connectors" });
    await connectors.getByRole("button", { name: "Connect: Postgres" }).click();
    await expect(connectors.getByRole("switch", { name: "Postgres" })).toBeChecked({ timeout: 5_000 });
    await page.keyboard.press("Escape");
    await expect(connectors).toHaveCount(0);

    // one line: attach, model and send share a centre, read in one go so a scroll cannot come between
    await expect.poll(() => ws.locator("[data-yunui=chat-composer]").evaluate((root) => new Set(['[aria-label^="Add files"]', "[data-model-trigger]", '[data-state="send"]'].map((selector) => {
      const box = root.querySelector(selector)!.getBoundingClientRect();
      return Math.round(box.y + box.height / 2);
    })).size)).toBe(1);

    await ws.getByRole("button", { name: /^Select a model/ }).click();
    const menu = page.locator('[data-yunui="chat-composer-models"]');
    await menu.getByRole("combobox", { name: "Search models…" }).fill("sonnet");
    await menu.getByRole("option", { name: /Claude Sonnet 5\.6/ }).click();
    await expect(ws.getByRole("button", { name: "Select a model: Claude Sonnet 5.6" })).toBeVisible();
    await ws.getByRole("button", { name: /^Effort: / }).click();
    await page.getByRole("slider", { name: "Effort" }).press("End");
    await page.keyboard.press("Escape");
    await expect(ws.getByRole("button", { name: "Effort: High" })).toBeFocused();

    await ws.getByRole("button", { name: "Voice input" }).click();
    await expect(ws.getByRole("button", { name: "Voice input" })).toHaveAttribute("aria-pressed", "true");
    await expect(message).toHaveValue(/Summarise what changed/, { timeout: 5_000 });

    await ws.getByRole("button", { name: "Send" }).click();
    await expect(ws.getByText("Searched")).toBeVisible();
    await expect(ws.locator('[title="shot.png"] img')).toBeVisible();
    await clean(page, "sent");
    await ws.locator("[data-yunui=context-meter]").click();
    await expect(page.getByText("Files and sources")).toBeVisible();
  });
}

test("stop ends a reply where it is", async ({ page }) => {
  await open(page, 1440, "light");
  const ws = workspace(page);
  await ws.getByRole("button", { name: "The date range picker drops the last day. Fix it." }).click();
  await ws.getByRole("button", { name: "Stop" }).click();
  await expect(ws.getByText("Stopped before the run was finished.")).toBeVisible();
  await expect(ws.getByRole("button", { name: "Send" })).toBeVisible();
});

test("full access answers the permission by itself", async ({ page }) => {
  await open(page, 1440, "light");
  const ws = workspace(page);
  await ws.getByRole("button", { name: /^Permissions: / }).click();
  await page.getByRole("menuitemradio", { name: /^Full access/ }).click();
  await ws.getByRole("button", { name: /drops the last day/ }).click();
  await expect(ws.getByRole("button", { name: "Copy the reply" })).toBeVisible({ timeout: 30_000 });
});
