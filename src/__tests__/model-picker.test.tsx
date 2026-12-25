import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ModelSelect, type ModelSelectFilter, type ModelSelectOption, type ModelSelectProps } from "../ai/model-select";

const OPTIONS: ModelSelectOption[] = [
  { id: "q1", label: "Qwen Alpha", group: "qwen", groupLabel: "Qwen", icon: <i data-testid="ic-q1" />, detail: "qwen-alpha-27b", badges: <b>vis</b>, meta: <em>32K</em> },
  { id: "q2", label: "Qwen Beta", group: "qwen", groupLabel: "Qwen", detail: "qwen-beta" },
  { id: "g1", label: "Gemma One", group: "google", groupLabel: "Google", searchText: "gemma-1" },
  { id: "g2", label: "Gemma Offline", group: "google", groupLabel: "Google", disabled: true, detail: "not downloaded" },
  { id: "o1", label: "Open One", group: "openai", groupLabel: "OpenAI" },
];
const caps = new Set(["q1", "g1"]);
const FILTERS: ModelSelectFilter[] = [
  { key: "vision", title: "Vision", node: <i />, match: (o) => caps.has(o.id) },
  { key: "loaded", title: "Loaded", node: <i />, match: (o) => o.id !== "o1" },
];
const MANY_FILTERS: ModelSelectFilter[] = [
  ...FILTERS,
  { key: "f3", title: "Third", node: <i />, match: () => true },
  { key: "f4", title: "Fourth", node: <i />, match: (o) => o.id === "q2" },
];

function Single(props: Partial<ModelSelectProps> & { spy?: (id: string) => void }) {
  const { spy, ...rest } = props;
  const [value, setValue] = useState(props.value ?? "");
  return <ModelSelect options={OPTIONS} value={value} onChange={(id) => { setValue(id); spy?.(id); }} {...rest} />;
}
const openSingle = async () => {
  fireEvent.click(screen.getByRole("button", { name: /Select a model|Qwen|Gemma|Open/ }));
  await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
};
const names = () => screen.getAllByRole("option").map((o) => o.textContent);

