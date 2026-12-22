import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChatNudgeBubble } from "../chat";

const rect = (el: Element, left: number, top: number, width: number, height: number) => {
  el.getBoundingClientRect = () => new DOMRect(left, top, width, height);
};

describe("ChatNudgeBubble avoid", () => {
  let player: HTMLDivElement;
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("innerWidth", 1180);
    vi.stubGlobal("innerHeight", 820);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(130);
    player = document.createElement("div");
    player.className = "player";
    document.body.append(player);
  });
  afterEach(() => {
    player.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });
  const anchor = new DOMRect(280, 744, 36, 36);
  const show = () => {
    render(<ChatNudgeBubble text="hi" anchor={anchor} placement="top" avoid=".player" />);
    return screen.getByRole("status");
  };

  it("rises above what is in its way, without an arrow, and comes back when that goes", () => {
    rect(player, 40, 692, 298, 44);
    const box = show();
    expect(parseFloat(box.style.top) + 130).toBeLessThanOrEqual(692);
    expect(box.querySelector("[data-arrow]")).toBeNull();
    rect(player, 0, 0, 0, 0);
    act(() => void vi.advanceTimersByTime(250));
    expect(box.style.top).toBe(`${744 - 12 - 130}px`);
    expect(box.querySelector("[data-arrow]")).not.toBeNull();
  });

  it("steps to the right of something too tall to rise above", () => {
    rect(player, 40, 60, 360, 676);
    const box = show();
    expect(parseFloat(box.style.left)).toBeGreaterThanOrEqual(400);
    expect(box.style.top).toBe(`${744 - 12 - 130}px`);
  });
});
