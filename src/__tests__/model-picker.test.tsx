import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ModelSelect, type ModelSelectFilter, type ModelSelectOption, type ModelSelectProps } from "../ai/model-select";
import { ModelMultiSelect } from "../ai/model-multi-select";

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
  const [value, setValue] = useState("");
  return <ModelSelect options={OPTIONS} value={value} onChange={(id) => { setValue(id); spy?.(id); }} {...rest} />;
}
const openSingle = async () => {
  fireEvent.click(screen.getByRole("button", { name: /Select a model|Qwen|Gemma|Open/ }));
  await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
};
const names = () => screen.getAllByRole("option").map((o) => o.textContent);

describe("picker panel (single)", () => {
  it("opens through a portal with the search focused, and a flat list under group headers with counts", async () => {
    const { container } = render(<Single />);
    await openSingle();
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    expect(container.contains(panel)).toBe(false);
    expect(within(panel).getByText("Qwen")).toBeInTheDocument();
    expect(within(panel).getByText("Google")).toBeInTheDocument();
    // header count sits next to the label
    expect(within(panel).getByText("Qwen").nextElementSibling).toHaveTextContent("2");
    // no provider tab strip, no horizontal scroll container
    expect(within(panel).queryByRole("button", { name: /^All/ })).toBeNull();
    expect(panel.querySelector(".overflow-x-auto")).toBeNull();
    expect(screen.getByRole("listbox")).not.toHaveAttribute("aria-multiselectable");
  });
  it("selects on click, closes, and returns focus to the trigger", async () => {
    const spy = vi.fn();
    render(<Single spy={spy} />);
    await openSingle();
    fireEvent.click(screen.getByRole("option", { name: /Gemma One/ }));
    expect(spy).toHaveBeenCalledWith("g1");
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
    await waitFor(() => expect(screen.getByRole("button", { name: /Gemma One/ })).toHaveFocus());
  });
  it("trigger shows icon, name and the muted id, and marks the selected row with aria-selected", async () => {
    render(<ModelSelect options={OPTIONS} value="q1" onChange={vi.fn()} />);
    const trigger = screen.getByRole("button", { name: /Qwen Alpha/ });
    expect(within(trigger).getByTestId("ic-q1")).toBeInTheDocument();
    fireEvent.click(trigger);
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    expect(screen.getByRole("option", { name: /Qwen Alpha/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: /Qwen Beta/ })).toHaveAttribute("aria-selected", "false");
  });
  it("searches label, searchText and group; shows the empty message and keeps header/footer slots", async () => {
    render(<Single labels={{ noResults: "Nothing here" }} renderHeader={() => <span>HEAD</span>} renderFooter={(n) => <span>{n} models</span>} />);
    await openSingle();
    const input = screen.getByRole("combobox");
    expect(screen.getByText("5 models")).toBeInTheDocument();
    fireEvent.change(input, { target: { value: "gemma-1" } });
    expect(names()).toHaveLength(1);
    fireEvent.change(input, { target: { value: "openai" } });
    expect(names()).toHaveLength(1);
    fireEvent.change(input, { target: { value: "zzz" } });
    expect(screen.getByRole("option", { name: "Nothing here" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("HEAD")).toBeInTheDocument();
    expect(screen.queryByText(/models$/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(names()).toHaveLength(5);
  });
  it("renders detail on the right when wide and under the name when the panel is narrow", async () => {
    const original = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function () {
      return { width: this instanceof HTMLElement && this.dataset.yunui === "model-select-body" ? 300 : 500, height: 0, top: 0, left: 0, right: 0, bottom: 0, x: 0, y: 0, toJSON() {} } as DOMRect;
    };
    try {
      render(<Single />);
      await openSingle();
      const detail = screen.getByText("qwen-alpha-27b");
      expect(detail.className).not.toContain("ml-auto");
      expect(detail.className).toContain("w-full");
    } finally {
      Element.prototype.getBoundingClientRect = original;
    }
  });
  it("renders detail inline (ml-auto) on a wide panel", async () => {
    render(<Single />);
    await openSingle();
    expect(screen.getByText("qwen-alpha-27b").className).toContain("ml-auto");
  });
  it("pinned section comes first and its rows leave their group", async () => {
    render(<Single pinned={["o1"]} onTogglePin={vi.fn()} />);
    await openSingle();
    expect(names()[0]).toContain("Open One");
    expect(screen.getByText("Pinned")).toBeInTheDocument();
    expect(screen.queryByText("OpenAI")).toBeNull();
  });
  it("disabled rows are dimmed and never selected", async () => {
    const spy = vi.fn();
    render(<Single spy={spy} />);
    await openSingle();
    const dead = screen.getByRole("option", { name: /Gemma Offline/ });
    expect(dead).toHaveAttribute("aria-disabled", "true");
    expect(dead).toHaveTextContent("not downloaded");
    expect(dead.parentElement?.className).toContain("opacity-50");
    fireEvent.click(dead);
    expect(spy).not.toHaveBeenCalled();
  });
  it("exposes combobox, listbox and option roles and a live result count", async () => {
    render(<Single labels={{ resultCount: (n) => `${n} found` }} />);
    await openSingle();
    expect(screen.getByRole("combobox")).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    expect(screen.getAllByRole("option")).toHaveLength(5);
    expect(screen.getByRole("status")).toHaveTextContent("5 found");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "qwen" } });
    expect(screen.getByRole("status")).toHaveTextContent("2 found");
  });
});

describe("picker keyboard", () => {
  it("ArrowUp/Down skip disabled rows, Home/End jump, Enter selects", async () => {
    const spy = vi.fn();
    render(<Single spy={spy} />);
    await openSingle();
    const input = screen.getByRole("combobox");
    const active = () => document.getElementById(input.getAttribute("aria-activedescendant")!)?.textContent;
    fireEvent.keyDown(input, { key: "End" });
    expect(active()).toContain("Open One");
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(active()).toContain("Gemma One");
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(active()).toContain("Qwen Beta");
    fireEvent.keyDown(input, { key: "Home" });
    expect(active()).toContain("Qwen Alpha");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(active()).toContain("Gemma One");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(active()).toContain("Open One");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(spy).toHaveBeenCalledWith("o1");
  });
  it("Home/End stay caret keys while the search has text; Enter picks the top result", async () => {
    const spy = vi.fn();
    render(<Single spy={spy} />);
    await openSingle();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "qwen" } });
    expect(fireEvent.keyDown(input, { key: "End" })).toBe(true);
    expect(input.getAttribute("aria-activedescendant")).toBeNull();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(spy).toHaveBeenCalledWith("q1");
  });
  it("Escape closes and returns focus to the trigger", async () => {
    render(<Single />);
    await openSingle();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
    await waitFor(() => expect(screen.getByRole("button", { name: "Select a model" })).toHaveFocus());
  });
  it("closes when focus leaves the panel (Tab out)", async () => {
    render(<><Single /><button>after</button></>);
    await openSingle();
    screen.getByRole("button", { name: "after" }).focus();
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
  });
  it("clicking the trigger again closes the panel", async () => {
    render(<Single />);
    await openSingle();
    fireEvent.click(screen.getByRole("button", { name: "Select a model" }));
    await waitFor(() => expect(screen.queryByRole("combobox")).toBeNull());
  });
});

