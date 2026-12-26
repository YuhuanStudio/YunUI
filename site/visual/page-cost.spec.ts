import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

// Opening something small must not style the host's whole page again. A property that is inherited (`pointer-events`,
// a custom property) or a rule like `[open] > *` on the body does: 27 000 elements for one menu on a table of a
// thousand rows, unseen on a small page. So the page is made large, and the elements styled at once are counted.
const LAYERS: [page: string, open: RegExp][] = [
  ["components/dropdown-menu", /^Open menu$/],
  ["components/select", /Next\.js/],
  ["components/dialog", /^Open dialog$/],
  ["components/modal", /^Open modal$/],
  ["components/confirm-modal", /^Delete project$/],
  ["components/sheet", /^Open sheet$/],
  ["components/command-palette", /^Open palette/],
  ["components/popover", /^Open popover$/],
  ["components/tooltip", /^Hover me$/],
  ["components/picker", /Taipei/],
  ["components/combobox", /Next\.js|Framework/],
  ["components/floating-panel", /^Details$/],
  ["components/toast", /^Success$/],
];

for (const [path, name] of LAYERS) {
  test(`${path} leaves the page alone when it opens and closes`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "only Chromium says how many elements it styled");
    await page.goto(`/docs/${path}`, { waitUntil: "networkidle" });
    const trigger = page.locator("button, [role=combobox], input").filter({ visible: true }).and(page.getByRole("button", { name }).or(page.getByRole("combobox", { name })).or(page.getByRole("combobox"))).first();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.evaluate((el) => {
      const many = document.createElement("div");
      many.style.cssText = "height:0;overflow:hidden";
      many.innerHTML = "<p><span><b>a</b></span></p>".repeat(2000);
      el.closest("body > *")!.append(many); // beside the trigger's own page: another child of the body may be hidden
    });
    await page.waitForTimeout(500);
    const cdp = await page.context().newCDPSession(page);
    const styled: number[] = [];
    cdp.on("Tracing.dataCollected", ({ value }) => {
      for (const event of value as unknown as { name: string; args?: { elementCount?: number } }[]) if (event.name === "UpdateLayoutTree") styled.push(event.args?.elementCount ?? 0);
    });
    await cdp.send("Tracing.start", { categories: "devtools.timeline", transferMode: "ReportEvents" });
    await trigger.hover();
    await trigger.click();
    await page.waitForTimeout(500);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(700);
    const done = new Promise((resolve) => cdp.once("Tracing.tracingComplete", resolve));
    await cdp.send("Tracing.end");
    await done;
    expect(styled.length).toBeGreaterThan(0);
    expect(Math.max(...styled), "elements styled at once, of a page of 6000 more").toBeLessThan(3000);
  });
}

