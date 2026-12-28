import { afterEach, describe, expect, it, vi } from "vitest";
import { applyTheme } from "../lib/theme";

describe("changing the theme", () => {
  afterEach(() => { vi.unstubAllGlobals(); applyTheme({ brand: null }); });

  it("holds the transitions of the page for two frames, once, and only for a change", () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
    vi.stubGlobal("CSSStyleSheet", class { replaceSync() {} });
    const host = { sheets: [] as unknown[] };
    Object.defineProperty(document, "adoptedStyleSheets", { configurable: true, get: () => host.sheets, set: (next) => { host.sheets = next; } });
    const run = () => frames.splice(0).forEach((frame) => frame(0));
    const still = () => document.documentElement.hasAttribute("data-yunui-still");
    applyTheme({ brand: "blue" });
    applyTheme({ brand: "orange" });
    expect(still()).toBe(true);
    run();
    expect(still()).toBe(true);
    run();
    expect(still()).toBe(false);
    applyTheme({ brand: "orange" });
    expect(still()).toBe(false);
    // one sheet, adopted at the first change and kept: taking one away restyles the whole page in WebKit
    expect(host.sheets).toHaveLength(1);
    Reflect.deleteProperty(document, "adoptedStyleSheets");
  });

  it("writes nothing to <html> for what is so already: every write there restyles the page", async () => {
    applyTheme({ brand: "blue" });
    const written: string[] = [];
    const observer = new MutationObserver((records) => records.forEach((one) => written.push(one.attributeName!)));
    observer.observe(document.documentElement, { attributes: true });
    // no attribute is the default, "mono"
    applyTheme({ accentSource: "mono", brand: "blue", accent: null });
    await Promise.resolve();
    expect(written).toEqual([]);
    applyTheme({ accentSource: "brand" });
    applyTheme({ accentSource: "mono" });
    expect(document.documentElement.getAttribute("data-accent-source")).toBe("mono");
    observer.disconnect();
    applyTheme({ accentSource: null });
  });
});
