import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IconButton } from "../primitives/icon-button";

const enter = (el: Element, pointerType = "mouse") => fireEvent.pointerEnter(el, { pointerType });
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
