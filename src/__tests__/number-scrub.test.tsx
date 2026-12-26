import { fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { NumberInput } from "../primitives/number-input";
import { Inspector, InspectorRow, InspectorSection } from "../patterns/inspector";

const event = (target: Element | Window, type: string, init: MouseEventInit) => fireEvent(target, new MouseEvent(type, { bubbles: true, button: 0, ...init }));

function Field(props: Partial<React.ComponentProps<typeof NumberInput>> & { seen: (n: number) => void }) {
  const { seen, ...rest } = props;
  const [v, setV] = React.useState(10);
  return <NumberInput value={v} onChange={(n) => { setV(n); seen(n); }} {...rest} />;
}

describe("NumberInput scrub", () => {
  it("drags sideways, ten at a time with Shift, inside its ends, and Escape puts it back", () => {
    const seen = vi.fn();
    render(<Field seen={seen} scrubLabel="W" min={0} max={50} />);
    const grip = screen.getByText("W");
    event(grip, "pointerdown", { clientX: 100 });
    event(window, "pointermove", { clientX: 109 });
    expect(seen).toHaveBeenLastCalledWith(13);
    event(window, "pointermove", { clientX: 115, shiftKey: true });
    expect(seen).toHaveBeenLastCalledWith(33);
    event(window, "pointermove", { clientX: 160, shiftKey: true });
    expect(seen).toHaveBeenLastCalledWith(50);
    event(window, "pointermove", { clientX: 157 });
    expect(seen).toHaveBeenLastCalledWith(49);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(seen).toHaveBeenLastCalledWith(10);
    event(window, "pointermove", { clientX: 300 });
    expect(seen).toHaveBeenLastCalledWith(10);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("spinbutton", { name: "W" })).toBeInTheDocument();
  });

  it("steps fractions cleanly and by ten with Shift", () => {
    const seen = vi.fn();
    render(<Field seen={seen} step={0.1} aria-label="o" />);
    const input = screen.getByRole("spinbutton");
    fireEvent.keyDown(input, { key: "ArrowUp", shiftKey: true });
    expect(seen).toHaveBeenLastCalledWith(11);
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(seen).toHaveBeenLastCalledWith(11.1);
  });

  it("lets a number above min be typed digit by digit", () => {
    const seen = vi.fn();
    render(<Field seen={seen} min={5} aria-label="o" />);
    const input = screen.getByRole("spinbutton");
    fireEvent.change(input, { target: { value: "1" } });
    expect(input).toHaveValue(1);
    expect(seen).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "15" } });
    expect(seen).toHaveBeenLastCalledWith(15);
    fireEvent.change(input, { target: { value: "2" } });
    fireEvent.blur(input);
    expect(seen).toHaveBeenLastCalledWith(5);
  });
});

describe("Inspector", () => {
  it("names its card, groups and rows", () => {
    render(
      <Inspector title="Card">
        <InspectorSection title="Layout">
          <NumberInput scrubLabel="W" value={1} size="sm" />
          <InspectorRow label="Opacity"><NumberInput value={2} unit="%" size="sm" scrub /></InspectorRow>
        </InspectorSection>
      </Inspector>,
    );
    expect(screen.getByRole("region", { name: "Card" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Layout" })).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: "Opacity" })).toHaveAccessibleDescription("%");
  });
});
