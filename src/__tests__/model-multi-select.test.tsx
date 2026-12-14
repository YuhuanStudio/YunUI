import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ModelMultiSelect, type ModelMultiSelectProps } from "../ai/model-multi-select";
import type { ModelSelectOption } from "../ai/model-select";

const OPTIONS: ModelSelectOption[] = [
  { id: "a1", label: "Alpha One", group: "alpha", groupLabel: "Alpha", searchText: "first-id", icon: <i data-testid="ic-a1" />, detail: <span>a1-detail</span>, badges: <b>cap</b>, meta: <em>8K</em> },
  { id: "a2", label: "Alpha Two", group: "alpha", groupLabel: "Alpha" },
  { id: "b1", label: "Beta One", group: "beta", groupLabel: "Beta" },
  { id: "b2", label: "Beta Dead", group: "beta", groupLabel: "Beta", disabled: true },
];

function Host(props: Partial<ModelMultiSelectProps> & { initial?: string[]; spy?: (ids: string[]) => void }) {
  const { initial = [], spy, ...rest } = props;
  const [value, setValue] = useState<string[]>(initial);
  return <ModelMultiSelect options={OPTIONS} value={value} onChange={(ids) => { setValue(ids); spy?.(ids); }} {...rest} />;
}
const openPanel = async () => {
  fireEvent.click(screen.getAllByRole("button", { expanded: false })[0]);
  await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
};
const option = (name: string) => screen.getByRole("option", { name: new RegExp(name) });

