import { expect, test, type Page } from "@playwright/test";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

// The floating lists inside a modal surface: its focus trap, scroll lock and outside-press rule all take a panel on
// <body> for "outside". The harness renders the built library on a blank page with the docs site's stylesheet, under
// both kinds of React root: a <div>, and `document` itself (what Next hydrates), where React listens above <body>.
const root = fileURLToPath(new URL("../..", import.meta.url));

const HARNESS = `
import { useState } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { createPortal } from "react-dom";
import { Combobox, ConfirmModal, Dialog, DialogContent, DialogTitle, Picker, Sheet, ThemeToggle } from "./dist/index.js";
import { AccountMenu, LanguageSwitcher } from "./dist/ai.js";
// a second copy of Radix, as a host's own install can have beside the library's
import * as Theirs from "second:@radix-ui/react-dialog";

const many = Array.from({ length: 40 }, (_, i) => ({ value: "m" + i, label: "Model " + i }));
// an app that lives in a shadow root: surface, trigger and stylesheet all inside it
function Shadowed({ children }) {
    const [mount, setMount] = useState(null);
    return (
        <div ref={(el) => { if (!el || mount) return; const root = el.shadowRoot ?? el.attachShadow({ mode: "open" }); const inner = root.appendChild(document.createElement("div")); setMount(inner); }}>
            {mount && createPortal(<><style>{window.__styles}</style>{children}</>, mount)}
        </div>
    );
}
function Body() {
    const [locale, setLocale] = useState("en");
    const [model, setModel] = useState("m0");
    const [fruit, setFruit] = useState("");
    const [chosen, setChosen] = useState("");
    const record = (type) => (e) => window.__log.push(type + ":" + (e.target.getAttribute("aria-label") || e.target.textContent));
    return (
        <div onFocus={record("focus")} onBlur={record("blur")} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12, width: 320 }}>
            <ThemeToggle />
            <LanguageSwitcher locales={[{ value: "en", label: "English" }, { value: "zh", label: "Chinese" }]} currentLocale={locale} onChange={setLocale} />
            <AccountMenu user={{ name: "Ada" }} signInHref="#" items={[{ key: "a", label: "Settings", onSelect: () => setChosen("settings") }, { key: "b", label: "Usage", onSelect: () => setChosen("usage") }]} />
            <Picker aria-label="Model" options={many} value={model} onChange={setModel} />
            <Combobox options={[{ value: "apple", label: "Apple" }, { value: "pear", label: "Pear" }]} value={fruit} onChange={setFruit} placeholder="Fruit" />
            <output>{[locale, model, fruit, chosen].join("|")}</output>
        </div>
    );
}
const centred = { position: "fixed", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 420, padding: 20, background: "var(--color-popover)", border: "1px solid var(--color-border)" };
const picker = <div style={{ width: 240 }}><Picker aria-label="Model" options={many} value="m0" onChange={() => {}} /></div>;
const surfaces = {
    none: <Body />,
    host: <Theirs.Root open><Theirs.Portal><Theirs.Overlay style={{ position: "fixed", inset: 0 }} /><Theirs.Content style={centred} aria-describedby={undefined}><Theirs.Title>Settings</Theirs.Title><Body /></Theirs.Content></Theirs.Portal></Theirs.Root>,
    // cuts off whatever leaves it, with the trigger on its bottom edge
    clipped: <div role="dialog" aria-label="Settings" style={{ ...centred, height: 120, overflow: "hidden", display: "flex", alignItems: "flex-end" }}>{picker}</div>,
    // still sliding in when the panel is opened
    moving: <div role="dialog" aria-label="Settings" style={{ ...centred, animation: "yunui-test-slide 900ms linear both" }}><style>{"@keyframes yunui-test-slide { from { transform: translate(-50%, -20%) } }"}</style>{picker}<Theirs.Root /></div>,
    // a surface outside, the trigger inside a shadow root inside it
    around: <div role="dialog" aria-label="Settings" style={centred}><Shadowed>{picker}</Shadowed></div>,
    dialog: <Dialog open><DialogContent aria-describedby={undefined}><DialogTitle>Settings</DialogTitle><Body /></DialogContent></Dialog>,
    sheet: <Sheet open onClose={() => {}} title="Settings"><Body /></Sheet>,
    // the modal that sits above the others (z 60)
    shadow: <Shadowed><div role="dialog" aria-label="Settings" style={{ ...centred, height: 160, overflow: "hidden" }}>{picker}</div></Shadowed>,
    confirm: <ConfirmModal isOpen title="Settings" message={<Body />} onClose={() => {}} onConfirm={() => {}} />,
};
window.__log = [];
if (window.__root === "document") hydrateRoot(document, <html><head /><body>{surfaces[window.__surface]}</body></html>, { onRecoverableError() {} });
else createRoot(document.body.appendChild(document.createElement("div"))).render(surfaces[window.__surface]);
`;

