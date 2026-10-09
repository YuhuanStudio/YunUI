import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommandPalette } from "../primitives/command-palette";

afterEach(() => vi.useRealTimers());

const props = { onClose: () => {}, query: "", onQueryChange: () => {}, items: [] };

describe("CommandPalette presence", () => {
  it("fades out before it unmounts (it used to vanish in one frame)", () => {
    vi.useFakeTimers();
    const { rerender } = render(<CommandPalette open {...props} />);
    act(() => {
      vi.advanceTimersByTime(50);
    });
    const dialog = () => document.querySelector('[role="dialog"]');
    expect(dialog()).not.toBeNull();
    rerender(<CommandPalette open={false} {...props} />);
    expect(dialog()).not.toBeNull();
    expect(dialog()?.getAttribute("data-state")).toBe("closed");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(dialog()).toBeNull();
  });

  it("focuses its input when it opens, so Escape and typing work at once", () => {
    vi.useFakeTimers();
    render(<CommandPalette open {...props} />);
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(document.activeElement?.getAttribute("role")).toBe("combobox");
  });

  it("opens with the open state set one frame after mount", () => {
    vi.useFakeTimers();
    render(<CommandPalette open {...props} />);
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(document.querySelector('[role="dialog"]')?.getAttribute("data-state")).toBe("open");
  });
});