describe("picker filters", () => {
  it("up to three filters render as a compact chip row; chips toggle and a clear affordance appears", async () => {
    render(<Single filters={FILTERS} />);
    await openSingle();
    const vision = screen.getByRole("button", { name: "Vision" });
    expect(vision).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
    fireEvent.click(vision);
    expect(vision).toHaveAttribute("aria-pressed", "true");
    expect(names()).toHaveLength(2);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "qwen" } });
    expect(names()).toHaveLength(1);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Loaded" }));
    expect(names()).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(names()).toHaveLength(5);
    expect(screen.getByRole("button", { name: "Vision" })).toHaveAttribute("aria-pressed", "false");
  });
  it("more than three filters collapse into a funnel menu with an active-count badge", async () => {
    render(<Single filters={MANY_FILTERS} labels={{ filters: "Filter", clearFilters: "Reset" }} />);
    await openSingle();
    expect(screen.queryByRole("button", { name: "Vision" })).toBeNull();
    const funnel = screen.getByRole("button", { name: "Filter" });
    fireEvent.click(funnel);
    const menuItem = await screen.findByRole("button", { name: /Fourth/ });
    fireEvent.click(menuItem);
    expect(names()).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Filter (1)" })).toHaveTextContent("1");
    // the active filter is also shown as a chip with a reset
    fireEvent.click(screen.getAllByRole("button", { name: "Reset" })[0]);
    expect(names()).toHaveLength(5);
  });
  it("filterResetKey clears search and filters without closing the panel", async () => {
    function Host() {
      const [key, setKey] = useState(0);
      return <><button onClick={() => setKey((k) => k + 1)}>reset</button><Single filters={FILTERS} filterResetKey={key} /></>;
    }
    render(<Host />);
    await openSingle();
    fireEvent.click(screen.getByRole("button", { name: "Vision" }));
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "qwen" } });
    fireEvent.click(screen.getByRole("button", { name: "reset" }));
    await waitFor(() => expect(names()).toHaveLength(5));
    expect(screen.getByRole("combobox")).toHaveValue("");
  });
});

