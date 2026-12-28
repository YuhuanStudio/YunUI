// node swift/check.mjs <folder of YunDesign> [--sheet file.png] [--only Button]
// Every look, in every theme, with the words it was read with and with others, drawn by the web and by Swift, and laid over each other.
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { looks, open, stage } from "./capture.mjs";

const args = process.argv.slice(2), option = (k) => { const i = args.indexOf(`--${k}`); return i < 0 ? null : args.splice(i, 2)[1]; };
const sheet = option("sheet"), option2 = args.includes("--wrong") && args.splice(args.indexOf("--wrong"), 1), only = option("only"), [yundesign] = args;
const PAD = 8, dir = await mkdtemp(path.join(tmpdir(), "yunui-swift-")), page = await open();
try {
    const specs = await page.pages.light.evaluate(() => Object.fromEntries(Object.entries(window.specs).map(([k, { axes, words = {}, other = null, width = null, press, accept = {} }]) => [k, { soft: "soft-edge" in accept, axes, words, other, width, panel: !!press }])));
    const jobs = Object.entries(specs).filter(([k]) => !only || k === only).flatMap(([name, s]) => looks(s.axes).flatMap((look) => ["light", "dark", "black"].flatMap((mode) => [{ words: s.words, width: s.width }, ...(s.other ? [{ words: s.other.words, width: s.other.width ?? s.width, other: true }] : [])].map((o) => ({ name, look, mode, ...o })))))
        .map((j, i) => ({ ...j, file: path.join(dir, `${i}.png`), web: path.join(dir, `${i}w.png`) }));
    const swift = async () => {
        await writeFile(path.join(dir, "jobs.json"), JSON.stringify(jobs.map(({ name, look, words, width, mode, file }) => ({ name, look, words, width, mode, file }))));
        execFileSync("swift", ["build", "--product", "YunDesignLooks"], { cwd: yundesign, stdio: ["ignore", "ignore", "inherit"] });
        const bin = execFileSync("swift", ["build", "--show-bin-path"], { cwd: yundesign, encoding: "utf8" }).trim();
        return JSON.parse(execFileSync(path.join(bin, "YunDesignLooks"), [path.join(dir, "jobs.json")], { encoding: "utf8", maxBuffer: 1e8 }));
    };
    await Promise.all(["light", "dark", "black"].map(async (mode) => {
        const p = page.pages[mode];
        for (const j of jobs.filter((x) => x.mode === mode)) {
            await p.evaluate(stage, [j.name, j.look, j.words, j.width]);
            // the panel of a list has its own ground and place: only what is looked at is drawn, on the ground Swift uses
            const box = await p.evaluate((pad) => { const el = window.shown; for (let a = el.parentElement; a; a = a.parentElement) { a.style.overflow = "visible"; if (a !== document.body) { a.style.background = "transparent"; a.style.boxShadow = "none"; a.style.borderColor = "transparent"; } } document.querySelectorAll("body *").forEach((c) => { if (!c.contains(el) && ["absolute", "fixed"].includes(getComputedStyle(c).position) && c.getBoundingClientRect().top >= el.getBoundingClientRect().bottom) c.style.visibility = "hidden"; }); document.querySelectorAll("#case").forEach((c) => { if (!c.contains(el)) c.style.visibility = "hidden"; }); const own = el.getBoundingClientRect(), place = document.querySelector("#case").getBoundingClientRect(), r = el.parentElement.id === "case" && document.querySelector("#case").style.width.endsWith("px") && !getComputedStyle(el).display.startsWith("inline") ? new DOMRect(place.x, own.y, place.width, own.height) : own, text = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const range = document.createRange(); range.selectNodeContents(walk.currentNode); for (const t of range.getClientRects()) if (t.width > 1) { const right = Math.min(t.right, r.right); text.push([t.x - r.x + pad, t.y - r.y + pad, right - t.x, t.height]); } } return { text, x: r.x - pad, y: r.y - pad, width: r.width + 2 * pad, height: r.height + 2 * pad }; }, PAD);
            if (specs[j.name].panel) j.width = box.width - 2 * PAD; // as wide as its panel made it
            j.size = [box.width - 2 * PAD, box.height - 2 * PAD];
            const { text, ...clip } = box; j.text = text;
            await p.screenshot({ path: j.web, clip });
        }
    }));
    const sizes = await swift(), p = page.pages.light, url = async (f) => `data:image/png;base64,${(await readFile(f)).toString("base64")}`;
    // shape   outside letters: nothing like it within a point of its place in the other picture
    // ground  even areas: how far the colours are apart
    // ink     letters, which each smooths in its own way: the strongest colour in each piece of text
    const compare = ([a, b, text]) => Promise.all([a, b].map(async (s) => { const i = new Image(); i.src = s; await i.decode(); return i; })).then((im) => {
        const w = Math.max(...im.map((i) => i.width)), h = Math.max(...im.map((i) => i.height));
        const px = im.map((i) => { const c = new OffscreenCanvas(w, h).getContext("2d"); c.drawImage(i, 0, 0); const [r, g, b] = c.getImageData(1, 1, 1, 1).data; c.fillStyle = `rgb(${r} ${g} ${b})`; c.fillRect(0, 0, w, h); c.drawImage(i, 0, 0); return c.getImageData(0, 0, w, h).data; });
        const letters = new Uint8Array(w * h), far = (p, i, q, j) => Math.max(Math.abs(p[i] - q[j]), Math.abs(p[i + 1] - q[j + 1]), Math.abs(p[i + 2] - q[j + 2]));
        for (const [x, y, tw, th] of text) for (let Y = Math.max(0, Math.floor(y * 2 - 2)); Y < Math.min(h, (y + th) * 2 + 2); Y++) letters.fill(1, Y * w + Math.max(0, Math.floor(x * 2 - 3)), Y * w + Math.min(w, Math.ceil((x + tw) * 2 + 4)));
        const lost = (p, q, x, y) => { const i = (y * w + x) * 4; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && far(p, i, q, (Y * w + X) * 4) <= 12) return false; } return true; };
        const even = (p, x, y) => { const i = (y * w + x) * 4; for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [2, 2], [-2, -2], [2, -2], [-2, 2]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h || far(p, i, p, (Y * w + X) * 4) > 1) return false; } return true; };
        let bad = 0, all = 0, ground = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!letters[y * w + x]) { all++; if (lost(px[0], px[1], x, y) || lost(px[1], px[0], x, y)) bad++; if (even(px[0], x, y) && even(px[1], x, y)) ground = Math.max(ground, far(px[0], (y * w + x) * 4, px[1], (y * w + x) * 4)); }
        const strongest = (p, [x, y, tw, th]) => { const g = (Math.floor(y * 2) * w + Math.max(0, Math.floor(x * 2) - 2)) * 4; let best = g, d = 0; for (let Y = Math.floor(y * 2); Y < (y + th) * 2 && Y < h; Y++) for (let X = Math.floor(x * 2); X < (x + tw) * 2 && X < w; X++) { const i = (Y * w + X) * 4, k = far(p, i, p, g); if (k > d) { d = k; best = i; } } return p.slice(best, best + 3); };
        return { bad: (bad / Math.max(1, all)) * 100, ground, ink: Math.max(0, ...text.map((r) => far(strongest(px[0], r), 0, strongest(px[1], r), 0))) };
    });
    const by = {}; let wrong = 0;
    for (const j of jobs) {
        const [w, h] = sizes[j.file], r = await p.evaluate(compare, [await url(j.web), await url(j.file), j.text]);
        Object.assign(j, r, { dw: w - j.size[0], dh: h - j.size[1] });
        j.fails = Math.abs(j.dw) > 0.25 + Math.max(1, j.text.length) || Math.abs(j.dh) > 0.5 || j.bad > (specs[j.name].soft ? 1.5 : 0.1) || j.ground > (specs[j.name].soft ? 5 : 2) || j.ink > 24; wrong += j.fails;
        const o = (by[j.name] ??= { looks: 0, wrong: 0, w: 0, h: 0, bad: 0, ground: 0, ink: 0 }); o.looks++; o.wrong += j.fails; o.w = Math.max(o.w, Math.abs(j.dw)); o.h = Math.max(o.h, Math.abs(j.dh)); o.bad = Math.max(o.bad, j.bad); o.ground = Math.max(o.ground, j.ground); o.ink = Math.max(o.ink, j.ink);
    }
    console.table(Object.fromEntries(Object.entries(by).map(([k, o]) => [k, { pictures: o.looks, wrong: o.wrong, "width off by": +o.w.toFixed(2), "height off by": +o.h.toFixed(2), "shape off %": +o.bad.toFixed(2), "ground off /255": o.ground, "ink off /255": o.ink }])));
    const worst = Object.keys(by).flatMap((k) => jobs.filter((j) => j.name === k && j.fails).sort((a, b) => b.bad - a.bad).slice(0, 3));
    for (const j of worst) console.log(`✗ ${j.name} ${Object.values(j.look).join(" ")} ${j.mode}${j.other ? " (other words)" : ""}: ${j.dw.toFixed(1)} × ${j.dh.toFixed(1)}, shape ${j.bad.toFixed(2)}%, ground ${j.ground}, ink ${j.ink}`);
    if (sheet) {
        const show = option2 ? worst : [...new Set([...worst, ...Object.keys(by).flatMap((k) => { const mine = jobs.filter((j) => j.name === k); return mine.filter((_, i) => i % Math.max(1, Math.floor(mine.length / 14)) === 0); })])];
        const cells = await Promise.all(show.map(async (j) => `<div style="break-inside:avoid;margin:0 0 6px"><small>${j.name} ${Object.values(j.look).join(" ")} ${j.mode} ${j.bad.toFixed(1)}%</small><br><img style="zoom:${option2 ? 1.5 : 0.5};image-rendering:pixelated" src="${await url(j.web)}"> <img style="zoom:${option2 ? 1.5 : 0.5};image-rendering:pixelated" src="${await url(j.file)}"></div>`));
        await p.setViewportSize({ width: 1900, height: 900 }); await p.setContent(`<body style="background:#9a9a9a;color:#000;font:11px system-ui;columns:${option2 ? 1 : 3};margin:8px">${cells.join("")}`); await p.waitForTimeout(300); await p.screenshot({ path: sheet, fullPage: true });
    }
    console.log(wrong ? `${wrong} of ${jobs.length} pictures differ` : `${jobs.length} pictures agree`); if (wrong) process.exitCode = 1;
} finally { await page.close(); await rm(dir, { recursive: true, force: true }); }
