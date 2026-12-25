import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IconButton } from "../primitives/icon-button";

const enter = (el: Element, pointerType = "mouse") => {
  fireEvent.pointerEnter(el, { pointerType });
  fireEvent.pointerMove(el, { pointerType });
};
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const tip = () => screen.queryByRole("tooltip");

describe("IconButton at rest and wanted", () => {
  beforeEach(() => vi.useFakeTimers({ now: 10_000 }));
  afterEach(() => vi.useRealTimers());

  it("is one button and nothing else until it is wanted, and stays the same button", () => {
    const { container } = render(<IconButton icon={<svg />} label="Like" />);
    const button = screen.getByRole("button", { name: "Like" });
    expect(container.children).toHaveLength(1);
    enter(button);
    wait(299);
    expect(tip()).toBeNull();
    wait(1);
    expect(tip()).toHaveTextContent("Like");
    // the name is the label: nothing reads it twice
    expect(button).not.toHaveAttribute("aria-describedby");
    expect(screen.getByRole("button", { name: "Like" })).toBe(button);
    fireEvent.pointerDown(button);
    expect(tip()).toBeNull();
  });

  it("stays quiet when it comes under a resting pointer or has just been pressed, and opens on the first move", () => {
    render(<IconButton icon={<svg />} label="Copy" />);
    const button = screen.getByRole("button", { name: "Copy" });
    fireEvent.pointerEnter(button, { pointerType: "mouse" });
    wait(1000);
    expect(tip()).toBeNull();
    fireEvent.pointerMove(button, { pointerType: "mouse" });
    wait(300);
    expect(tip()).toHaveTextContent("Copy");
    fireEvent.pointerDown(button);
    fireEvent.pointerMove(button, { pointerType: "mouse" });
    wait(1000);
    expect(tip()).toBeNull();
  });

  it("opens a neighbour at once, ignores touch, and closes on Escape and on scroll", () => {
    render(<><IconButton icon={<svg />} label="One" /><IconButton icon={<svg />} label="Two" /></>);
    const [one, two] = screen.getAllByRole("button");
    enter(one, "touch");
    wait(500);
    expect(tip()).toBeNull();
    enter(one);
    wait(300);
    fireEvent.pointerLeave(one);
    wait(100);
    expect(tip()).toBeNull();
    enter(two);
    wait(0);
    expect(tip()).toHaveTextContent("Two");
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(tip()).toBeNull();
    fireEvent.pointerLeave(two);
    wait(1000);
    enter(two);
    wait(300);
    fireEvent.scroll(document.body);
    expect(tip()).toBeNull();
  });
});

describe("the one pointer listener", () => {
  it("is there once for the page while a tooltip could open, and gone after", () => {
    const added = vi.spyOn(document, "addEventListener"), removed = vi.spyOn(document, "removeEventListener");
    const count = (spy: typeof added) => spy.mock.calls.filter(([type]) => type === "pointermove").length;
    const view = render(<>{Array.from({ length: 20 }, (_, i) => <IconButton key={i} icon={<svg />} label={`b${i}`} />)}</>);
    expect(count(added)).toBe(1);
    view.rerender(<><IconButton key={0} icon={<svg />} label="b0" /></>);
    expect(count(removed as typeof added)).toBe(0);
    view.unmount();
    expect(count(removed as typeof added)).toBe(1);
    added.mockRestore();
    removed.mockRestore();
  });
});
