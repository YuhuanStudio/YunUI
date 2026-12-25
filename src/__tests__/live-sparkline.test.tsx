import { act, render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { LiveSparkline } from "../live";

// its own file: the shared ticker keeps the clock it started with
it("a slow line sleeps between quarter pixels instead of asking for every frame, and still slides", () => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "setTimeout", "clearTimeout", "performance", "Date"] });
  const frames = vi.spyOn(window, "requestAnimationFrame");
  const now = Date.now();
  const { container, unmount } = render(<LiveSparkline label="s" points={[{ t: now - 1000, v: 1 }, { t: now, v: 2 }]} />);
  const line = container.querySelector("g")!;
  const first = line.style.transform;
  frames.mockClear();
  act(() => { vi.advanceTimersByTime(2000); });
  // 375 ms a pixel: a quarter pixel is due about eleven times a second, not sixty
  expect(frames.mock.calls.length).toBeLessThan(45);
  expect(line.style.transform).not.toBe(first);
  unmount();
  vi.useRealTimers();
});
