import { test, expect, type Locator, type Page } from "@playwright/test";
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
    // each run is a conversation in the history: beside the chat, or in a sheet where there is no room
    const scenario = async (title: string) => {
      if (width < 1024) await ws.getByRole("button", { name: "History" }).click();
      const list = width < 1024 ? page.getByRole("dialog", { name: "History" }) : ws;
      await list.getByRole("button", { name: new RegExp(`^${title}`) }).click();
    };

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
    await scenario("Jobs piling up");
    await ws.getByRole("button", { name: "Jobs are piling up since this morning. Find out why." }).click();
    await ws.getByRole("button", { name: "Approve", exact: true }).click({ timeout: 15_000 });
    await expect(ws.getByRole("progressbar", { name: "Rollout progress" })).toBeVisible();
    await expect(ws.getByText("The wait is back to 3 s.")).toBeVisible({ timeout: 15_000 });
    await clean(page, "rolled out");

    // browsing: pictures of the page, a question in the middle
    await scenario("Meeting room on Thursday");
    await ws.getByRole("button", { name: "Book a meeting room for Thursday afternoon." }).click();
    const room = ws.getByRole("radio", { name: /Large room/ });
    await expect(room).toBeVisible({ timeout: 15_000 });
    await clean(page, "question");
    await room.click();
    await ws.getByRole("button", { name: "Book it" }).click();
    await expect(ws.getByText("It is in your calendar.")).toBeVisible({ timeout: 15_000 });
    await clean(page, "booked");

    // learning: a cited answer, a quiz with one mistake, then the nudge
    await scenario("Why two tides a day");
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

/* What a composer button opens stands on that button: a small gap above it, the edges in line. */
async function openLow(page: Page, width: number, theme: string) {
  await page.setViewportSize({ width, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.goto("/showcase");
  const ws = page.getByTestId("agent-workspace");
  await ws.scrollIntoViewIfNeeded();
  await expect.poll(() => ws.locator("button").first().evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps"))), { timeout: 30_000 }).toBe(true);
  await page.waitForFunction(() => {
    const seen = window as unknown as { height?: number; since?: number };
    const height = document.documentElement.scrollHeight;
    if (seen.height !== height) Object.assign(seen, { height, since: performance.now() });
    return document.querySelector(".mermaid-container svg") && performance.now() - seen.since! > 600;
  });
  // The composer low in the window, as on a chat page: every panel has room above.
  await ws.locator("[data-yunui=chat-composer]").evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().bottom - innerHeight + 24));
  return ws;
}

async function stands(page: Page, button: Locator, panel: Locator, edge: "start" | "end", name: string) {
  await expect(panel).toBeVisible();
  await expect.poll(async () => {
    const [b, p] = await Promise.all([button.boundingBox(), panel.boundingBox()]);
    const gap = b!.y - (p!.y + p!.height);
    const off = edge === "start" ? p!.x - b!.x : p!.x + p!.width - (b!.x + b!.width);
    // Shifted only where there is no room: then it keeps to the window's side.
    const view = page.viewportSize()!.width;
    // no room to line up: at the edge of the screen, or held at the composer's side (the model list's boundary)
    const box = (await page.getByTestId("agent-workspace").locator("[data-yunui=chat-composer]").boundingBox())!;
    const pushed = p!.x <= 13 || p!.x + p!.width >= view - 13 || Math.abs(p!.x - box.x) <= 2 || (view < 500 && p!.width > view - 90);
    return gap >= 4 && gap <= 10 && (Math.abs(off) <= 2 || pushed) ? "stands" : `gap ${gap.toFixed(1)}, ${edge} edge off by ${off.toFixed(1)}`;
  }, { message: name }).toBe("stands");
}

for (const width of [1440, 390]) {
  for (const theme of ["light", "dark"]) {
    test(`composer menus stand on their buttons ${width}px ${theme}`, async ({ page }, testInfo) => {
      test.setTimeout(120_000);
      const ws = await openLow(page, width, theme);
      const composer = ws.locator("[data-yunui=chat-composer]");
      // the popover that is open (the context card, the effort slider)
      const popper = page.locator("[data-radix-popper-content-wrapper] > *");
      const shot = (name: string) => page.screenshot({ path: testInfo.outputPath(`${name}.png`) });
      const check = async (name: string, button: Locator, panel: Locator, edge: "start" | "end", press = () => button.click()) => {
        await press();
        await stands(page, button, panel, edge, name);
        await shot(name);
        await page.keyboard.press("Escape");
        await expect(panel).toBeHidden();
      };
      const plus = composer.getByRole("button", { name: "Add files and tools" });
      await check("plus", plus, page.getByRole("menu"), "start");

      const connectors = composer.locator("[data-yunui=chat-composer-connectors-trigger]");
      const panel = page.locator("[data-yunui=chat-composer-connectors]");
      if (await connectors.count()) {
        await check("connectors", connectors, panel, "start");
        await check("permissions", composer.locator("[data-yunui=chat-composer-modes]"), page.getByRole("menu"), "start");
      } else {
        await check("connectors-folded", plus, panel, "start", async () => {
          await plus.click();
          await page.getByRole("menuitem", { name: /Connectors/ }).click();
        });
      }
      await check("context", composer.locator("[data-yunui=context-meter]"), popper, "end");
      await check("model", composer.getByRole("button", { name: /^Select a model/ }), page.locator('[data-yunui="chat-composer-models"]'), "end");
      await check("effort", composer.locator("[data-yunui=chat-composer-effort]"), popper, "end");
    });
  }
}
