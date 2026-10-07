import { describe, it, expect } from "vitest";
import { render, fireEvent } from "@testing-library/react";

import { ScrollFade, hasMoreBelow, SCROLL_FADE_DEPTH } from "../primitives/scroll-fade";

describe("hasMoreBelow", () => {
    it("is true until the end, with a sub-pixel tolerance", () => {
        expect(hasMoreBelow({ scrollTop: 0, clientHeight: 100, scrollHeight: 300 })).toBe(true);
        expect(hasMoreBelow({ scrollTop: 200, clientHeight: 100, scrollHeight: 300 })).toBe(false);
        expect(hasMoreBelow({ scrollTop: 199.5, clientHeight: 100, scrollHeight: 300 })).toBe(false);
        expect(hasMoreBelow({ scrollTop: 0, clientHeight: 100, scrollHeight: 100 })).toBe(false);
    });
});

describe("ScrollFade", () => {
    function metrics(el: HTMLElement, m: { clientHeight: number; scrollHeight: number }) {
        Object.defineProperty(el, "clientHeight", { configurable: true, value: m.clientHeight });
        Object.defineProperty(el, "scrollHeight", { configurable: true, value: m.scrollHeight });
    }
    it("sets a constant pixel depth, never a percentage", () => {
        const { container } = render(<ScrollFade depth={30}>x</ScrollFade>);
        const el = container.firstChild as HTMLElement;
        expect(el.style.getPropertyValue("--scroll-fade-depth")).toBe("30px");
        expect(SCROLL_FADE_DEPTH).toBe(22);
    });
    it("fades only while more content is below", () => {
        const { container } = render(<ScrollFade>x</ScrollFade>);
        const el = container.firstChild as HTMLElement;
        expect(el.dataset.more).toBe("false");
        metrics(el, { clientHeight: 100, scrollHeight: 300 });
        el.scrollTop = 0;
        fireEvent.scroll(el);
        expect(el.dataset.more).toBe("true");
        el.scrollTop = 200;
        fireEvent.scroll(el);
        expect(el.dataset.more).toBe("false");
    });
    it("forwards onScroll and the ref", () => {
        let called = 0;
        let ref: HTMLDivElement | null = null;
        const { container } = render(<ScrollFade ref={(n) => { ref = n; }} onScroll={() => { called += 1; }}>x</ScrollFade>);
        fireEvent.scroll(container.firstChild as HTMLElement);
        expect(called).toBe(1);
        expect(ref).toBe(container.firstChild);
    });
});
