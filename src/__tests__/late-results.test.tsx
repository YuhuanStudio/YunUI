import { createRef } from "react";
import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { CommandPalette } from "../primitives/command-palette";
import { useDismissOnOutside } from "../lib/hooks";

const item = (id: string) => ({ id, title: id });

it("keeps the chosen command when results arrive above it", () => {
    const props = { open: true, onClose: () => {}, query: "a", onQueryChange: () => {} };
    const { rerender } = render(<CommandPalette {...props} items={[item("one"), item("two")]} />);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
    rerender(<CommandPalette {...props} items={[item("zero"), item("one"), item("two")]} />);
    expect(screen.getByRole("option", { name: /two/ })).toHaveAttribute("aria-selected", "true");
    rerender(<CommandPalette {...props} query="ab" items={[item("zero"), item("two")]} />);
    expect(screen.getByRole("option", { name: /zero/ })).toHaveAttribute("aria-selected", "true");
});

it("knows a press inside from one outside in a shadow root", () => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "open" });
    const panel = root.appendChild(document.createElement("div"));
    const row = panel.appendChild(document.createElement("button"));
    const ref = createRef<HTMLDivElement>() as { current: HTMLDivElement | null };
    ref.current = panel;
    const dismiss = vi.fn();
    renderHook(() => useDismissOnOutside(true, dismiss, ref));
    fireEvent.mouseDown(row, { composed: true });
    expect(dismiss).not.toHaveBeenCalled();
    fireEvent.mouseDown(document.body);
    expect(dismiss).toHaveBeenCalledOnce();
    host.remove();
});
