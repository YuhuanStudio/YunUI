import { expect, test, type Page } from "@playwright/test";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// What host apps reported: focus in menus, rows in narrow containers, the true-black page, and the parts added for
// them. The built library on a blank page with the docs site's stylesheets.
const root = fileURLToPath(new URL("../..", import.meta.url));

const HARNESS = `
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSearch, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, Input, Switch, NavItem, Toaster, toast } from "./dist/index.js";
import { SettingRow, SettingsShell, Sidebar } from "./dist/patterns.js";

const folders = ["Archive", "Drafts", "Invoices"];
function Menus({ portal }) {
    const [text, setText] = useState("");
    const [done, setDone] = useState("");
    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger>Move</DropdownMenuTrigger>
                <DropdownMenuContent portal={portal}>
                    <DropdownMenuItem onSelect={() => setDone("rename")}>Rename</DropdownMenuItem>
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger>Folder</DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                            <input aria-label="Own field" />
                            <DropdownMenuItem>Archive</DropdownMenuItem>
                            <DropdownMenuItem>Drafts</DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuSub>
                </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
                <DropdownMenuTrigger>Find</DropdownMenuTrigger>
                <DropdownMenuContent portal={portal}>
                    <DropdownMenuSearch value={text} onValueChange={setText} />
                    {folders.filter((f) => f.toLowerCase().includes(text.toLowerCase())).map((f) => <DropdownMenuItem key={f} onSelect={() => setDone(f)}>{f}</DropdownMenuItem>)}
                </DropdownMenuContent>
            </DropdownMenu>
            <output>{done}</output>
        </>
    );
}
function Shadowed({ children }) {
    const [mount, setMount] = useState(null);
    return (
        <div ref={(el) => { if (!el || mount) return; const shadow = el.shadowRoot ?? el.attachShadow({ mode: "open" }); setMount(shadow.appendChild(document.createElement("div"))); }}>
            {mount && createPortal(<>{window.__sheets.map((href) => <link key={href} rel="stylesheet" href={href} />)}{children}</>, mount)}
        </div>
    );
}
const Btn = ({ name }) => <button type="button" aria-label={name} className="inline-flex size-6 items-center justify-center">+</button>;
const surfaces = {
    menus: <Menus />,
    shadow: <Shadowed><Menus portal={false} /></Shadowed>,
    rows: (
        <div>
            {[320, 640].map((width) => (
                <div key={width} data-width={width} style={{ width }}>
                    <SettingRow title="Project name" description="Shown to everyone" control={<Input aria-label={"Name " + width} />} />
                    <SettingRow title="Notify me" control={<Switch aria-label={"Notify " + width} />} />
                </div>
            ))}
        </div>
    ),
    nav: <div style={{ width: 240 }}><NavItem label="A project with a rather long name" action={<><Btn name="Add" /><Btn name="More" /></>} /></div>,
    toast: (() => {
        const press = () => toast.success("Report is ready", "Open it", { duration: Infinity, onPress: () => window.__log.push("toast"), action: { label: "Undo", onClick: () => window.__log.push("undo") } });
        return <><button type="button" onClick={press}>Tell</button><Toaster /></>;
    })(),
    shell: (
        <div style={{ height: 400, display: "flex" }}>
            <SettingsShell header={<div><div>Settings</div><Input aria-label="Search settings" /></div>} groups={[{ key: "a", items: [{ key: "x", label: "Profile" }] }]} value="x" onValueChange={() => {}} onClose={() => {}}>Panel</SettingsShell>
        </div>
    ),
    sidebar: (() => {
        const Rail = () => {
            const [collapsed, setCollapsed] = useState(false);
            const Icon = (props) => <svg width={props.size} height={props.size} aria-hidden><rect width="100%" height="100%" /></svg>;
            return <div style={{ height: 500 }}><Sidebar appName="Harbour" collapsed={collapsed} collapseMode="rail" onToggleCollapse={() => setCollapsed((v) => !v)} currentPath="/b" onNavigate={() => {}}
                sections={[{ items: [{ label: "Home", href: "/a", icon: Icon }] }, { title: "Workspace", action: <Btn name="New project" />, items: [{ label: "API keys", href: "/b", icon: Icon }] }]} /></div>;
        };
        return <Rail />;
    })(),
};
window.__log = [];
createRoot(document.body.appendChild(document.createElement("div"))).render(<div className="p-4 text-foreground">{surfaces[window.__surface]}</div>);
`;

