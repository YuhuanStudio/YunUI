// A theme change does not redraw diagrams nobody can see (each drawing is one long task), and going back to a theme
// draws nothing again.
import { act, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MermaidDiagram } from "../content/mermaid-diagram";

const drawn: string[] = [];
let theme = "";
vi.mock("mermaid", () => ({
    default: {
        initialize: (options: { theme: string }) => { theme = options.theme; },
        render: async () => { drawn.push(theme); return { svg: `<svg viewBox="0 0 10 10"><title>${theme}</title></svg>` }; },
    },
}));

let near: () => void = () => {};
class Watcher {
    constructor(private report: (entries: { isIntersecting: boolean }[]) => void) {}
    observe() { near = () => this.report([{ isIntersecting: true }]); }
    disconnect() {}
}

const flip = async (dark: boolean) => act(async () => {
    document.documentElement.classList.toggle("dark", dark);
    await new Promise((done) => setTimeout(done, 0));
});
const shown = () => document.querySelector("svg title")?.textContent;

afterEach(() => { vi.unstubAllGlobals(); document.documentElement.className = ""; });

describe("a diagram and the page's theme", () => {
    it("is redrawn when it nears the view, and a theme it has had is not drawn twice", async () => {
        vi.stubGlobal("IntersectionObserver", Watcher);
        render(<MermaidDiagram chart="graph TD; A-->B" />);
        await waitFor(() => expect(shown()).toBe("neutral"), { timeout: 3000 });

        await flip(true);
        await new Promise((done) => setTimeout(done, 400));
        expect(drawn).toEqual(["neutral"]);
        expect(shown()).toBe("neutral");

        act(() => near());
        await waitFor(() => expect(shown()).toBe("dark"), { timeout: 3000 });
        expect(drawn).toEqual(["neutral", "dark"]);

        await flip(false);
        act(() => near());
        await waitFor(() => expect(shown()).toBe("neutral"));
        expect(drawn).toEqual(["neutral", "dark"]);
    });
});

describe("a diagram with a label", () => {
    it("is an image of that name, and its zoom button says it", async () => {
        const { findByRole, getByRole } = render(<MermaidDiagram chart="graph TD; L-->M" label="How a reply is made" />);
        await findByRole("button", { name: "Zoom diagram: How a reply is made" }, { timeout: 3000 });
        // inside the button, so hidden to a screen reader, which reads the button's name
        expect(getByRole("img", { name: "How a reply is made", hidden: true })).toBeInTheDocument();
    });
});
