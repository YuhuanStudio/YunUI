// The slider as it behaved on Radix, written before it got its own light parts.
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Slider } from "../primitives/slider";

const captured = new Set<number>();
const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
const saved = ["setPointerCapture", "hasPointerCapture", "releasePointerCapture", "getBoundingClientRect"].map((k) => [k, proto[k]] as const);
beforeAll(() => {
  proto.setPointerCapture = (id: number) => captured.add(id);
  proto.hasPointerCapture = (id: number) => captured.has(id);
  proto.releasePointerCapture = (id: number) => captured.delete(id);
  proto.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200, right: 200, bottom: 200, x: 0, y: 0, toJSON() {} });
});
afterAll(() => saved.forEach(([k, v]) => { proto[k] = v; }));

const thumbs = () => screen.getAllByRole("slider");
const now = () => thumbs().map((t) => Number(t.getAttribute("aria-valuenow")));
const root = () => document.querySelector("[data-size]") as HTMLElement;
const pointer = (el: Element, type: "pointerDown" | "pointerMove" | "pointerUp", x: number, y = x) =>
  fireEvent[type](el, { pointerId: 1, clientX: x, clientY: y, button: 0 });
// jsdom's PointerEvent drops coordinates
beforeAll(() => {
  if (typeof window.PointerEvent === "undefined") {
    (window as unknown as Record<string, unknown>).PointerEvent = class extends MouseEvent { pointerId: number; constructor(t: string, i: MouseEventInit & { pointerId?: number }) { super(t, i); this.pointerId = i.pointerId ?? 0; } };
  }
});