// `second:x` and everything of Radix (and its scroll lock) under it are bundled again, as separate modules.
const secondCopy = {
    name: "second-copy",
    setup(build: any) {
        build.onResolve({ filter: /^(second:|@radix-ui\/|react-remove-scroll$)/ }, async (args: any) => {
            if (!args.path.startsWith("second:") && args.namespace !== "second") return;
            const found = await build.resolve(args.path.replace("second:", ""), { kind: args.kind, resolveDir: args.resolveDir });
            return { path: found.path, namespace: "second" };
        });
        build.onLoad({ filter: /.*/, namespace: "second" }, async (args: any) => ({ contents: await readFile(args.path, "utf8"), loader: "js", resolveDir: dirname(args.path) }));
    },
};

let bundle = "";
test.beforeAll(async () => {
    const require = createRequire(join(root, "package.json"));
    const esbuild = require(require.resolve("esbuild", { paths: [dirname(require.resolve("tsup/package.json"))] }));
    const built = await esbuild.build({
        stdin: { contents: HARNESS, resolveDir: root, loader: "jsx" },
        bundle: true, write: false, format: "iife", jsx: "automatic", logLevel: "silent", plugins: [secondCopy],
        define: { "process.env.NODE_ENV": '"production"', "process.env": "{}" },
    });
    bundle = built.outputFiles[0].text;
    // the focus scope really is in there twice
    expect(bundle.split("focusScope.autoFocusOnMount").length - 1).toBeGreaterThan(1);
});

