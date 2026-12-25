import { render } from "@testing-library/react";
import { memo } from "react";
import { describe, expect, it, vi } from "vitest";
import { useYunUI, YunUIProvider } from "../adapters";
import { useBodyScrollLock } from "../lib/hooks";

// Hosts write objects and functions inline. That must cost them nothing.
describe("inline host values", () => {
  it("does not redraw what reads the adapters when an equal object is passed again", () => {
    let draws = 0;
    const Reader = memo(function Reader() { useYunUI(); draws += 1; return null; });
    const page = () => <YunUIProvider adapters={{ iconBasePath: "/icons" }}><Reader /></YunUIProvider>;
    const { rerender } = render(page());
    rerender(page());
    rerender(page());
    expect(draws).toBe(1);
  });

  it("puts the page back at once when a pinned lock ends", () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    Object.defineProperty(window, "scrollY", { value: 900, configurable: true });
    const match = vi.spyOn(window, "matchMedia").mockImplementation((query) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList);
    const Lock = () => { useBodyScrollLock(true, { pin: true }); return null; };
    render(<Lock />).unmount();
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 900, behavior: "instant" }));
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    match.mockRestore();
    scrollTo.mockRestore();
  });
});
