import { useRef, useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CustomSelect } from "../primitives/custom-select";
import { ModelSelect } from "../ai/model-select";
import { FloatingPanel } from "../lib/floating-panel";

const OPTIONS = [
  { id: "a", label: "Alpha", group: "g" },
  { id: "b", label: "Beta", group: "g" },
];

function rect(left: number, top: number, width: number, height = 40) {
  return { x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => ({}) };
}

function viewport(width: number, height: number, panelWidth = 384, panelHeight = 300) {
  vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(width);
  vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(height);
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(panelWidth);
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(panelHeight);
}

afterEach(() => vi.restoreAllMocks());

function SidePanel({ onChange = () => {} }: { onChange?: (id: string) => void }) {
  const [value, setValue] = useState("a");
  return (
    <div data-testid="clip" style={{ width: 300, overflow: "hidden auto" }}>
      <div data-testid="outside-click-target">outside</div>
      <ModelSelect align="end" options={OPTIONS} value={value} onChange={(id) => { setValue(id); onChange(id); }} />
    </div>
  );
}

describe("floating dropdown panels", () => {
  it("renders the panel outside a clipping ancestor, fixed to the trigger, fully inside the viewport near the right edge", async () => {
    viewport(1000, 800);
    const { container } = render(<SidePanel />);
    // The trigger sits at the right edge of a 300 px clipped side panel.
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => rect(700, 100, 256);
    fireEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    expect(container.querySelector('[data-testid="clip"]')!.contains(panel)).toBe(false);
    expect(panel.parentElement).toBe(document.body);
    expect(panel.style.position).toBe("fixed");
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.left).toBe(`${956 - 384}px`));
    const left = Number.parseFloat(panel.style.left);
    expect(left).toBeGreaterThanOrEqual(8);
    expect(left + 384).toBeLessThanOrEqual(1000 - 8);
    // The natural width is kept: the cap is the viewport, not the clipping box.
    expect(Number.parseFloat(panel.style.maxWidth)).toBe(1000 - 16);
  });

  it("shifts a panel that would run off the left edge back inside", async () => {
    viewport(1000, 800);
    const { container } = render(<SidePanel />);
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => rect(10, 100, 120);
    fireEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.left).toBe("8px"));
  });

  it("shrinks to the viewport on a narrow window", async () => {
    viewport(320, 800, 384);
    const { container } = render(<SidePanel />);
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => rect(20, 100, 256);
    fireEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.maxWidth).toBe("304px"));
    await waitFor(() => expect(panel.style.left).toBe("8px"));
  });

  it("flips above when there is less room below than above, and caps the height to that side", async () => {
    viewport(1000, 600, 384, 480);
    const { container } = render(<SidePanel />);
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => rect(300, 480, 256);
    fireEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.dataset.placement).toBe("top"));
    expect(panel.style.top).toBe("");
    expect(panel.style.bottom).toBe(`${600 - 480 + 8}px`);
    // 480 px above the trigger minus the gap and gutter.
    expect(panel.style.maxHeight).toContain(`${480 - 8 - 8}px`);
  });

  it("keeps working from the keyboard and closes on an outside press, but not on a press inside the panel", async () => {
    viewport(1000, 800);
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<SidePanel onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /Alpha/ }));
    const search = screen.getByRole("combobox");
    await waitFor(() => expect(search).toHaveFocus());
    expect(search).toHaveAttribute("aria-controls");
    expect(document.getElementById(search.getAttribute("aria-controls")!)).not.toBeNull();

    // A press inside the portaled panel is not an outside press.
    fireEvent.mouseDown(search);
    expect(screen.getByRole("combobox")).toBeInTheDocument();

    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("b");
    await waitFor(() => expect(document.querySelector('[data-yunui="model-select-panel"]')).toBeNull());

    await user.click(screen.getByRole("button", { name: /Beta/ }));
    expect(document.querySelector('[data-yunui="model-select-panel"]')).not.toBeNull();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(document.querySelector('[data-yunui="model-select-panel"]')).toBeNull());

    await user.click(screen.getByRole("button", { name: /Beta/ }));
    fireEvent.mouseDown(screen.getByTestId("outside-click-target"));
    await waitFor(() => expect(document.querySelector('[data-yunui="model-select-panel"]')).toBeNull());
  });

  it("CustomSelect follows its trigger width and floats", async () => {
    viewport(1000, 800, 200, 120);
    const { container } = render(
      <div style={{ overflow: "hidden", width: 200 }}>
        <CustomSelect options={[{ value: "x", label: "Xray" }, { value: "y", label: "Yankee" }]} value="x" onChange={() => {}} />
      </div>,
    );
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => rect(40, 100, 180);
    fireEvent.click(screen.getByRole("button", { name: /Xray/ }));
    const panel = screen.getByRole("listbox").closest("[data-placement]") as HTMLElement;
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.width).toBe("180px"));
    expect(panel.style.position).toBe("fixed");
    expect(panel.style.left).toBe("40px");
  });

  it("FloatingPanel unmounts cleanly and removes its listeners", () => {
    const remove = vi.spyOn(window, "removeEventListener");
    function Host() {
      const ref = useRef<HTMLDivElement>(null);
      const [open, setOpen] = useState(true);
      return (
        <div>
          <div ref={ref}>anchor</div>
          <button onClick={() => setOpen(false)}>close</button>
          {open && <FloatingPanel anchorRef={ref}>panel</FloatingPanel>}
        </div>
      );
    }
    render(<Host />);
    expect(screen.getByText("panel").style.position).toBe("fixed");
    fireEvent.click(screen.getByText("close"));
    expect(screen.queryByText("panel")).toBeNull();
    expect(remove.mock.calls.some(([type]) => type === "resize")).toBe(true);
  });
});
