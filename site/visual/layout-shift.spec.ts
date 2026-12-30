import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { expect, test, type Page } from "./test";
import { openShowcase } from "./showcase";

// What arrives late (Mermaid, images, formulas) must have its room held: WebKit does not anchor scrolling,
// so anything that grows above the reader moves the page under them.
test("nothing below the showcase's content moves once its examples stand", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { shift: number }).shift = 0;
    try {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!entry.hadRecentInput) (window as unknown as { shift: number }).shift += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    } catch { /* WebKit has no layout-shift entries: the position below is the check there */ }
  });
  await openShowcase(page);
  await page.evaluate(() => { (window as unknown as { shift: number }).shift = 0; });
  // the group itself: others on the page load files of their own meanwhile
  const top = () => page.evaluate(() => document.querySelector("#content")!.getBoundingClientRect().height);
  const before = await top();
  await expect(page.locator("#content .mermaid-container [role=button]")).toHaveCount(2, { timeout: 30_000 });
  await page.waitForTimeout(1500);
  // KaTeX's own fonts arrive after the text around a formula, and a paragraph may then need one line fewer (seen in
  // WebKit, 11 px). A line is allowed; a diagram, an image or a formula without its room moves the page much further.
  expect(Math.abs((await top()) - before)).toBeLessThan(30);
  expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.1);
});

/** The content CodeBlock in a host page of the test's own, with the site's styles. */
async function hostPage(page: Page, lineHeight: string, numbered: boolean) {
  const root = join(process.cwd(), ".."); // playwright runs in site/
  const load = createRequire(join(root, "package.json"));
  const esbuild = load(load.resolve("esbuild", { paths: [dirname(load.resolve("tsup/package.json"))] }));
  const source = `
    import { createRoot } from "react-dom/client";
    import { CodeBlock } from "./src/content/code-block";
    const code = (n) => Array.from({ length: n }, (_, i) => i === 0 ? "const first = 'a line long enough that a phone has to scroll sideways to reach the end of it';" : "const value" + i + " = " + i + ";").join("\\n");
    createRoot(document.getElementById("host")).render(<>{[1, 8, 80].map((n) => <div key={n} data-n={n} style={{ marginTop: 2500 }}><CodeBlock language="ts" showLineNumbers={${numbered}} defaultExpanded>{code(n)}</CodeBlock></div>)}</>);`;
  const built = await esbuild.build({ stdin: { contents: source, resolveDir: root, loader: "tsx" }, bundle: true, write: false, jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' } });
  await page.goto("/docs/content/code-block", { waitUntil: "networkidle" });
  await page.evaluate((height) => {
    // the docs app keeps running under it, out of sight
    for (const child of Array.from(document.body.children)) (child as HTMLElement).style.display = "none";
    document.body.style.lineHeight = height;
    const host = document.createElement("div");
    host.id = "host";
    host.style.cssText = "padding: 0 16px; max-width: 390px";
    document.body.appendChild(host);
  }, lineHeight);
  await page.addScriptTag({ content: built.outputFiles[0].text });
}

for (const numbered of [false, true]) {
  test(`a code block keeps its height when it is coloured${numbered ? ", with line numbers" : ""}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await hostPage(page, "2.2", numbered);
    for (const lines of [1, 8, 80]) {
      const block = page.locator(`#host [data-n="${lines}"] > div`);
      await expect(block.locator("pre")).toBeAttached();
      await expect(block.locator(".shiki-wrapper")).toHaveCount(0);
      const plain = (await block.boundingBox())!.height;
      await block.scrollIntoViewIfNeeded();
      await expect(block.locator(".shiki-wrapper .line")).toHaveCount(lines);
      expect((await block.boundingBox())!.height, `${lines} lines`).toBe(plain);
      // 1.5 of the 14px type, whatever the page around it says
      expect(await block.locator(".shiki-wrapper pre").evaluate((el) => getComputedStyle(el).lineHeight), `${lines} lines`).toBe("21px");
    }
  });
}