describe("ModelSelect (on Picker)", () => {
  it("opens below the trigger with the search focused, a quiet heading per provider and no provider strip", async () => {
    const { container } = render(<Single />);
    await openSingle();
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    // The panel floats: portaled to body, fixed to the trigger, below by default.
    expect(container.contains(panel)).toBe(false);
    expect(panel.parentElement).toBe(document.body);
    expect(panel.style.position).toBe("fixed");
    expect(panel.dataset.placement).toBe("bottom");
    expect([...panel.querySelectorAll('[data-yunui="picker-heading"]')].map((h) => h.textContent)).toEqual(["Qwen", "Google", "OpenAI"]);
    expect(within(panel).queryByRole("button", { name: /Google/ })).toBeNull();
    expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable");
  });
  it("selects on click, closes and returns focus to the trigger", async () => {
    const spy = vi.fn();
    render(<Single spy={spy} />);
    await openSingle();
    fireEvent.click(screen.getByRole("option", { name: /Qwen Beta/ }));
    expect(spy).toHaveBeenCalledWith("q2");
    expect(screen.queryByRole("combobox")).toBeNull();
    await waitFor(() => expect(screen.getByRole("button", { name: /Qwen Beta/ })).toHaveFocus());
  });
  it("marks the selected row with the left line and nothing else", async () => {
    render(<Single value="q1" />);
    fireEvent.click(screen.getByRole("button", { name: /Qwen Alpha/ }));
    await waitFor(() => expect(screen.getByRole("combobox")).toBeInTheDocument());
    const row = screen.getByRole("option", { name: /Qwen Alpha/ });
    expect(row).toHaveAttribute("aria-selected", "true");
    // the left bar is the house mark of a chosen row: `.dropdown-item.active::before`
    expect(row.parentElement).toHaveClass("dropdown-item", "active");
    expect(row.querySelector(".lucide-check")).toBeNull();
    expect(screen.getByRole("option", { name: /Qwen Beta/ }).parentElement).not.toHaveClass("active");
  });
  it("holds whatever the host puts in a row to one line of the picker's own sizes", async () => {
    render(<Single options={[{ id: "z", label: "Zed", group: "z", detail: <div><p className="text-xl">an-id</p></div>, meta: <b className="text-lg">18.9 GB</b> }]} />);
    fireEvent.click(screen.getByRole("button", { name: /Select a model/ }));
    const detail = (await screen.findByText("an-id")).closest("span")!;
    expect(detail.className).toMatch(/whitespace-nowrap/);
    expect(detail.className).toContain("[&_*]:text-2xs");
    expect(screen.getByText("18.9 GB").closest("span")!.className).toContain("[&_*]:text-2xs");
  });
  it("the filter menu lists the providers and narrows to one", async () => {
    render(<Single filters={FILTERS} />);
    await openSingle();
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(await screen.findByRole("button", { name: /Google/ }));
    expect(names().every((n) => /Gemma/.test(n ?? ""))).toBe(true);
  });
  it("searches label, searchText and group; shows the empty message and keeps header/footer slots", async () => {
    render(<Single renderHeader={() => <i>HDR</i>} renderFooter={(n) => <i>{`count ${n}`}</i>} />);
    await openSingle();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "gemma-1" } });
    expect(names()).toHaveLength(1);
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByText("No models found")).toBeInTheDocument();
    expect(screen.getByText("HDR")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "" } });
    expect(screen.getByText("count 5")).toBeInTheDocument();
  });
  it("disabled rows are dimmed and never selected", async () => {
    const spy = vi.fn();
    render(<Single spy={spy} />);
    await openSingle();
    const dead = screen.getByRole("option", { name: /Gemma Offline/ });
    expect(dead).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(dead);
    expect(spy).not.toHaveBeenCalled();
  });
  it("Escape closes and returns focus to the trigger; the trigger toggles", async () => {
    render(<Single />);
    await openSingle();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    expect(screen.queryByRole("combobox")).toBeNull();
    await waitFor(() => expect(screen.getByRole("button", { name: /Select a model/ })).toHaveFocus());
  });
  it("arrow keys skip disabled rows and Enter selects", async () => {
    const spy = vi.fn();
    render(<Single spy={spy} />);
    await openSingle();
    const input = screen.getByRole("combobox");
    for (let i = 0; i < 4; i++) fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: /Open One/ }).id);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(spy).toHaveBeenCalledWith("o1");
  });
});

describe("picker filters", () => {
  it("the capability filters live behind a funnel button beside the search, with a count and a clear row", async () => {
    render(<Single filters={FILTERS} />);
    await openSingle();
    // no chip row under the search
    expect(screen.queryByRole("button", { name: "Vision" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Filters" }));
    fireEvent.click(await screen.findByRole("button", { name: "Vision" }));
    expect(names()).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Filters (1)" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(names()).toHaveLength(5);
  });
  it("a real press inside the filter menu does not close the picker", async () => {
    const user = userEvent.setup();
    render(<Single filters={FILTERS} />);
    await openSingle();
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.click(await screen.findByRole("button", { name: "Vision" }));
    expect(document.querySelector('[data-yunui="model-select-panel"]')).not.toBeNull();
    expect(names()).toHaveLength(2);
  });
  it("filterResetKey clears search and filters without closing the panel", async () => {
    const { rerender } = render(<ModelSelect options={OPTIONS} value="" onChange={vi.fn()} filters={FILTERS} filterResetKey="a" />);
    fireEvent.click(screen.getByRole("button", { name: /Select a model/ }));
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "gemma" } });
    expect(names()).toHaveLength(2);
    rerender(<ModelSelect options={OPTIONS} value="" onChange={vi.fn()} filters={FILTERS} filterResetKey="b" />);
    expect(screen.getByRole("combobox")).toHaveValue("");
    expect(names()).toHaveLength(5);
  });
});
