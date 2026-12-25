import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeldText, HugWidth, LiveBar, LiveNumber, Presence, SkeletonSwap, StableHeight } from "../live";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("LiveBar", () => {
  it("is a named progressbar with the share of fixed + live as its value", () => {
    render(<LiveBar label="Prefill" fixed={[{ fraction: 0.25, tone: "info", label: "cached 1,000" }]} live={0.5} valueText="3,000 of 4,000" />);
    const bar = screen.getByRole("progressbar", { name: "Prefill" });
    expect(bar.getAttribute("aria-valuenow")).toBe("75");
    expect(bar.getAttribute("aria-valuetext")).toBe("3,000 of 4,000");
    expect(bar.className).toContain("bg-selected");
    expect(bar.querySelectorAll("[data-tone]").length).toBe(2);
  });
  it("never lets the live part pass the room the fixed part leaves", () => {
    render(<LiveBar label="p" fixed={[{ fraction: 0.8 }]} live={0.9} />);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("100");
  });
});

describe("HeldText", () => {
  it("gives each number its own box and leaves other text alone", () => {
    const { container } = render(<HeldText text="11.2 / 59.6 GB" />);
    expect(container.textContent).toBe("11.2 / 59.6 GB");
    expect(container.querySelectorAll("[data-yunui=hug-width]").length).toBe(2);
  });
  it("is plain text without a number", () => {
    const { container } = render(<HeldText text="ready" />);
    expect(container.querySelector("[data-yunui=hug-width]")).toBeNull();
    expect(container.textContent).toBe("ready");
  });
});

describe("HugWidth", () => {
  it("renders its children in a right-aligned inline box", () => {
    const { container } = render(<HugWidth align="right">42</HugWidth>);
    const box = container.querySelector("[data-yunui=hug-width]")!;
    expect(box.className).toContain("text-right");
    // the text is clipped by the box, never drawn outside it
    expect(box.className).toContain("overflow-x-clip");
    expect(box.textContent).toBe("42");
  });
});

describe("LiveNumber", () => {
  it("draws the first value at once, formatted, and the empty text for null", () => {
    const { container, rerender } = render(<LiveNumber value={1234.5} digits={1} locale="en-US" />);
    expect(container.querySelector("[data-yunui=live-number]")!.textContent).toBe("1,234.5");
    rerender(<LiveNumber value={null} emptyText="n/a" />);
    expect(container.querySelector("[data-yunui=live-number]")!.textContent).toBe("n/a");
  });
  it("holds a quicker second sample until the interval ends", () => {
    const { container, rerender } = render(<LiveNumber value={1} locale="en-US" />);
    rerender(<LiveNumber value={2} locale="en-US" />);
    const el = container.querySelector("[data-yunui=live-number]")!;
    expect(el.textContent).toBe("1");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(el.textContent).toBe("2");
  });
});

describe("Presence", () => {
  it("enters with motion-enter and leaves with motion-exit before unmounting", () => {
    const { container, rerender } = render(<Presence show>hello</Presence>);
    const el = () => container.querySelector("[data-yunui=presence]");
    expect(el()!.getAttribute("data-state")).toBe("open");
    expect(el()!.className).toContain("motion-enter");
    rerender(<Presence show={false}>gone</Presence>);
    expect(el()!.getAttribute("data-state")).toBe("closing");
    expect(el()!.className).toContain("motion-exit");
    expect(el()!.textContent).toBe("hello");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(el()).toBeNull();
  });
});

describe("SkeletonSwap", () => {
  it("shows only the content when ready on first paint", () => {
    const { container } = render(<SkeletonSwap ready skeleton={<i>skel</i>}>content</SkeletonSwap>);
    expect(container.textContent).toBe("content");
    expect(container.querySelector("[data-yunui=skeleton-swap]")).toBeNull();
  });
  it("stacks skeleton and content in one cell when it becomes ready", () => {
    const { container, rerender } = render(<SkeletonSwap ready={false} skeleton={<i>skel</i>}>content</SkeletonSwap>);
    expect(container.textContent).toBe("skel");
    rerender(<SkeletonSwap ready skeleton={<i>skel</i>}>content</SkeletonSwap>);
    expect(container.textContent).toBe("skelcontent");
    expect(container.querySelector(".motion-enter")).not.toBeNull();
    expect(container.querySelector(".motion-exit")).not.toBeNull();
  });
});

describe("StableHeight", () => {
  it("renders the panels in an inner box with its own classes", () => {
    const { container } = render(<StableHeight watch="a" panelsClassName="space-y-6">x</StableHeight>);
    expect(container.querySelector("[data-yunui=stable-height]")!.firstElementChild!.className).toBe("space-y-6");
  });
});