let bundle = "";
test.beforeAll(async () => {
    const require = createRequire(join(root, "package.json"));
    const esbuild = require(require.resolve("esbuild", { paths: [dirname(require.resolve("tsup/package.json"))] }));
    const built = await esbuild.build({
        stdin: { contents: HARNESS, resolveDir: root, loader: "jsx" },
        bundle: true, write: false, format: "iife", jsx: "automatic", logLevel: "silent",
        define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
    });
    bundle = built.outputFiles[0].text;
});

let sheets: string[] = [];
async function open(page: Page, surface: string) {
    if (!sheets.length) {
        await page.goto("/docs/components/dialog");
        // linked, not copied as text: `cssText` loses shorthands that hold `var()`
        sheets = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel=stylesheet]"), (link) => link.href));
    }
    await page.route("**/gaps-harness", (route) => route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><html><head></head><body></body></html>" }));
    await page.goto("/gaps-harness");
    for (const url of sheets) await page.addStyleTag({ url });
    await page.evaluate(([s, list]) => Object.assign(window, { __surface: s, __sheets: list }), [surface, sheets] as const);
    await page.addScriptTag({ content: bundle });
}

test("typing in a field of a submenu stays in the field, under the pointer too", async ({ page }) => {
    await open(page, "menus");
    await page.getByRole("button", { name: "Move" }).click();
    await page.getByRole("menuitem", { name: "Folder" }).hover();
    const field = page.getByRole("textbox", { name: "Own field" });
    await field.click();
    await page.keyboard.type("dra");
    await expect(field).toHaveValue("dra");
    await expect(field).toBeFocused();
    await page.getByRole("menuitem", { name: "Archive" }).hover();
    await page.keyboard.type("f");
    await expect(field).toHaveValue("draf");
    await expect(field).toBeFocused();
    // the caret moves; the submenu stays open
    await page.keyboard.press("ArrowLeft");
    await expect(field).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Archive" })).toBeFocused();
});

test("a searchable menu: focus, filter, arrows there and back, Enter", async ({ page }) => {
    await open(page, "menus");
    await page.getByRole("button", { name: "Find" }).press("Enter");
    const search = page.getByRole("textbox", { name: "Search…" });
    await expect(search).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "Archive" })).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(search).toBeFocused();
    await page.keyboard.type("inv");
    await expect(page.getByRole("menuitem")).toHaveText(["Invoices"]);
    await page.keyboard.press("Enter");
    await expect(page.locator("output")).toHaveText("Invoices");
    await expect(page.getByRole("menu")).toHaveCount(0);
});

test("without a portal the menu is drawn in place and works in a shadow root", async ({ page }) => {
    await open(page, "shadow");
    await page.getByRole("button", { name: "Move" }).click();
    const item = page.getByRole("menuitem", { name: "Rename" });
    await expect(item).toBeVisible();
    expect(await item.evaluate((el) => el.getRootNode() instanceof ShadowRoot)).toBe(true);
    expect(await page.locator("[data-yunui-shield]").count()).toBe(0);
    await item.click();
    await expect(page.locator("output")).toHaveText("rename");
    await page.getByRole("button", { name: "Find" }).click();
    await expect(page.getByRole("textbox", { name: "Search…" })).toBeFocused();
    await page.keyboard.type("dra");
    await page.keyboard.press("Enter");
    await expect(page.locator("output")).toHaveText("Drafts");
});

test("a setting row arranges itself by its own width, not the screen's", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, "rows");
    const box = async (role: "textbox" | "switch", name: string) => (await page.getByRole(role, { name }).boundingBox())!;
    const title = async (width: number) => (await page.locator(`[data-width="${width}"]`).getByText("Project name").boundingBox())!;
    const narrow = await box("textbox", "Name 320");
    expect(narrow.y).toBeGreaterThan((await title(320)).y + 30);
    expect(narrow.width).toBeGreaterThan(300);
    expect((await box("textbox", "Name 640")).y).toBeLessThan((await title(640)).y + 20);
    // a switch stays beside its words
    const label = (await page.locator('[data-width="320"]').getByText("Notify me").boundingBox())!;
    expect(Math.abs((await box("switch", "Notify 320")).y - label.y)).toBeLessThan(12);
});