describe("ModelMultiSelect", () => {
  it("shows the placeholder when empty and chips (icon + label) when selected", () => {
    const { rerender } = render(<ModelMultiSelect options={OPTIONS} value={[]} onChange={vi.fn()} labels={{ placeholder: "Pick" }} />);
    expect(screen.getAllByText("Pick").length).toBeGreaterThan(0);
    rerender(<ModelMultiSelect options={OPTIONS} value={["a1", "b1"]} onChange={vi.fn()} />);
    expect(screen.getByText("Alpha One")).toBeInTheDocument();
    expect(screen.getByText("Beta One")).toBeInTheDocument();
    expect(screen.getByTestId("ic-a1")).toBeInTheDocument();
  });
  it("collapses overflow chips into +N and still shows unknown ids", () => {
    render(<ModelMultiSelect options={OPTIONS} value={["a1", "a2", "b1", "ghost"]} onChange={vi.fn()} maxChips={2} />);
    expect(screen.getByText("+2")).toBeInTheDocument();
    expect(screen.queryByText("Beta One")).toBeNull();
    render(<ModelMultiSelect options={OPTIONS} value={["ghost"]} onChange={vi.fn()} />);
    expect(screen.getByText("ghost")).toBeInTheDocument();
  });
  it("removes a chip with its labelled x button without opening the panel", () => {
    const spy = vi.fn();
    render(<Host initial={["a1", "b1"]} spy={spy} labels={{ removeChip: (l) => `Drop ${l}` }} />);
    fireEvent.click(screen.getByRole("button", { name: "Drop Alpha One" }));
    expect(spy).toHaveBeenCalledWith(["b1"]);
    expect(screen.queryByRole("combobox")).toBeNull();
  });
  it("toggles rows by click, keeps the panel open and announces the count", async () => {
    const spy = vi.fn();
    render(<Host spy={spy} />);
    await openPanel();
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    fireEvent.click(option("Alpha One"));
    fireEvent.click(option("Beta One"));
    expect(spy).toHaveBeenLastCalledWith(["a1", "b1"]);
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(option("Alpha One")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("status")).toHaveTextContent("2 selected");
    fireEvent.click(option("Alpha One"));
    expect(spy).toHaveBeenLastCalledWith(["b1"]);
  });
  it("never toggles a disabled option", async () => {
    const spy = vi.fn();
    render(<Host spy={spy} />);
    await openPanel();
    expect(option("Beta Dead")).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(option("Beta Dead"));
    expect(spy).not.toHaveBeenCalled();
  });
  it("searches over label, searchText and group", async () => {
    render(<Host />);
    await openPanel();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "first-id" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.change(input, { target: { value: "beta" } });
    expect(screen.getAllByRole("option")).toHaveLength(2);
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByRole("option", { name: "No models found" })).toHaveAttribute("aria-disabled", "true");
  });
  it("enforces max: further rows are blocked, selected can be deselected, and no per-group select-all exists", async () => {
    const spy = vi.fn();
    render(<Host max={1} initial={["a1"]} spy={spy} labels={{ maxReached: "Cap hit" }} />);
    await openPanel();
    expect(screen.queryByRole("button", { name: /Select all/ })).toBeNull();
    expect(option("Alpha Two")).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(option("Alpha Two"));
    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByText("Cap hit")).toBeInTheDocument();
    fireEvent.click(option("Alpha One"));
    expect(spy).toHaveBeenCalledWith([]);
    expect(option("Alpha Two")).not.toHaveAttribute("aria-disabled");
  });
  it("opens the panel below the trigger as a floating layer; align=end/start lines up with the trigger edge", async () => {
    const rect = (left: number, right: number) => () => ({ x: left, y: 100, top: 100, bottom: 140, left, right, width: right - left, height: 40, toJSON: () => ({}) });
    const widthSpy = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(384);
    const viewport = vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
    const { unmount, container } = render(<Host align="end" />);
    const root = () => container.querySelector(".relative") as HTMLElement;
    root().getBoundingClientRect = rect(500, 756);
    await openPanel();
    const panel = document.querySelector('[data-yunui="model-multi-select-panel"]') as HTMLElement;
    expect(container.contains(panel)).toBe(false);
    expect(panel.style.position).toBe("fixed");
    expect(panel.dataset.placement).toBe("bottom");
    fireEvent(window, new Event("resize"));
    // end: the panel's right edge sits on the trigger's right edge.
    await waitFor(() => expect(panel.style.left).toBe(`${756 - 384}px`));
    unmount();
    const second = render(<Host />);
    (second.container.querySelector(".relative") as HTMLElement).getBoundingClientRect = rect(500, 756);
    await openPanel();
    const start = document.querySelector('[data-yunui="model-multi-select-panel"]') as HTMLElement;
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(start.style.left).toBe("500px"));
    widthSpy.mockRestore();
    viewport.mockRestore();
  });
  it("clear empties the selection", async () => {
    const spy = vi.fn();
    render(<Host initial={["a1", "a2"]} spy={spy} />);
    await openPanel();
    const footer = document.querySelector('[data-yunui="model-picker-footer"]') as HTMLElement;
    fireEvent.click(within(footer).getByRole("button", { name: "Clear" }));
    expect(spy).toHaveBeenCalledWith([]);
  });
  it("supports arrows, Enter and Space, with Space typing once text exists", async () => {
    const spy = vi.fn();
    render(<Host spy={spy} />);
    await openPanel();
    const input = screen.getByRole("combobox");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input.getAttribute("aria-activedescendant")).toBe(option("Alpha One").id);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(spy).toHaveBeenLastCalledWith(["a1"]);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: " " });
    expect(spy).toHaveBeenLastCalledWith(["a1", "a2"]);
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    // the disabled row is skipped, so the highlight stays on the last enabled row
    expect(input.getAttribute("aria-activedescendant")).toBe(option("Beta One").id);
    fireEvent.change(input, { target: { value: "alpha" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(fireEvent.keyDown(input, { key: " " })).toBe(true);
  });
  it("Backspace in an empty search removes the last chip; Escape closes", async () => {
    const spy = vi.fn();
    render(<Host initial={["a1", "b1"]} spy={spy} />);
    await openPanel();
    const input = screen.getByRole("combobox");
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(spy).toHaveBeenLastCalledWith(["a1"]);
    fireEvent.change(input, { target: { value: "x" } });
    fireEvent.keyDown(input, { key: "Backspace" });
    expect(spy).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("combobox")).toBeNull();
  });
  it("applies host labels and pins without toggling", async () => {
    const pin = vi.fn();
    const spy = vi.fn();
    render(<Host onTogglePin={pin} spy={spy} labels={{ pin: "釘選", selectedCount: (n) => `已選 ${n}` }} />);
    await openPanel();
    fireEvent.click(screen.getAllByRole("button", { name: "釘選" })[0]);
    expect(pin).toHaveBeenCalledWith("a1");
    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("已選 0");
  });
  it("does not open or allow removals when disabled", () => {
    render(<Host initial={["a1"]} disabled />);
    expect(screen.getByRole("button", { name: "Remove Alpha One" })).toBeDisabled();
    fireEvent.click(screen.getAllByRole("button", { name: /Select models/ })[0]);
    expect(screen.queryByRole("combobox")).toBeNull();
  });
  it("keeps option ids unique across two instances (only one panel is open at a time)", async () => {
    render(<><Host /><Host /></>);
    const triggers = screen.getAllByRole("button", { name: /Select models/ });
    fireEvent.click(triggers[0]);
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    const first = screen.getByRole("combobox").getAttribute("aria-controls");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
    fireEvent.click(screen.getAllByRole("button", { name: /Select models/ })[1]);
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    expect(screen.getByRole("combobox").getAttribute("aria-controls")).not.toBe(first);
    const ids = Array.from(document.querySelectorAll("[id]"), (e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
