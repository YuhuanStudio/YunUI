import { expect, test, type Page } from "@playwright/test";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The floating lists inside a modal surface: its focus trap, scroll lock and outside-press rule all take a panel on
// <body> for "outside". The harness renders the built library over a docs page, which brings the stylesheet.
const root = fileURLToPath(new URL("../..", import.meta.url));

const HARNESS = `
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Combobox, ConfirmModal, Dialog, DialogContent, DialogTitle, Picker, Sheet, ThemeToggle } from "./dist/index.js";
import { AccountMenu, LanguageSwitcher } from "./dist/ai.js";

const many = Array.from({ length: 40 }, (_, i) => ({ value: "m" + i, label: "Model " + i }));
function Body() {
    const [locale, setLocale] = useState("en");
    const [model, setModel] = useState("m0");
    const [fruit, setFruit] = useState("");
    const [chosen, setChosen] = useState("");
    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
            <ThemeToggle />
            <LanguageSwitcher locales={[{ value: "en", label: "English" }, { value: "zh", label: "Chinese" }]} currentLocale={locale} onChange={setLocale} />
            <AccountMenu user={{ name: "Ada" }} signInHref="#" items={[{ key: "a", label: "Settings", onSelect: () => setChosen("settings") }, { key: "b", label: "Usage", onSelect: () => setChosen("usage") }]} />
            <Picker aria-label="Model" options={many} value={model} onChange={setModel} />
            <Combobox options={[{ value: "apple", label: "Apple" }, { value: "pear", label: "Pear" }]} value={fruit} onChange={setFruit} placeholder="Fruit" />
            <output>{[locale, model, fruit, chosen].join("|")}</output>
        </div>
    );
}
const host = document.body.appendChild(document.createElement("div"));
const surfaces = {
    dialog: <Dialog open><DialogContent aria-describedby={undefined}><DialogTitle>Settings</DialogTitle><Body /></DialogContent></Dialog>,
    sheet: <Sheet open onClose={() => {}} title="Settings"><Body /></Sheet>,
    // the modal that sits above the others (z 60)
    confirm: <ConfirmModal isOpen title="Settings" message={<Body />} onClose={() => {}} onConfirm={() => {}} />,
};
createRoot(host).render(surfaces[window.__surface]);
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

type Surface = "dialog" | "sheet" | "confirm";
async function open(page: Page, surface: Surface) {
    await page.goto("/docs/components/dialog");
    await page.evaluate((s) => Object.assign(window, { __surface: s }), surface);
    await page.addScriptTag({ content: bundle });
    const dialog = page.getByRole("dialog", { name: "Settings" });
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(400);
    return dialog;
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

for (const surface of ["dialog", "sheet", "confirm"] as const) {
    for (const menu of MENUS) for (const by of ["click", "Enter"]) {
        test(`${menu.name} menu in a ${surface}, opened by ${by}`, async ({ page }) => {
            const dialog = await open(page, surface);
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

    test(`Picker in a ${surface}: type, wheel, choose, leave`, async ({ page }) => {
        const dialog = await open(page, surface);
        const trigger = dialog.getByRole("button", { name: "Model" }).or(dialog.getByRole("combobox", { name: "Model" })).first();
        await trigger.click();
        const search = panel(page).getByRole("combobox");
        await expect(search).toBeFocused();
        await expect.poll(() => uncovered(page)).toBe(true);
        const list = panel(page).getByRole("listbox");
        await list.hover();
        await page.mouse.wheel(0, 300);
        await expect.poll(() => list.evaluate((el) => Math.max(el.scrollTop, el.parentElement!.scrollTop))).toBeGreaterThan(0);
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

    test(`Combobox in a ${surface}: choose by keys and by pointer`, async ({ page }) => {
        const dialog = await open(page, surface);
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
