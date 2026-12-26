import { expect, test, type Page } from "@playwright/test";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// What the host Prism reported: marks and fills of the sidebar's rows, the app's own motion switch, and panels in a dialog.
const root = fileURLToPath(new URL("../..", import.meta.url));

const HARNESS = `
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { YunUIProvider } from "./src/adapters/context";
import { Sidebar } from "./src/patterns/sidebar";
import { AnimatedNumber } from "./src/primitives/animated-number";
import { Picker } from "./src/primitives/picker";
const Icon = (props) => <svg width={props.size} height={props.size} aria-hidden><rect width="100%" height="100%" /></svg>;
function App() {
    const [path, setPath] = useState("/a");
    const [still, setStill] = useState(false);
    const [n, setN] = useState(0);
    return (
        <YunUIProvider reducedMotion={still}>
            <div style={{ height: 300 }}><Sidebar appName="Harbour" currentPath={path} onNavigate={setPath} sections={[{ items: ["/a", "/b", "/c"].map((href) => ({ label: "Page " + href, href, icon: Icon })) }]} /></div>
            <div style={{ position: "relative", marginLeft: 400 }}><button type="button" onClick={() => setStill(true)}>Still</button>
            <button type="button" onClick={() => setN(5000)}>Count</button></div>
            <output><AnimatedNumber value={n} settleMs={0} immediate={undefined} /></output>
            <div data-testid="narrow" style={{ display: "grid", width: 300 }}><Picker ariaLabel="Mode" value="a" onValueChange={() => {}} showDescription options={[{ value: "a", label: "Balanced", description: "Quick answers with enough care for the work of a whole day" }]} /></div>
            <div role="dialog" aria-label="Host dialog" style={{ fontFamily: "Courier", color: "rgb(1, 2, 3)", fontSize: 30, fontWeight: 700 }}>
                <Picker ariaLabel="Fruit" value="a" onValueChange={() => {}} options={[{ value: "a", label: "Apple" }, { value: "b", label: "Pear" }]} />
            </div>
        </YunUIProvider>
    );
}
createRoot(document.body.appendChild(document.createElement("div"))).render(<App />);
`;

let bundle = "";
test.beforeAll(async () => {
    const require = createRequire(join(root, "package.json"));
    const esbuild = require(require.resolve("esbuild", { paths: [dirname(require.resolve("tsup/package.json"))] }));
    const built = await esbuild.build({ stdin: { contents: HARNESS, resolveDir: root, loader: "tsx" }, bundle: true, write: false, format: "iife", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' } });
    bundle = built.outputFiles[0].text;
});

let sheets: string[] = [];
async function open(page: Page) {
    await page.setViewportSize({ width: 1200, height: 900 });
    if (!sheets.length) {
        await page.goto("/docs/components/dialog");
        sheets = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel=stylesheet]"), (link) => link.href));
    }
    await page.route("**/reports-harness", (route) => route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><html><head></head><body></body></html>" }));
    await page.goto("/reports-harness");
    for (const url of sheets) await page.addStyleTag({ url });
    await page.addScriptTag({ content: bundle });
    await expect(row(page, "Page /a")).toBeVisible();
}
const row = (page: Page, name: string) => page.locator(".nav-item", { hasText: name });
const fill = (page: Page, name: string) => row(page, name).evaluate((el) => getComputedStyle(el).backgroundColor);
const CLEAR = /^(rgba\(0, 0, 0, 0\)|transparent)$/;

test("a pressed sidebar row leaves its ground to the sliding fill, and its line stays full under the pointer", async ({ page }) => {
    await open(page);
    await row(page, "/b").hover();
    await expect.poll(() => fill(page, "/b")).not.toMatch(CLEAR);
    await row(page, "/b").click();
    await expect(row(page, "/b")).toHaveClass(/active/);
    await expect.poll(() => fill(page, "/b")).toMatch(CLEAR);
    expect(await fill(page, "/a")).toMatch(CLEAR);
    await expect.poll(() => row(page, "/b").locator(".nav-state-indicator").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
});

test("the app's less-motion switch stills numbers and transitions", async ({ page }) => {
    await open(page);
    const duration = () => row(page, "/a").evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration));
    expect(await duration()).toBeGreaterThan(0.05);
    await page.getByRole("button", { name: "Still" }).click();
    expect(await duration()).toBeLessThan(0.001);
    await page.evaluate(() => {
        const seen = ((window as unknown as { seen: string[] }).seen = []) as string[];
        const out = document.querySelector("output")!;
        new MutationObserver(() => seen.push(out.textContent!)).observe(out, { childList: true, characterData: true, subtree: true });
    });
    await page.getByRole("button", { name: "Count" }).click();
    await expect(page.locator("output")).toHaveText("5,000");
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual(["5,000"]);
});

test("a panel opened in a dialog has the dialog's typeface and ink, and the page's size", async ({ page }) => {
    await open(page);
    await page.getByRole("dialog").getByRole("button").first().click();
    const type = await page.locator("[data-yunui-layer]").evaluate((el) => { const s = getComputedStyle(el); return [s.fontFamily, s.color, s.fontSize]; });
    expect(type[0]).toContain("Courier");
    expect(type[1]).toBe("rgb(1, 2, 3)");
    expect(type[2]).not.toBe("30px");
});

test("a Picker's description takes the room that is left and never widens the field", async ({ page }) => {
    await open(page);
    const field = page.getByTestId("narrow").getByRole("button");
    expect(await field.evaluate((el) => (el as HTMLElement).offsetWidth)).toBe(300);
    expect(await field.locator("[data-yunui=picker-description]").evaluate((el) => (el as HTMLElement).offsetWidth)).toBeGreaterThan(80);
});