type Surface = "none" | "dialog" | "sheet" | "confirm" | "host" | "clipped" | "moving" | "around" | "shadow";
type Root = "div" | "document";
let styles = "";
async function open(page: Page, surface: Surface, rootKind: Root) {
    if (!styles) {
        await page.goto("/docs/components/dialog");
        styles = await page.evaluate(() => Array.from(document.styleSheets, (sheet) => Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n")).join("\n"));
    }
    // a page of the same origin with none of the site's own scripts
    await page.route("**/menus-harness", (route) => route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><html><head></head><body></body></html>" }));
    await page.goto("/menus-harness");
    await page.evaluate(([s, r, css]) => Object.assign(window, { __surface: s, __root: r, __styles: css }), [surface, rootKind, styles]);
    await page.addScriptTag({ content: bundle });
    await expect(page.getByRole("button", { name: "Ada" }).or(page.getByRole("combobox", { name: "Model" })).or(page.getByRole("button", { name: "Model" })).first()).toBeVisible();
    await page.addStyleTag({ content: styles });
    await page.waitForTimeout(400);
    return surface === "none" ? page.locator("body") : page.getByRole("dialog", { name: "Settings" });
}

const panel = (page: Page) => page.locator("[data-yunui-floating]").first();
const focusInPanel = (page: Page) => page.evaluate(() => !!document.activeElement?.closest("[data-yunui-floating]"));
/** Nothing of the dialog, its scrim or its clipping covers the panel. */
const uncovered = (page: Page) => panel(page).evaluate((el) => {
    const r = el.getBoundingClientRect();
    return [[r.left + 16, r.top + 16], [r.right - 16, r.top + 16], [r.left + 16, r.bottom - 16], [r.right - 16, r.bottom - 16]]
        .every(([x, y]) => el.contains(document.elementFromPoint(x!, y!)));
});

const MENUS = [
    { name: "theme", trigger: /theme/i, result: null },
    { name: "language", trigger: /^Language/, result: /^zh\|/ },
    { name: "account", trigger: /^Ada$/, result: /\|usage$/ },
];

for (const rootKind of ["div", "document"] as const) for (const surface of ["dialog", "sheet", "confirm", "host"] as const) {
    for (const menu of MENUS) for (const by of ["click", "Enter"]) {
        test(`${menu.name} menu in a ${surface} (${rootKind} root), opened by ${by}`, async ({ page }) => {
            const dialog = await open(page, surface, rootKind);
            const trigger = dialog.getByRole("button", { name: menu.trigger });
            if (by === "click") await trigger.click();
            else { await trigger.focus(); await page.keyboard.press("Enter"); }
            await expect.poll(() => focusInPanel(page)).toBe(true);
            await expect.poll(() => uncovered(page)).toBe(true);
            await page.keyboard.press("Home");
            const first = await page.evaluate(() => document.activeElement?.textContent);
            await page.keyboard.press("ArrowDown");
            expect(await page.evaluate(() => document.activeElement?.textContent)).not.toBe(first);
            await page.keyboard.press("Enter");
            await expect(panel(page)).toHaveCount(0);
            await expect(trigger).toBeFocused();
            await expect(dialog).toBeVisible();
            if (menu.result) await expect(dialog.locator("output")).toHaveText(menu.result);

            await trigger.click();
            await expect.poll(() => focusInPanel(page)).toBe(true);
            await page.keyboard.press("Escape");
            await expect(panel(page)).toHaveCount(0);
            await expect(trigger).toBeFocused();
            await expect(dialog).toBeVisible();

            await trigger.click();
            await dialog.getByRole("heading", { name: "Settings" }).click();
            await expect(panel(page)).toHaveCount(0);
            await expect(dialog).toBeVisible();
        });
    }

    test(`Picker in a ${surface} (${rootKind} root): type, wheel, choose, leave`, async ({ page }) => {
        const dialog = await open(page, surface, rootKind);
        const trigger = dialog.getByRole("button", { name: "Model" }).or(dialog.getByRole("combobox", { name: "Model" })).first();
        await trigger.click();
        const search = panel(page).getByRole("combobox");
        await expect(search).toBeFocused();
        await expect.poll(() => uncovered(page)).toBe(true);
        const list = panel(page).getByRole("listbox");
        await list.hover();
        await page.mouse.wheel(0, 300);
        const scrolled = () => list.evaluate((el) => Math.max(el.scrollTop, el.parentElement!.scrollTop));
        await expect.poll(scrolled).toBeGreaterThan(0);
        // and it stays: a measure of the panel once put the list back to its top a moment later
        await page.waitForTimeout(500);
        expect(await scrolled()).toBeGreaterThan(0);
        await page.keyboard.type("Model 3");
        await expect(search).toHaveValue("Model 3");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
        await expect(panel(page)).toHaveCount(0);
        await expect(trigger).toBeFocused();
        await expect(dialog.locator("output")).toContainText("|m3");
        await trigger.click();
        await page.keyboard.press("Escape");
        await expect(panel(page)).toHaveCount(0);
        await expect(dialog).toBeVisible();
        await trigger.click();
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"], [data-yunui-floating]'))).toBe(true);
    });

    test(`Combobox in a ${surface} (${rootKind} root): choose by keys and by pointer`, async ({ page }) => {
        const dialog = await open(page, surface, rootKind);
        const field = dialog.getByRole("combobox", { name: "Fruit" });
        await field.click();
        await expect.poll(() => uncovered(page)).toBe(true);
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
        await expect(dialog.locator("output")).toContainText("|apple|");
        await expect(field).toBeFocused();
        await dialog.getByRole("button", { name: "Toggle options" }).click();
        await panel(page).getByRole("option", { name: "Pear" }).click();
        await expect(dialog.locator("output")).toContainText("|pear|");
        await expect(dialog).toBeVisible();
    });
}

// A form that validates on blur has to hear the same thing everywhere: nothing on the way may swallow focus events.
const EVENTS = [
    { name: "Picker", trigger: (page: Page) => page.getByRole("button", { name: "Model" }).or(page.getByRole("combobox", { name: "Model" })).first() },
    { name: "account menu", trigger: (page: Page) => page.getByRole("button", { name: "Ada" }) },
    { name: "theme menu", trigger: (page: Page) => page.getByRole("button", { name: /theme/i }) },
];

for (const surface of ["none", "dialog", "sheet", "confirm", "host"] as const) for (const { name, trigger } of EVENTS) {
    test(`focus events of a ${name} are the same under both roots (surface: ${surface})`, async ({ page }) => {
        const heard: string[][] = [];
        for (const rootKind of ["div", "document"] as const) {
            await open(page, surface, rootKind);
            const button = trigger(page);
            await page.evaluate(() => { (document.activeElement as HTMLElement | null)?.blur(); });
            await page.evaluate(() => { (window as unknown as { __log: string[] }).__log.length = 0; });
            await button.focus();
            await page.keyboard.press("Enter");
            await expect.poll(() => focusInPanel(page)).toBe(true);
            await page.keyboard.press("Escape");
            await expect(button).toBeFocused();
            heard.push(await page.evaluate(() => (window as unknown as { __log: string[] }).__log.map((entry) => entry.slice(0, 40))));
        }
        expect(heard[1]).toEqual(heard[0]);
        expect(heard[0]!.map((entry) => entry.split(":")[0])).toEqual(["focus", "blur", "focus", "blur", "focus"]);
    });
}

const modelTrigger = (page: Page) => page.getByRole("button", { name: "Model" }).or(page.getByRole("combobox", { name: "Model" })).first();
/** How far the panel is from hanging on its trigger: same left edge, the usual gap below or above. */
const offBy = async (page: Page) => {
    const [p, t] = [await panel(page).boundingBox(), await modelTrigger(page).boundingBox()];
    const gap = Math.min(Math.abs(p!.y - (t!.y + t!.height) - 8), Math.abs(t!.y - (p!.y + p!.height) - 8));
    return Math.round(Math.max(Math.abs(p!.x - t!.x), gap));
};

for (const surface of ["clipped", "moving", "around", "shadow"] as const) {
    test(`Picker in a ${surface} surface: uncovered, on its trigger, usable, nothing shifts`, async ({ page }) => {
        await open(page, surface, "div");
        const box = page.getByRole("dialog", { name: "Settings" });
        const before = surface === "moving" ? null : await box.boundingBox();
        await modelTrigger(page).click();
        await expect(panel(page)).toBeVisible();
        await expect.poll(() => offBy(page), { timeout: 3000 }).toBeLessThanOrEqual(2);
        expect(await panel(page).evaluate((el) => {
            const r = el.getBoundingClientRect(), root = el.getRootNode() as Document | ShadowRoot;
            return el.contains(root.elementFromPoint(r.left + 16, r.top + 16)) && el.contains(root.elementFromPoint(r.right - 16, r.bottom - 16));
        })).toBe(true);
        expect(await panel(page).evaluate((el) => el.matches(":popover-open"))).toBe(true);
        if (before) expect(await box.boundingBox()).toEqual(before);
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
        await expect(panel(page)).toHaveCount(0);
        await expect(modelTrigger(page)).toBeFocused();
    });
}

// The second row is compared: the first may hold the focus, and whether that shows is the browser's call.
// Kept inside the surface the panel must not take on its type or colour, or keep the browser's popover styling.
const LOOK = ["color", "backgroundColor", "fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "textAlign", "paddingTop", "paddingLeft", "borderTopWidth", "borderTopColor", "borderRadius", "boxShadow", "marginTop", "overflow", "width", "height"] as const;
const OPENERS = {
    Picker: (page: Page) => modelTrigger(page).click(),
    Combobox: (page: Page) => page.getByRole("combobox", { name: "Fruit" }).click(),
    theme: (page: Page) => page.getByRole("button", { name: /theme/i }).click(),
    language: (page: Page) => page.getByRole("button", { name: /^Language/ }).click(),
    account: (page: Page) => page.getByRole("button", { name: "Ada" }).click(),
};

for (const [name, opener] of Object.entries(OPENERS)) {
    test(`${name} panel looks the same inside a dialog as outside one`, async ({ page }) => {
        const seen: unknown[] = [];
        for (const surface of ["none", "dialog", "sheet"] as const) {
            await open(page, surface, "div");
            await opener(page);
            await expect.poll(() => focusInPanel(page).then((inside) => inside || name === "Combobox")).toBe(true);
            await page.mouse.move(0, 0);
            await page.waitForTimeout(500);
            seen.push(await panel(page).evaluate((el, props) => [el, el.querySelectorAll('[role="option"], [role^="menuitem"], button:not([data-yunui-focus-sentinel])')[1]!].map((node, i) => {
                const style = getComputedStyle(node);
                // the panel is as tall as the room under its trigger lets it be
                return Object.fromEntries(props.filter((key) => i === 1 || key !== "height").map((key) => [key, style[key as "color"]]));
            }), LOOK as unknown as string[]));
        }
        expect(seen[1]).toEqual(seen[0]);
        expect(seen[2]).toEqual(seen[0]);
    });
}
