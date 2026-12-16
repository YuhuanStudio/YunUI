import { describe, expect, it } from "vitest";
import { rehypeChunkFade, type ChunkFadeState } from "../content/rehype-chunk-fade";

const text = (value: string) => ({ type: "text", value });
const el = (tagName: string, ...children: object[]) => ({ type: "element", tagName, properties: {}, children });
const run = (state: ChunkFadeState, tree: object) => {
    (rehypeChunkFade(state)() as (t: object) => void)(tree);
    return tree as { children: { children: { type: string; value?: string; properties?: { className: string[] } }[] }[] };
};

describe("rehypeChunkFade", () => {
    it("marks nothing on the first render and records the total", () => {
        const state: ChunkFadeState = { prev: -1, total: 0, flip: false };
        const tree = run(state, { type: "root", children: [el("p", text("Hello world"))] });
        expect(tree.children[0].children).toHaveLength(1);
        expect(state.total).toBe(11);
    });
    it("wraps only the text past the previous total, alternating the class per commit", () => {
        const state: ChunkFadeState = { prev: 5, total: 0, flip: false };
        let tree = run(state, { type: "root", children: [el("p", text("Hello world"))] });
        expect(tree.children[0].children.map((c) => c.value ?? c.type)).toEqual(["Hello", "element"]);
        expect(tree.children[0].children[1].properties?.className).toEqual(["yunui-chunk-b"]);
        state.prev = 11;
        state.flip = true;
        tree = run(state, { type: "root", children: [el("p", text("Hello world, again"))] });
        expect(tree.children[0].children[1].properties?.className).toEqual(["yunui-chunk-a"]);
    });
    it("leaves code alone", () => {
        const state: ChunkFadeState = { prev: 0, total: 0, flip: false };
        const tree = run(state, { type: "root", children: [el("pre", el("code", text("x = 1")))] });
        expect(JSON.stringify(tree)).not.toContain("yunui-chunk");
    });
});
