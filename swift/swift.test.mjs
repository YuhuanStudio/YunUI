// node --test swift/   (needs WebKit: pnpm --filter yunui-site exec playwright install webkit)
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { looks, open } from "./capture.mjs";
import { emit } from "./emit.mjs";
import { glyph } from "./glyph.mjs";

let page;
before(async () => { page = await open(); });
after(() => page.close());

const read = (html, css = "") => page.pages.light.evaluate(([html, css]) => {
    document.body.innerHTML = `<style>${css}</style><div>${html}</div>`;
    try { return { tree: window.read(document.querySelector("body > div").firstElementChild, { label: "Label" }) }; } catch (e) { return { refused: e.message }; }
}, [html, css]);

test("what Swift would get wrong is refused, by name", async () => {
    for (const [style, word] of [
        ["filter: blur(2px)", "filter"], ["backdrop-filter: blur(2px)", "backdrop-filter"], ["mix-blend-mode: multiply", "mix-blend-mode"], ["clip-path: circle(40%)", "clip-path"],
        ["mask-image: linear-gradient(#000, transparent)", "mask"], ["background: linear-gradient(red, blue)", "background picture"], ["border-bottom: 1px solid red", "border on some sides"],
        ["border-radius: 4px 0 0 0", "unlike corners"], ["transform: rotate(4deg)", "transform"], ["position: absolute; width: 40px", "position"], ["text-transform: uppercase", "text-transform"],
        ["text-wrap: balance", "text-wrap"], ["writing-mode: vertical-rl", "writing-mode"], ["box-shadow: inset 0 2px 4px red", "inner shadow"], ["scale: 1.2", "scale"], ["aspect-ratio: 2", "aspect-ratio"],
    ]) {
        const { refused } = await read(`<div style="${style}">Label</div>`);
        assert.ok(refused?.includes(word), `${style}: ${refused ?? "was let through"}`);
    }
    assert.match((await read("<p>one <b>two</b></p>")).refused, /line of text/);
    assert.match((await read('<div class="x">Label</div>', '.x::before { content: "→"; }')).refused, /::before/);
});

test("rules are read, not results", async () => {
    const { tree } = await read('<div style="display:flex; gap:6px; padding:4px 8px"><span>Label</span><span style="margin-left:auto">b</span></div>');
    assert.equal(tree.item.width, null);
    assert.deepEqual([tree.gap, tree.padding], [[6, 6], [4, 8, 4, 8]]);
    assert.equal(tree.kids[1].item.margin[3], "auto");
    assert.equal(tree.kids[0].kids[0].slot, "label");
});

test("a value is written with the fewest things it depends on", async () => {
    const text = (color, size) => ({ kind: "text", text: "Label", slot: "label", item: { grow: 0, shrink: 1, width: null, height: null, minWidth: 0, maxWidth: null, minHeight: 0, self: null, margin: [0, 0, 0, 0], inline: true }, type: { size, weight: 500, mono: false, digits: false, line: 20, color, track: 0, one: true, lines: null, align: "start" } });
    const box = (kid) => ({ kind: "box", item: { ...kid.item, inline: true }, kids: [kid], direction: "row", wrap: false, gap: [0, 0], align: "center", justify: "flex-start", padding: [0, 0, 0, 0], border: 0, line: null, fill: null, radius: 0, opacity: 1, shift: [0, 0], ring: null, inner: null, marks: [], glow: null, glow2: null, outline: null, motion: null });
    const axes = { tone: ["calm", "loud"], size: ["sm", "md"] }, all = looks(axes).map((look) => { const t = box(text(look.tone === "loud" ? [1, 0, 0, 1] : [0, 0, 0, 1], look.size === "sm" ? 11 : 13)); return { look, light: t, dark: t, black: t, brand: t }; });
    const { "Thing.swift": swift } = emit({ components: { Thing: { axes, words: { label: "Label" }, views: [], slots: [], free: [], accept: [], looks: all } }, vars: {}, brand: [0, 0, 1, 1] });
    assert.match(swift, /foregroundStyle\(tone == \.calm \? /);
    assert.match(swift, /size == \.sm \? \.system\(size: 11/);
    assert.doesNotMatch(swift, /switch/);
});

test("glyphs: relative, smooth and round", () => {
    assert.deepEqual(glyph([{ tag: "path", d: "m6 9 6 6 6-6" }]), ["p.move(to: .init(x: 6, y: 9))", "p.addLine(to: .init(x: 12, y: 15))", "p.addLine(to: .init(x: 18, y: 9))"]);
    const half = glyph([{ tag: "path", d: "M0 0a5 5 0 0110 0" }]);
    assert.equal(half.length, 3);
    assert.match(half[1], /to: \.init\(x: 5, y: -5\)/);
    assert.match(half[2], /to: \.init\(x: 10, y: 0\)/);
    assert.throws(() => glyph([{ tag: "text" }]), /<text>/);
});