test("`dark` beside `true-black` changes nothing, whatever palette is chosen", async ({ page }) => {
    await open(page, "rows");
    const differ = await page.evaluate((list) => {
        const html = document.documentElement;
        const names = new Set<string>();
        const walk = (rules: CSSRuleList) => {
            for (const rule of Array.from(rules)) {
                if (rule instanceof CSSStyleRule) for (const name of Array.from(rule.style)) if (name.startsWith("--")) names.add(name);
                if ("cssRules" in rule) walk((rule as CSSGroupingRule).cssRules);
            }
        };
        for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules);
        const read = () => { const style = getComputedStyle(html); return new Map(Array.from(names, (n) => [n, style.getPropertyValue(n).trim()])); };
        const found: string[] = [];
        for (const palette of ["", ...list]) for (const source of ["", "brand"]) {
            for (const key of ["neutral", "brand", "accent"]) palette ? (html.dataset[key] = palette) : delete html.dataset[key];
            source ? (html.dataset.accentSource = source) : delete html.dataset.accentSource;
            html.className = "true-black";
            const alone = read();
            html.className = "dark true-black";
            for (const [name, value] of read()) if (alone.get(name) !== value) found.push(`${palette || "none"} ${source}: ${name} ${alone.get(name)} -> ${value}`);
            if (!["#000", "#000000"].includes(getComputedStyle(html).getPropertyValue("--bg-base").trim())) found.push(`${palette}: page is not black`);
        }
        return found.slice(0, 20);
    }, ["gray", "slate", "sand", "violet", "rose"]);
    expect(differ).toEqual([]);
});

test("a nav row makes room for each of its buttons", async ({ page }) => {
    await open(page, "nav");
    await page.getByText("A project with").hover();
    await page.waitForTimeout(300);
    const words = (await page.getByText("A project with").boundingBox())!;
    const first = (await page.getByRole("button", { name: "Add" }).boundingBox())!;
    expect(words.x + words.width).toBeLessThanOrEqual(first.x + 1);
});

test("a toast is pressed anywhere; its own button stays a button", async ({ page }) => {
    await open(page, "toast");
    const log = () => page.evaluate(() => (window as unknown as { __log: string[] }).__log);
    const toastBox = page.locator("[data-sonner-toast]");
    await page.getByRole("button", { name: "Tell" }).click();
    await page.getByRole("button", { name: "Undo" }).click();
    expect(await log()).toEqual(["undo"]);
    await expect(toastBox).toHaveCount(0);
    await page.getByRole("button", { name: "Tell" }).click();
    await page.waitForTimeout(500);
    const box = (await toastBox.boundingBox())!;
    // the empty part of the toast, under the words and beside the button
    await page.mouse.click(box.x + box.width / 2, box.y + box.height - 6);
    expect(await log()).toEqual(["undo", "toast"]);
    await expect(toastBox).toHaveCount(0);
});

test("the close button of the settings window is at its top right, past the search field", async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 600 });
    await open(page, "shell");
    const close = (await page.getByRole("button", { name: "Close" }).boundingBox())!;
    const field = (await page.getByRole("textbox", { name: "Search settings" }).boundingBox())!;
    expect(close.y).toBeLessThan(field.y);
    expect(close.x).toBeGreaterThanOrEqual(field.x + field.width);
});

test("the rail keeps the icons where they were, and their names", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await open(page, "sidebar");
    const icon = () => page.getByRole("link", { name: "API keys" }).locator("svg").boundingBox();
    const before = (await icon())!;
    await page.getByRole("button", { name: "Close" }).click();
    await expect.poll(async () => (await page.getByRole("navigation").boundingBox())!.width).toBeLessThan(80);
    const after = (await icon())!;
    expect([Math.round(after.x), Math.round(after.y)]).toEqual([Math.round(before.x), Math.round(before.y)]);
    await expect(page.getByRole("link", { name: "API keys" })).toHaveAttribute("title", "API keys");
    await expect(page.getByRole("button", { name: "New project" })).toBeHidden();
    // the line stands inside the row, clear of the sidebar's edge
    const line = (await page.locator('[data-active="true"]').boundingBox())!;
    const rowBox = (await page.getByRole("link", { name: "API keys" }).boundingBox())!;
    expect(line.x).toBeGreaterThan(rowBox.x);
    expect(line.x + line.width).toBeLessThan(after.x);
    await page.getByRole("button", { name: "Expand" }).focus();
    await page.keyboard.press("Enter");
    await expect.poll(async () => (await page.getByRole("navigation").boundingBox())!.width).toBeGreaterThan(250);
});