describe("picker (multi)", () => {
  function Multi(props: { initial?: string[]; max?: number; spy?: (ids: string[]) => void }) {
    const [value, setValue] = useState<string[]>(props.initial ?? []);
    return <ModelMultiSelect options={OPTIONS} value={value} max={props.max} onChange={(ids) => { setValue(ids); props.spy?.(ids); }} />;
  }
  const open = async () => {
    fireEvent.click(screen.getAllByRole("button", { expanded: false })[0]);
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
  };
  it("rows carry a checkbox, the listbox is multiselectable, and the footer shows count + clear", async () => {
    const spy = vi.fn();
    render(<Multi initial={["q1"]} spy={spy} />);
    await open();
    expect(screen.getByRole("listbox")).toHaveAttribute("aria-multiselectable", "true");
    expect(screen.getByRole("status")).toHaveTextContent("1 selected");
    const footer = document.querySelector('[data-yunui="model-multi-select-footer"]') as HTMLElement;
    fireEvent.click(within(footer).getByRole("button", { name: "Clear" }));
    expect(spy).toHaveBeenLastCalledWith([]);
  });
  it("Space toggles only while the search is empty; Home/End navigate", async () => {
    const spy = vi.fn();
    render(<Multi spy={spy} />);
    await open();
    const input = screen.getByRole("combobox");
    fireEvent.keyDown(input, { key: "End" });
    fireEvent.keyDown(input, { key: " " });
    expect(spy).toHaveBeenLastCalledWith(["o1"]);
    fireEvent.keyDown(input, { key: "Home" });
    fireEvent.keyDown(input, { key: " " });
    expect(spy).toHaveBeenLastCalledWith(["o1", "q1"]);
    fireEvent.change(input, { target: { value: "q" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(fireEvent.keyDown(input, { key: " " })).toBe(true);
  });
  it("max shows the note, blocks further rows and skips them with the keyboard", async () => {
    render(<Multi max={1} initial={["q1"]} />);
    await open();
    expect(screen.getByRole("option", { name: /Qwen Beta/ })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByText("Maximum reached")).toBeInTheDocument();
    const input = screen.getByRole("combobox");
    fireEvent.keyDown(input, { key: "End" });
    expect(document.getElementById(input.getAttribute("aria-activedescendant")!)).toHaveTextContent("Qwen Alpha");
  });
  it("the trigger has a clear-all button and removable chips", () => {
    const spy = vi.fn();
    render(<Multi initial={["q1", "g1"]} spy={spy} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(spy).toHaveBeenLastCalledWith([]);
    expect(screen.queryByRole("button", { name: "Clear all" })).toBeNull();
  });
  it("typing goes to the search and Backspace on empty removes the last chip", async () => {
    const spy = vi.fn();
    render(<Multi initial={["q1", "g1"]} spy={spy} />);
    await open();
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Backspace" });
    expect(spy).toHaveBeenLastCalledWith(["q1"]);
  });
});
