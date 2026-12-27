// The hold itself is exercised in real engines (site/visual/theme-still.spec.ts): jsdom has no transitions. Here: what
// counts as a theme change, and that a server does nothing.
import { afterEach, describe, expect, it, vi } from "vitest";

const still = () => document.documentElement.hasAttribute("data-yunui-still");
const sheetText = () => (document.adoptedStyleSheets[0] as unknown as Sheet).text;
const raf: FrameRequestCallback[] = [];
const frames = () => { for (let i = 0; i < 2; i++) raf.splice(0).forEach((run) => run(0)); };
const tick = () => new Promise((done) => setTimeout(done, 0));

class Sheet {
    text = "";
    cssRules: unknown[] = [];
    replaceSync(text: string) { this.text = text; }
}

async function page() {
    vi.resetModules();
    vi.stubGlobal("CSSStyleSheet", Sheet);
    vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => raf.push(run));
    document.adoptedStyleSheets = [];
    const { watchTheme } = await import("../lib/theme-still");
    watchTheme();
    watchTheme();
}
afterEach(async () => {
    document.documentElement.className = "";
    document.documentElement.removeAttribute("data-brand");
    // the observers of the tests before are still there: let them finish with this cleanup
    await tick();
    frames();
    vi.unstubAllGlobals();
    document.documentElement.removeAttribute("data-yunui-still");
    document.head.innerHTML = "";
});

describe("a theme change seen on <html>", () => {
    it("holds the selectors that transition, by an attribute it takes off after two frames; the sheet stays", async () => {
        document.head.innerHTML = "<style>.fades{transition:color .2s} .plain{color:red} .b::before{transition:opacity 1s} @media screen{.in{transition-duration:1s}} @media print{*{transition-duration:1s}} .off{transition:none}</style>";
        vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "screen" }));
        await page();
        document.documentElement.classList.add("dark");
        await tick();
        expect(still()).toBe(true);
        expect(document.adoptedStyleSheets).toHaveLength(1);
        const text = sheetText();
        expect(text).toContain("html[data-yunui-still] :is(.fades){transition:none!important}");
        expect(text).toContain("html[data-yunui-still] :is(.b)::before{transition:none!important}");
        expect(text).toContain(":is(.in)");
        expect(text).not.toContain(".plain");
        expect(text).not.toContain(".off");
        // the rule for `*` stands under a query that does not apply
        expect(text).not.toContain(":is(*)");
        frames();
        expect(still()).toBe(false);
        expect(document.adoptedStyleSheets).toHaveLength(1);
    });

    it("leaves out what an `@import` brings from elsewhere, and keeps the rest", async () => {
        const unreadable = { get cssRules(): never { throw new DOMException("Cannot access rules", "SecurityError"); } };
        document.head.innerHTML = "<style>.fades{transition:color .2s}</style>";
        Object.defineProperty(document.styleSheets[0]!.cssRules[0], "styleSheet", { value: unreadable });
        await page();
        document.documentElement.classList.add("dark");
        await tick();
        expect(sheetText()).toContain(":is(.fades)");
        expect(sheetText()).not.toContain(":is(*)");
    });

    it("holds everything where a linked sheet cannot be read", async () => {
        document.head.innerHTML = "<style></style>";
        Object.defineProperty(document.styleSheets[0]!, "cssRules", { get() { throw new DOMException("Cannot access rules", "SecurityError"); } });
        await page();
        document.documentElement.classList.add("dark");
        await tick();
        expect(sheetText()).toContain("html[data-yunui-still] :is(*){transition:none!important}");
    });

    it("is a palette too, and is not a class or a style that changes no colour", async () => {
        await page();
        document.documentElement.classList.add("scroll-locked");
        document.documentElement.style.setProperty("--width", "1px");
        await tick();
        expect(still()).toBe(false);
        expect(document.adoptedStyleSheets).toHaveLength(0);
        document.documentElement.setAttribute("data-brand", "violet");
        await tick();
        expect(still()).toBe(true);
    });
});

describe("on a server", () => {
    it("watches nothing", async () => {
        vi.resetModules();
        const observer = vi.fn();
        vi.stubGlobal("window", undefined);
        vi.stubGlobal("MutationObserver", observer);
        const { watchTheme } = await import("../lib/theme-still");
        watchTheme();
        expect(observer).not.toHaveBeenCalled();
    });
});
