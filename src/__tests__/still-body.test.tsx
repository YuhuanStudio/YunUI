// Radix's scroll lock makes the body `position: relative`, which has the browser walk the whole page's paint tree.
// Only there to keep absolutely placed things still while the scrollbar goes, so it is left out exactly where no
// scrollbar takes room and the host has not positioned the body itself. (The rule is in styles/yunui.css; what it does
// in a real engine is in site/visual/still-body.spec.ts.)
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PageShield } from "../lib/page-shield";

const width = (window_: number, page: number) => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(window_);
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(page);
};
const marked = () => document.body.hasAttribute("data-yunui-still-body");
afterEach(async () => {
    await new Promise((done) => setTimeout(done, 350));
    vi.restoreAllMocks();
    document.body.style.position = "";
});

describe("a modal layer and the body", () => {
    it("marks a body that no scrollbar takes room from, and takes the mark off again", async () => {
        width(1000, 1000);
        const view = render(<PageShield />);
        expect(marked()).toBe(true);
        view.unmount();
        await new Promise((done) => setTimeout(done, 350));
        expect(marked()).toBe(false);
    });

    it("leaves a body beside a scrollbar to Radix", () => {
        width(1000, 985);
        render(<PageShield />);
        expect(marked()).toBe(false);
    });

    it("leaves a body the host has positioned", () => {
        width(1000, 1000);
        document.body.style.position = "relative";
        render(<PageShield />);
        expect(marked()).toBe(false);
    });
});
