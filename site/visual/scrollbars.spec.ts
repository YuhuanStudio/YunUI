import { expect, test, type Page } from "@playwright/test";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Scrollbars that take room (a mouse on a Mac, Windows, and every page with YunUI's own thin bars). Playwright hides them
// in Chromium unless told not to, which is why nothing else here sees them.
test.use({ launchOptions: async ({ browserName }, use) => use(browserName === "chromium" ? { ignoreDefaultArgs: ["--hide-scrollbars"] } : {}) });

const root = fileURLToPath(new URL("../..", import.meta.url));
const HARNESS = `
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Tabs, TabsList, TabsTrigger } from "./src/primitives/tabs";
import { Sidebar } from "./src/patterns/sidebar";
import { SettingsShell } from "./src/patterns/settings-shell";
import { Dialog, DialogContent, DialogTitle } from "./src/primitives/dialog";
import { ChatMessageList } from "./src/chat/chat-message-list";
import { ConversationList } from "./src/chat/conversation-list";
import { AgentAvatarGroup } from "./src/ai/agent-avatar";
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));
function App() {
    const [width, setWidth] = useState(600);
    const [n, setN] = useState(1);
    const [open, setOpen] = useState(false);
    window.__set = { width: setWidth, n: setN, open: setOpen };
    return (
        <>
            <div data-testid="tabs" style={{ width }}><Tabs defaultValue="a"><TabsList><TabsTrigger value="a">全部 1</TabsTrigger><TabsTrigger value="b">進行中 0</TabsTrigger><TabsTrigger value="c">已完成 1</TabsTrigger><TabsTrigger value="d">未完成 0</TabsTrigger></TabsList></Tabs></div>
            <div style={{ display: "flex", height: 260 }}>
                <div data-area="sidebar" style={{ width: 256, height: 260 }}><Sidebar layout="inline" appName="A" currentPath="/0" onNavigate={() => {}} sections={[{ items: many(n, (i) => ({ label: "Row " + i, href: "/" + i })) }]} /></div>
                <div data-area="settings" style={{ width: 520, height: 260, display: "flex" }}><SettingsShell header="Settings" groups={[{ key: "g", items: many(n, (i) => ({ key: String(i), label: "Row " + i })) }]} value="0" onValueChange={() => {}}>Panel</SettingsShell></div>
            </div>
            <div data-area="chat" style={{ width: 500, height: 200, display: "flex", flexDirection: "column" }}><ChatMessageList autoScroll={false}>{many(n, (i) => <p key={i} data-row="" style={{ maxWidth: 300, margin: "0 auto", height: 30 }}>Row {i}</p>)}</ChatMessageList></div>
            <div data-area="conversations" style={{ width: 260, height: 200, display: "flex", flexDirection: "column", padding: 8 }}><ConversationList items={many(n, (i) => ({ id: String(i), title: "Row " + i }))} activeId="0" /></div>
            <Dialog open={open}><DialogContent><DialogTitle>Long</DialogTitle><div data-row="">{many(n, (i) => <p key={i} style={{ height: 40 }}>Row {i}</p>)}</div></DialogContent></Dialog>
            <div id="groups" style={{ display: "flex", gap: 12, padding: 12 }}>{[36, 64].flatMap((size) => [1, 2, 3, 5].map((k) => <AgentAvatarGroup key={size + "-" + k} size={size} agents={many(k, (i) => ({ id: "agent-" + i, color: ["#8b5cf6", "#3b82f6", "#10b981", "#f97316", "#e11d48"][i], state: i ? "idle" : "working" }))} />))}</div>
        </>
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

async function open(page: Page) {
    await page.setViewportSize({ width: 1100, height: 900 });
    await page.goto("/docs/components/dialog");
    const sheets = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel=stylesheet]"), (link) => link.href));
    await page.route("**/scrollbars-harness", (route) => route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><html><head></head><body></body></html>" }));
    await page.goto("/scrollbars-harness");
    for (const url of sheets) await page.addStyleTag({ url });
    await page.addScriptTag({ content: bundle });
    await expect(page.getByRole("tab").first()).toBeVisible();
}
const set = (page: Page, key: string, value: unknown) => page.evaluate(([k, v]) => { (window as unknown as { __set: Record<string, (v: unknown) => void> }).__set[k as string]!(v); }, [key, value] as const);

test("a tab row a few pixels too long keeps its height", async ({ page }) => {
    await open(page);
    const row = page.getByTestId("tabs").getByRole("tablist");
    const natural = Math.ceil((await row.boundingBox())!.width);
    for (let less = 0; less <= 10; less++) {
        await set(page, "width", natural - less);
        await expect.poll(() => row.evaluate((el) => (el as HTMLElement).offsetWidth)).toBeLessThanOrEqual(natural - less);
        expect(await row.evaluate((el) => [(el as HTMLElement).offsetHeight, el.clientHeight]), `${less} px short`).toEqual([36, 36]);
    }
});

test("what is in an area stays where it is when the area begins to scroll", async ({ page }) => {
    await open(page);
    await set(page, "open", true);
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(400);
    const places = () => page.evaluate(() => {
        const at = (el: Element | null | undefined) => { const r = el!.getBoundingClientRect(); return [Math.round(r.left * 10) / 10, Math.round(r.width * 10) / 10]; };
        const area = (name: string, row: string) => document.querySelector(`[data-area=${name}] ${row}`);
        return { sidebar: at(area("sidebar", ".nav-item")), settings: at(area("settings", ".nav-item")), chat: at(area("chat", "[data-row]")), conversations: at(area("conversations", ".nav-item, [data-conversation], button")), dialog: at(document.querySelector("[role=dialog] [data-row]")) };
    });
    const scrolls = () => page.evaluate(() => Array.from(document.querySelectorAll("[data-area], [role=dialog]"), (area) => [area, ...area.querySelectorAll("*")].some((el) => el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY))));
    const short = await places();
    expect(await scrolls()).toEqual([false, false, false, false, false]);
    await set(page, "n", 40);
    await expect.poll(scrolls).toEqual([true, true, true, true, true]);
    expect(await places()).toEqual(short);
    // and even: as much room at the right of a row as at its left
    const sides = await page.evaluate(() => ["sidebar", "settings"].map((name) => { const row = document.querySelector(`[data-area=${name}] .nav-item`)!; const nav = row.closest("nav, aside")!.getBoundingClientRect(); const r = row.getBoundingClientRect(); return Math.abs((r.left - nav.left) - (nav.right - r.right)); }));
    for (const off of sides) expect(off).toBeLessThanOrEqual(1);
});

test("a group of agents: one alone is its avatar, two to four stand on one tile", async ({ page }) => {
    await open(page);
    const seen = await page.locator("#groups > *").evaluateAll((all) => all.map((el) => { const r = el.getBoundingClientRect(); const cells = Array.from(el.querySelectorAll("[data-cells]"), (c) => c.getBoundingClientRect()); const left = Math.min(...cells.map((c) => c.left)) - r.left, right = r.right - Math.max(...cells.map((c) => c.right)); return [el.getAttribute("data-yunui"), r.width, cells.length, cells[0]!.width, Math.abs(left - right) <= 1]; }));
    expect(seen).toEqual([
        ["agent-avatar", 36, 1, 23, true], ["agent-avatar-group", 36, 2, 14, true], ["agent-avatar-group", 36, 3, 14, true], ["agent-avatar-group", 36, 4, 14, true],
        ["agent-avatar", 64, 1, 42, true], ["agent-avatar-group", 64, 2, 20, true], ["agent-avatar-group", 64, 3, 20, true], ["agent-avatar-group", 64, 4, 20, true],
    ]);
});
