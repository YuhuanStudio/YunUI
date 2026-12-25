import { test, expect, type Page } from "@playwright/test";
import axe from "axe-core";

/** The showcase's scripted assistant, played from the first screen to the last view. */
const workspace = (page: Page) => page.getByTestId("agent-workspace");

async function open(page: Page, width: number, theme: string) {
  await page.setViewportSize({ width, height: 1000 });
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.goto("/showcase");
  await workspace(page).scrollIntoViewIfNeeded();
}

async function clean(page: Page, state: string) {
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
    test.setTimeout(60_000);
    await open(page, width, theme);
    const ws = workspace(page);
    await clean(page, "empty");

    // a cited answer
    await ws.getByRole("button", { name: "Why are there two high tides a day?" }).click();
    await expect(ws.getByRole("button", { name: "2 sources" })).toBeVisible({ timeout: 20_000 });
    await expect(ws.getByText("Thought for 2.2 s")).toBeVisible();
    await clean(page, "answer");

    // a question, a permission, a background job, its result
    const prompt = ws.getByRole("textbox", { name: "Message" });
    await prompt.fill("/guide");
    await prompt.press("Escape");
    await ws.getByRole("button", { name: "Send" }).click();
    await ws.getByRole("checkbox").first().click();
    await ws.getByRole("button", { name: "Next" }).click();
    await ws.getByRole("radio").first().click();
    await ws.getByRole("button", { name: "Submit" }).click();
    await clean(page, "approval");
    await ws.getByRole("button", { name: "Allow", exact: true }).click();
    await expect(ws.getByRole("progressbar", { name: "Guide progress" })).toBeVisible();
    await ws.getByRole("button", { name: "Open the study guide" }).click({ timeout: 15_000 });
    await expect(page.getByRole("dialog", { name: "Tides study guide" })).toBeVisible();
    await page.keyboard.press("Escape");

    // a quiz with one mistake, then the nudge
    await prompt.fill("/quiz");
    await prompt.press("Escape");
    await ws.getByRole("button", { name: "Send" }).click();
    await ws.getByRole("radio", { name: "12 hours 25 minutes" }).click();
    await ws.getByRole("checkbox", { name: "At new moon" }).click();
    await ws.getByRole("radio", { name: "False" }).click();
    await ws.getByRole("button", { name: "Submit" }).click();
    await expect(ws.getByText("2 / 3 correct")).toBeVisible();
    await expect(page.getByText("You missed one about spring tides.")).toBeVisible();
    await clean(page, "graded");
    await page.locator("[data-yunui=chat-nudge-bubble]").getByRole("button", { name: "Dismiss" }).click();

    await ws.getByRole("tab", { name: "Memory" }).click();
    await ws.getByRole("button", { name: /Forget: Reads metric units/ }).click();
    await expect(ws.getByText("Reads metric units")).toHaveCount(0);
    await clean(page, "memory");
    await ws.getByRole("tab", { name: "Usage" }).click();
    await clean(page, "usage");
  });
}

test("stop ends a reply where it is", async ({ page }) => {
  await open(page, 1440, "light");
  const ws = workspace(page);
  await ws.getByRole("button", { name: "Why are there two high tides a day?" }).click();
  await ws.getByRole("button", { name: "Stop" }).click();
  await expect(ws.getByText("Stopped before the answer was finished.")).toBeVisible();
  await expect(ws.getByRole("button", { name: "Send" })).toBeVisible();
});
