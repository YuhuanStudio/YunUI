// The hand-drawn wobble of a sequence diagram is an SVG filter. Its region decides what it costs.
import { render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MermaidDiagram } from "../content/mermaid-diagram";

vi.mock("mermaid", () => ({
    default: {
        initialize: () => {},
        render: async () => ({ svg: '<svg viewBox="0 0 600 400"><defs></defs><rect x="10" y="10" width="100" height="40"></rect><line x1="60" y1="50" x2="60" y2="390"></line><line x1="60" y1="50" x2="60" y2="390"></line><text x="20" y="30">Alice</text></svg>' }),
    },
}));

const boxes: Record<string, { x: number; y: number; width: number; height: number }> = { rect: { x: 10, y: 10, width: 100, height: 40 }, line: { x: 60, y: 50, width: 0, height: 340 } };
const proto = SVGElement.prototype as unknown as { getBBox?: () => unknown };
afterEach(() => { delete proto.getBBox; });

it("crops the wobble to each shape: a region the size of the diagram on every shape froze Safari when it came into view", async () => {
    proto.getBBox = function (this: SVGElement) { return boxes[this.tagName.toLowerCase()] ?? { x: 0, y: 0, width: 0, height: 0 }; };
    const view = render(<MermaidDiagram chart={"sequenceDiagram\nAlice->>Bob: hi"} enableZoom={false} />);
    await waitFor(() => expect(view.container.querySelector("rect")).not.toBeNull(), { timeout: 3000 });
    for (const shape of view.container.querySelectorAll<SVGElement>("rect, line")) {
        const id = /url\(["']?#([^"')]+)/.exec(shape.getAttribute("style") ?? "")?.[1];
        const filter = view.container.querySelector(`[id="${id}"]`)!;
        expect(filter).not.toBeNull();
        // the shape and what the wobble and its stroke may add
        expect(Number(filter.getAttribute("width"))).toBeLessThanOrEqual(130);
        expect(filter.querySelector("feTurbulence")).not.toBeNull();
    }
    // two shapes of one size share one filter, and the labels have none
    expect(view.container.querySelectorAll("filter")).toHaveLength(3);
    expect(view.container.querySelector("text")!.getAttribute("style")).toBeNull();
    expect(document.body.children).toHaveLength(1);
});