/** The library in a page of the test's own: rows of buttons that count their clicks, and layers over them. */
async function layerPage(page: Page) {
  const root = join(process.cwd(), ".."); // playwright runs in site/
  const load = createRequire(join(root, "package.json"));
  const esbuild = load(load.resolve("esbuild", { paths: [dirname(load.resolve("tsup/package.json"))] }));
  const source = `
    import { createRoot } from "react-dom/client";
    import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./src/primitives/dialog";
    import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./src/primitives/dropdown-menu";
    import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./src/primitives/select";
    window.hits = 0;
    const Menu = ({ name }) => <DropdownMenu><DropdownMenuTrigger>{name}</DropdownMenuTrigger><DropdownMenuContent align="start"><DropdownMenuItem onSelect={() => { window.chosen = name; }}>Rename</DropdownMenuItem></DropdownMenuContent></DropdownMenu>;
    const Pick = ({ name }) => <Select defaultValue="a"><SelectTrigger aria-label={name}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="a">Alpha</SelectItem><SelectItem value="b">Beta</SelectItem></SelectContent></Select>;
    createRoot(document.getElementById("host")).render(<div style={{ height: 3000 }}>
      <div style={{ display: "flex", gap: 8, width: 300 }}><Menu name="Menu" /><Pick name="Pick" /></div>
      <Dialog><DialogTrigger>Dialog</DialogTrigger><DialogContent aria-describedby={undefined}><DialogTitle>Title</DialogTitle><Menu name="Inner menu" /><Pick name="Inner pick" /></DialogContent></Dialog>
      <button id="under" style={{ position: "fixed", left: 10, bottom: 10, width: 200, height: 60 }} onClick={() => { window.hits += 1; }}>Under</button>
    </div>);`;
  const built = await esbuild.build({ stdin: { contents: source, resolveDir: root, loader: "tsx" }, bundle: true, write: false, jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' } });
  await page.goto("/docs/components/dialog", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    for (const child of Array.from(document.body.children)) (child as HTMLElement).style.display = "none";
    const host = document.createElement("div");
    host.id = "host";
    document.body.append(host);
  });
  await page.addScriptTag({ content: built.outputFiles[0].text });
}

for (const touch of [false, true]) {
  test.describe(touch ? "by touch" : "by mouse", () => {
    test.use({ hasTouch: touch, viewport: { width: 700, height: 800 } });
    test("a press beside an open menu or select shuts it and reaches nothing under it", async ({ page }) => {
      await layerPage(page);
      const press = (x: number, y: number) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      const hits = () => page.evaluate(() => (window as unknown as { hits: number }).hits);
      const under = { x: 60, y: 760 };
      for (const [opener, role] of [[page.getByRole("button", { name: "Menu" }), "menu"], [page.getByRole("combobox", { name: "Pick" }), "listbox"]] as const) {
        await (touch ? opener.tap() : opener.click());
        await expect(page.getByRole(role)).toBeVisible();
        await page.waitForTimeout(300); // Radix listens for a press outside a moment after it opens; a hand is slower
        await press(under.x, under.y);
        await expect(page.getByRole(role)).toHaveCount(0);
        expect(await hits(), role).toBe(0);
      }
      // the page answers again, and is left as it was found
      await expect(page.locator("[data-yunui-shield]")).toHaveCount(0);
      await press(under.x, under.y);
      await expect.poll(hits).toBe(1);
      await expect.poll(() => page.evaluate(() => [document.body.style.pointerEvents, document.getElementById("host")!.style.pointerEvents])).toEqual(["", ""]);
    });

    test("inside a dialog a menu shuts by itself, then the dialog", async ({ page }) => {
      await layerPage(page);
      const press = (x: number, y: number) => (touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
      const dialog = page.getByRole("dialog");
      const opener = page.getByRole("button", { name: "Dialog" });
      await (touch ? opener.tap() : opener.click());
      await expect(dialog).toBeVisible();
      for (const [inner, role] of [[page.getByRole("button", { name: "Inner menu" }), "menu"], [page.getByRole("combobox", { name: "Inner pick" }), "listbox"]] as const) {
        await (touch ? inner.tap() : inner.click());
        await expect(page.getByRole(role)).toBeVisible();
        await page.waitForTimeout(300); // Radix listens for a press outside a moment after it opens; a hand is slower
        await press(20, 780);
        await expect(page.getByRole(role)).toHaveCount(0);
        await expect(dialog).toBeVisible();
      }
      // a row in the menu can be pressed: the shield lies under it
      const inner = page.getByRole("button", { name: "Inner menu" });
      await (touch ? inner.tap() : inner.click());
      const row = page.getByRole("menuitem", { name: "Rename" });
      await (touch ? row.tap() : row.click());
      expect(await page.evaluate(() => (window as unknown as { chosen: string }).chosen)).toBe("Inner menu");
      await expect(page.getByRole("menu")).toHaveCount(0);
      await page.waitForTimeout(300);
      await press(60, 760);
      await expect(dialog).toHaveCount(0);
      expect(await page.evaluate(() => (window as unknown as { hits: number }).hits)).toBe(0);
    });
  });
}

test("the page does not scroll under an open menu", async ({ page }) => {
  await layerPage(page);
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.mouse.move(300, 500);
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toHaveCount(0);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
});
