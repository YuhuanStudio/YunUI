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
    applyTheme({ brand: "blue" });
    applyTheme({ brand: "orange" });
    expect(host.sheets).toHaveLength(1);
    run();
    expect(host.sheets).toHaveLength(1);
    run();
    expect(host.sheets).toHaveLength(0);
    applyTheme({ brand: "orange" });
    expect(host.sheets).toHaveLength(0);
    Reflect.deleteProperty(document, "adoptedStyleSheets");
  });
});