describe("Slider", () => {
  it("names and orients its thumb, and keeps the classes and attributes of its parts", () => {
    render(<Slider label="Volume" defaultValue={[30]} />);
    const [thumb] = thumbs();
    expect(thumb).toHaveAccessibleName("Volume");
    for (const [k, v] of Object.entries({ "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "30", "aria-orientation": "horizontal", "data-orientation": "horizontal", tabindex: "0" })) expect(thumb).toHaveAttribute(k, v);
    expect(root()).toHaveAttribute("dir", "ltr");
    expect(root()).toHaveAttribute("aria-disabled", "false");
    expect(root()).not.toHaveAttribute("data-disabled");
    const track = root().firstElementChild as HTMLElement;
    expect(track).toHaveAttribute("data-orientation", "horizontal");
    expect((track.firstElementChild as HTMLElement).style.left).toBe("0%");
    expect((track.firstElementChild as HTMLElement).style.right).toBe("70%");
  });

  it.each([
    [{}, ["ArrowRight", 51], ["ArrowUp", 52], ["ArrowLeft", 51], ["ArrowDown", 50], ["PageUp", 60], ["PageDown", 50], ["End", 100], ["Home", 0]],
    [{ dir: "rtl" as const }, ["ArrowLeft", 51], ["ArrowRight", 50], ["ArrowUp", 51], ["ArrowDown", 50]],
    [{ inverted: true }, ["ArrowLeft", 51], ["ArrowRight", 50]],
    [{ orientation: "vertical" as const }, ["ArrowUp", 51], ["ArrowDown", 50], ["ArrowRight", 51], ["ArrowLeft", 50]],
    [{ orientation: "vertical" as const, inverted: true }, ["ArrowDown", 51], ["ArrowUp", 50]],
  ] as const)("steps with the keys %o", (props, ...steps) => {
    const change = vi.fn(), commit = vi.fn();
    render(<Slider defaultValue={[50]} {...props} onValueChange={change} onValueCommit={commit} />);
    const [thumb] = thumbs();
    for (const [key, value] of steps as readonly (readonly [string, number])[]) {
      expect(fireEvent.keyDown(thumb, { key })).toBe(false);
      expect(now()).toEqual([value]);
    }
    expect(change).toHaveBeenCalledTimes(steps.length);
    expect(commit).toHaveBeenCalledTimes(steps.length);
  });

  it("steps by ten with Shift, snaps to the step, and stays inside", () => {
    render(<Slider defaultValue={[0.55]} min={0} max={1} step={0.1} />);
    fireEvent.keyDown(thumbs()[0], { key: "ArrowRight" });
    expect(now()).toEqual([0.7]);
    fireEvent.keyDown(thumbs()[0], { key: "ArrowRight", shiftKey: true });
    expect(now()).toEqual([1]);
  });

  it("follows the pointer and commits once on release", () => {
    const change = vi.fn(), commit = vi.fn();
    render(<Slider defaultValue={[10]} onValueChange={change} onValueCommit={commit} />);
    const track = root().firstElementChild!;
    pointer(track, "pointerDown", 100);
    expect(now()).toEqual([50]);
    expect(document.activeElement).toBe(thumbs()[0]);
    pointer(track, "pointerMove", 150);
    pointer(track, "pointerMove", 900);
    expect(now()).toEqual([100]);
    expect(commit).not.toHaveBeenCalled();
    pointer(track, "pointerUp", 900);
    expect(commit.mock.calls).toEqual([[[100]]]);
    expect(change.mock.calls).toEqual([[[50]], [[75]], [[100]]]);
    pointer(track, "pointerMove", 0);
    expect(now()).toEqual([100]);
  });

  it("holds two thumbs, names them, moves the nearest and lets them cross", () => {
    render(<Slider defaultValue={[20, 80]} />);
    expect(thumbs().map((t) => t.getAttribute("aria-label"))).toEqual([null, null]);
    const track = root().firstElementChild!;
    pointer(track, "pointerDown", 140);
    expect(now()).toEqual([20, 70]);
    pointer(track, "pointerMove", 20);
    expect(now()).toEqual([10, 20]);
    expect(document.activeElement).toBe(thumbs()[0]);
    pointer(track, "pointerUp", 20);
    expect((track.firstElementChild as HTMLElement).style.left).toBe("10%");
    expect((track.firstElementChild as HTMLElement).style.right).toBe("80%");
  });

  it("is controlled, and ignores everything when disabled", async () => {
    const change = vi.fn();
    function Host({ disabled }: { disabled?: boolean }) {
      const [value, setValue] = useState([40]);
      return <><Slider value={value} disabled={disabled} onValueChange={(v) => { change(v); setValue(v); }} /><button onClick={() => setValue([90])}>set</button></>;
    }
    const view = render(<Host />);
    await userEvent.setup().click(screen.getByText("set"));
    expect(now()).toEqual([90]);
    expect(change).not.toHaveBeenCalled();
    view.rerender(<Host disabled />);
    fireEvent.keyDown(thumbs()[0], { key: "Home" });
    pointer(root().firstElementChild!, "pointerDown", 0);
    expect(now()).toEqual([90]);
    expect(thumbs()[0]).not.toHaveAttribute("tabindex");
    expect(thumbs()[0]).toHaveAttribute("data-disabled", "");
    expect(root()).toHaveAttribute("data-disabled", "");
  });

  it("works in a form: submits, tells the form of changes, and resets", () => {
    const input = vi.fn();
    render(
      <form data-testid="f" onInput={input}>
        <Slider name="vol" defaultValue={[30]} />
        <Slider name="band" defaultValue={[1, 2]} max={10} />
      </form>,
    );
    const form = screen.getByTestId("f") as HTMLFormElement;
    expect([...new FormData(form)]).toEqual([["vol", "30"], ["band[]", "1"], ["band[]", "2"]]);
    fireEvent.keyDown(thumbs()[0], { key: "ArrowRight" });
    expect(new FormData(form).get("vol")).toBe("31");
    expect(input).toHaveBeenCalled();
    fireEvent.reset(form);
    expect(now()).toEqual([30, 1, 2]);
  });
});
