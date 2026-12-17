import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoldButton } from "../primitives/hold-button";

describe("HoldButton", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("acts only after being held the whole time, by pointer", () => {
    const onHold = vi.fn();
    render(<HoldButton onHold={onHold} duration={3000}>按住放棄</HoldButton>);
    const b = screen.getByRole("button", { name: "按住放棄" });
    fireEvent.pointerDown(b, { button: 0, pointerId: 1 });
    expect(b).toHaveAttribute("data-holding", "true");
    act(() => void vi.advanceTimersByTime(2900));
    fireEvent.pointerUp(b, { pointerId: 1 }); // let go early: nothing
    act(() => void vi.advanceTimersByTime(1000));
    expect(onHold).not.toHaveBeenCalled();
    expect(b).not.toHaveAttribute("data-holding");
    fireEvent.pointerDown(b, { button: 0, pointerId: 1 });
    act(() => void vi.advanceTimersByTime(3000));
    expect(onHold).toHaveBeenCalledTimes(1);
  });

  it("a click alone does nothing; Space or Enter held does it from the keyboard", () => {
    const onHold = vi.fn();
    render(<HoldButton onHold={onHold} duration={1000}>End</HoldButton>);
    const b = screen.getByRole("button", { name: "End" });
    fireEvent.click(b);
    act(() => void vi.advanceTimersByTime(2000));
    expect(onHold).not.toHaveBeenCalled();
    fireEvent.keyDown(b, { key: " " });
    fireEvent.keyDown(b, { key: " ", repeat: true }); // auto-repeat doesn't restart it
    act(() => void vi.advanceTimersByTime(500));
    fireEvent.keyUp(b, { key: " " });
    act(() => void vi.advanceTimersByTime(1000));
    expect(onHold).not.toHaveBeenCalled();
    fireEvent.keyDown(b, { key: "Enter" });
    act(() => void vi.advanceTimersByTime(1000));
    expect(onHold).toHaveBeenCalledTimes(1);
  });

  it("disabled never fires", () => {
    const onHold = vi.fn();
    render(<HoldButton onHold={onHold} disabled duration={100}>x</HoldButton>);
    fireEvent.pointerDown(screen.getByRole("button"), { button: 0, pointerId: 1 });
    act(() => void vi.advanceTimersByTime(500));
    expect(onHold).not.toHaveBeenCalled();
  });
});
