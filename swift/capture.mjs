// Draws every look of every component in WebKit and reads it (`read.js`). The words, colours and lengths are YunUI's own.
import { createRequire } from "node:module";
import path from "node:path";

const here = import.meta.dirname, root = path.join(here, "..");
const from = (file) => createRequire(path.join(root, file));
export const MODES = { light: "", dark: "dark", black: "true-black" };
/** Light again under a brand: a colour that is another one here follows the accent. */
const BRANDED = "brand";
const FORCED = { ":hover": ".is-hover", ":active": ".is-pressed", ":focus-visible": ".is-focus", ":focus-within": ".is-focus", ":focus": ".is-focus" };

/** The page's script and styles. A state is a class too: `.btn:hover` gets `.btn.is-hover` beside it. */
async function parts() {
    const { build } = createRequire(from("package.json").resolve("tsup"))("esbuild");
    const js = await build({ entryPoints: [path.join(here, "page.tsx")], bundle: true, write: false, format: "iife", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error" });
    const site = from("site/package.json"), tailwind = site("@tailwindcss/postcss"), postcss = createRequire(site.resolve("@tailwindcss/postcss"))("postcss");
    const source = `@import "tailwindcss" source(none);\n@import "../styles/yunui.css";\n@source "../src";`;
    const css = await postcss([(tailwind.default ?? tailwind)({ base: root, optimize: { minify: false } })]).process(source, { from: path.join(root, "site/swift.css") });
    css.root.walkRules((rule) => {
        if (!/:(hover|active|focus)/.test(rule.selector)) return;
        const forced = rule.selectors.filter((s) => /:(hover|active|focus)/.test(s)).map((s) => s.replace(/:(hover|active|focus-visible|focus-within|focus)(?![\w-])/g, (m) => FORCED[m]));
        rule.selectors = [...rule.selectors, ...forced];
    });
    return { js: js.outputFiles[0].text, css: `${css.root}\n:root{--font-sans:system-ui!important;--font-mono:ui-monospace!important}body{font-family:system-ui;margin:0;color:var(--text-primary);background:var(--bg-card)}.font-mono{font-family:ui-monospace!important}` };
}

export async function open({ scale = 2 } = {}) {
    const { webkit } = createRequire(from("site/package.json").resolve("@playwright/test"))("playwright-core");
    const { js, css } = await parts(), browser = await webkit.launch(), pages = {};
    for (const [mode, name] of Object.entries({ ...MODES, [BRANDED]: "" })) {
        const page = (pages[mode] = await (await browser.newContext({ viewport: { width: 640, height: 480 }, deviceScaleFactor: scale })).newPage());
        page.on("pageerror", (e) => console.error(`in the page: ${e.message}`));
        await page.setContent(`<!doctype html><html class="${name}" data-theme="${name || "light"}"${mode === BRANDED ? ' data-accent-source="brand" data-brand="violet"' : ""}><body></body></html>`);
        await page.addStyleTag({ content: css });
        await page.addScriptTag({ content: js });
        await page.addScriptTag({ path: path.join(here, "read.js") });
    }
    return { pages, css, close: () => browser.close() };
}

/** Every combination of the axes. */
export const looks = (axes) => Object.entries(axes).reduce((all, [k, values]) => all.flatMap((one) => values.map((v) => ({ ...one, [k]: v }))), [{}]);

/** In the page: draws a look and puts it in its state. Returns the element. */
export const stage = async ([name, look, words, width]) => {
    const s = window.specs[name];
    window.draw(name, look, words, width);
    if (s.press) document.querySelector(`#case ${s.press}`).click();
    if (s.root) { for (let i = 0; i < 60 && !document.querySelector(s.root); i++) await new Promise((r) => setTimeout(r, 10)); }
    const el = (window.shown = s.root ? document.querySelector(s.root) : document.querySelector("#case").firstElementChild);
    if (s.rest && look.state === "rest") el.removeAttribute(s.rest);
    const target = s.state ? el.querySelector(s.state) : el;
    for (const c of { hover: ["is-hover"], pressed: ["is-hover", "is-pressed"], focus: ["is-focus"] }[look.state] ?? []) target.classList.add(c);
    if (look.state === "open") { target.querySelector("button")?.click(); if (target.tagName === "BUTTON") target.click(); }
    // at rest: what a click set going starts a frame later
    void document.body.offsetWidth;
    const moving = s.press || s.root || look.state === "open" || document.getAnimations().length;
    for (let i = 0; moving && i < 3; i++) { await new Promise((r) => requestAnimationFrame(r)); for (const a of document.getAnimations()) try { a.finish(); } catch { a.cancel(); } }
};

export async function capture({ pages, css }) {
    const specs = await pages.light.evaluate(() => Object.fromEntries(Object.entries(window.specs).map(([k, { axes, words = {}, views = [], slots = [], free = [], other = null, width = null, accept = {} }]) => [k, { axes, words, views, slots, free, other, width, accept: Object.keys(accept) }])));
    const out = {}, wrong = [];
    await Promise.all(Object.entries(pages).map(async ([mode, page]) => {
        for (const [name, s] of Object.entries(specs)) for (const [i, look] of looks(s.axes).entries()) {
            const at = ((out[name] ??= { ...s, looks: [] }).looks[i] ??= { look });
            try { await page.evaluate(stage, [name, look]); at[mode] = await page.evaluate(([w, a]) => window.read(window.shown, w, a), [s.words, s.accept]); }
            catch (e) { wrong.push(`${name} ${JSON.stringify(look)} ${mode}: ${e.message.split("\n")[0]}`); }
        }
    }));
    if (wrong.length && process.env.TRY) { const by = {}; for (const w of wrong) { const [k] = w.split(' '); (by[k] ??= new Set()).add(w.replace(/^.*?(not known|a colour|page.evaluate)/, '$1').slice(0, 330)); delete out[k]; } for (const [k, v] of Object.entries(by)) console.log('✗', k, '\n   ', [...v].slice(0, 3).join('\n    ')); } else if (wrong.length) throw new Error(`${wrong.length} looks can't be read:\n${[...new Set(wrong)].slice(0, 12).join("\n")}`);
    // YunUI's own names for its colours, so that Swift says `textPrimary` where the web does.
    const names = [...new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]))].filter((n) => /^--(bg|text|border|accent|success|warning|error|info|color|focus|chart)\b/.test(n));
    const vars = {};
    for (const [mode, page] of Object.entries(pages).filter(([m]) => m !== BRANDED)) for (const [n, c] of Object.entries(await page.evaluate((names) => {
        const el = document.body.appendChild(document.createElement("i")), out = {};
        for (const n of names) { el.style.color = ""; el.style.color = `var(${n}, rgb(1 2 3))`; const c = getComputedStyle(el).color; if (c !== "rgb(1, 2, 3)" && CSS.supports("color", getComputedStyle(document.documentElement).getPropertyValue(n).trim())) out[n] = window.colour(c); }
        return out; }, names))) (vars[n] ??= {})[mode] = c;
    const brand = await pages[BRANDED].evaluate(() => { const el = document.body.appendChild(document.createElement("i")); el.style.color = "var(--color-primary)"; return window.colour(getComputedStyle(el).color); });
    // the corners, off the things that have them
    const corners = await pages.light.evaluate(() => { const at = (html) => { document.body.innerHTML = html; return Math.min(999, parseFloat(getComputedStyle(document.body.firstElementChild).borderTopLeftRadius)); }; return { card: at('<div class="card">x</div>'), box: at('<div style="border-radius:var(--radius-xl)">x</div>'), panel: at('<div style="border-radius:var(--radius-2xl)">x</div>'), button: at('<button class="btn">x</button>'), field: at('<input class="input">') }; });
    for (const [k, v] of Object.entries(corners)) if (!v) throw new Error(`no corner read for ${k}`);
    return { components: out, vars, brand, corners };
}

if (process.argv[1] === import.meta.filename) {
    const { writeFile } = await import("node:fs/promises");
    const o = await open(), began = Date.now();
    try { const c = await capture(o); await writeFile(process.argv[2], JSON.stringify(c)); console.log(Object.entries(c.components).map(([k, v]) => `${k} ${v.looks.length}`).join(", "), `${Date.now() - began} ms`); }
    finally { await o.close(); }
}
