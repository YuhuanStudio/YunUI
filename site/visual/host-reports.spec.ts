import { expect, test, type Page } from "./test";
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
import { createPortal } from "react-dom";
import { ConfirmModal } from "./src/primitives/modal/ConfirmModal";
import { StateMessage } from "./src/primitives/state-message";
import { Alert } from "./src/primitives/alert";
import { Avatar, AvatarFallback } from "./src/primitives/avatar";
import { AvatarGroup } from "./src/primitives/avatar-group";
import { ArtifactCard } from "./src/ai/artifact-card";
import { IconTile } from "./src/primitives/icon-tile";
import { ToolCall, ToolCallGroup } from "./src/ai/tool-call";
const FILE = "quarterly_report_final_version_with_a_very_long_name_".repeat(4) + ".pdf";
function Second() {
    const [asking, setAsking] = useState(false);
    const [root, setRoot] = useState(null);
    const words = { "common.status": { warning: "警告", loading: "載入中" } };
    return (
        <YunUIProvider reducedMotion shadowRoots={[root]} adapters={{ useT: (ns) => (key) => words[ns]?.[key] ?? ns + "." + key }}>
            <button type="button" onClick={() => setAsking(true)}>Delete</button>
            <ConfirmModal isOpen={asking} onClose={() => setAsking(false)} onConfirm={() => {}} title={"Delete " + FILE + "?"} message="It cannot be undone." confirmText="Delete it" cancelText="Keep" />
            <div data-testid="busy"><StateMessage status="loading" title="載入訊息" /></div>
            <Alert variant="warning">Low space</Alert>
            <Alert variant="info">All well</Alert>
            <AvatarGroup max={2}>{["AB", "CD", "EF"].map((n) => <Avatar key={n}><AvatarFallback>{n}</AvatarFallback></Avatar>)}</AvatarGroup>
            <div style={{ background: "var(--bg-elevated)" }}><IconTile shape="circle">K</IconTile></div>
            <div style={{ width: 420 }}><ArtifactCard kind="diff" title="Change" changes={[{ name: "src/a.ts", added: 3, removed: 1, actions: <button type="button">Undo</button> }, { name: "src/b.ts", added: 3, removed: 1 }]} /></div>
            <ToolCallGroup duration={<span data-testid="sum" style={{ color: "rgb(1, 100, 1)" }}>+9 −1</span>}><ToolCall name="Edit" status="success" /></ToolCallGroup>
            <div ref={(el) => { if (el && !el.shadowRoot) { const r = el.attachShadow({ mode: "open" }); r.append(document.createElement("div")); setRoot(r); } }} data-testid="shadow" />
            {root && createPortal(<div id="inner" style={{ transition: "opacity 2s" }}>x</div>, root.firstElementChild)}
        </YunUIProvider>
    );
}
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
createRoot(document.body.appendChild(document.createElement("div"))).render(window.__second ? <Second /> : <App />);
`;

let bundle = "";
test.beforeAll(async () => {
    const require = createRequire(join(root, "package.json"));
    const esbuild = require(require.resolve("esbuild", { paths: [dirname(require.resolve("tsup/package.json"))] }));
    const built = await esbuild.build({ stdin: { contents: HARNESS, resolveDir: root, loader: "tsx" }, bundle: true, write: false, format: "iife", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' } });
    bundle = built.outputFiles[0].text;
});

let sheets: string[] = [];
async function open(page: Page, second = false) {
    await page.setViewportSize({ width: 1200, height: 900 });
    if (!sheets.length) {
        await page.goto("/docs/components/dialog");
        sheets = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel=stylesheet]"), (link) => link.href));
    }
    await page.route("**/reports-harness", (route) => route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><html><head></head><body></body></html>" }));
    await page.goto("/reports-harness");
    for (const url of sheets) await page.addStyleTag({ url });
    await page.evaluate((on) => { (window as unknown as { __second: boolean }).__second = on; }, second);
    await page.addScriptTag({ content: bundle });
    await expect(second ? page.getByRole("button", { name: "Delete", exact: true }) : row(page, "Page /a")).toBeVisible();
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

test("the second round: long titles, silent marks, host words, shadow roots, aligned counts", async ({ page }) => {
    await open(page, true);
    // a file name without spaces is read whole on a phone
    await page.setViewportSize({ width: 390, height: 800 });
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    const title = page.getByRole("heading", { name: /^Delete quarterly/ });
    await expect(title).toBeVisible();
    expect(await title.evaluate((el) => [el.scrollWidth <= el.clientWidth + 1, el.getBoundingClientRect().right <= window.innerWidth, el.getBoundingClientRect().height > 60])).toEqual([true, true, true]);
    await page.getByRole("button", { name: "Keep" }).click();
    await page.setViewportSize({ width: 1200, height: 900 });
    // the host's words once, English for those it lacks
    await expect(page.getByTestId("busy")).toHaveText("載入訊息");
    await expect(page.getByTestId("busy").getByRole("status")).toHaveText("載入訊息");
    await expect(page.getByRole("alert")).toHaveText("警告: Low space");
    await expect(page.getByRole("status").filter({ hasText: "All well" })).toHaveText("Information: All well");
    await expect(page.getByTestId("sum")).toHaveCSS("color", "rgb(1, 100, 1)");
    // both rows' counts end at the same place
    const ends = await page.locator("[data-yunui=artifact-card] section").evaluateAll((all) => all.map((el) => Math.round(Array.from(el.querySelectorAll("span")).filter((x) => x.textContent === "−1").at(-1)!.getBoundingClientRect().right)));
    expect(ends[0]).toBe(ends[1]);
    expect(await page.getByTestId("shadow").evaluate((el) => parseFloat(getComputedStyle(el.shadowRoot!.getElementById("inner")!).transitionDuration))).toBeLessThan(0.001);
});

test("initials and the +N chip can be read in every theme", async ({ page }) => {
    await open(page, true);
    for (const theme of ["", "dark", "true-black dark"]) {
        const low = await page.evaluate((theme) => {
            document.documentElement.className = theme;
            const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
            const paint = (list: string[]) => { c.clearRect(0, 0, 1, 1); for (const x of list) { c.fillStyle = x; c.fillRect(0, 0, 1, 1); } return Array.from(c.getImageData(0, 0, 1, 1).data.slice(0, 3)); };
            const light = (v: number[]) => { const [r, g, b] = v.map((x) => { const y = x / 255; return y <= 0.03928 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!; };
            return Array.from(document.querySelectorAll<HTMLElement>("*")).filter((el) => /^(AB|CD|K|\+1)$/.test(el.textContent!) && !el.children.length).map((el) => {
                const grounds: string[] = [];
                for (let e: Element | null = el; e; e = e.parentElement) grounds.unshift(getComputedStyle(e).backgroundColor);
                const [a, b] = [light(paint([theme ? "#000" : "#fff", ...grounds])), light(paint([theme ? "#000" : "#fff", ...grounds, getComputedStyle(el).color]))];
                return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            });
        }, theme);
        expect(low).toHaveLength(4);
        for (const ratio of low) expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
});

test("a press in the sidebar chooses a row; it closes a drawer and never a sidebar that stands beside the page", async ({ page }) => {
    for (const [width, collapses] of [[1440, false], [390, true]] as const) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/showcase#sidebar-with-collapse");
        // by address, not by role: a shut drawer is out of the accessibility tree
        const link = page.locator('a.nav-item[href="#playground"]');
        const bar = page.locator("aside, nav").filter({ has: link }).last();
        await link.scrollIntoViewIfNeeded();
        await expect.poll(() => link.evaluate((el) => Object.keys(el).some((key) => key.startsWith("__reactProps")))).toBe(true);
        await link.hover();
        await expect(link.locator(".yunui-nav-label")).not.toHaveAttribute("title");
        await link.click();
        await expect(link).toHaveAttribute("aria-current", "page");
        await page.waitForTimeout(400);
        const right = await bar.evaluate((el) => el.getBoundingClientRect().right - el.parentElement!.getBoundingClientRect().left);
        expect(right < 10).toBe(collapses);
    }
});
