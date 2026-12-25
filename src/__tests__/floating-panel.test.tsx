import { useRef, useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
    <div data-testid="clip" style={{ width: 300, overflowX: "hidden", overflowY: "auto" }}>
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

  it("measures the natural height without its own cap, so a capped panel keeps its cap instead of flickering", async () => {
    viewport(1000, 600, 384, 480);
    let reported = 480;
    // A capped flex column reports its capped height; only the uncapped read sees the natural one.
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (this: HTMLElement) {
      return this.style.maxHeight ? Math.min(reported, Number.parseFloat(this.style.maxHeight) || reported) : reported;
    });
    const { container } = render(<SidePanel />);
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => rect(300, 400, 256);
    fireEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) {
      fireEvent(window, new Event("resize"));
      seen.push(`${panel.dataset.placement}|${panel.style.maxHeight}`);
    }
    // Below there are 600 - 440 - 16 = 144 px, above 400 - 16 = 384: it flips and stays flipped, capped at 384.
    expect(new Set(seen).size).toBe(1);
    expect(panel.dataset.placement).toBe("top");
    expect(panel.style.maxHeight).toContain("384px");
  });

  it("hides the panel while its trigger is scrolled out of the box that shows it, and shows it again", async () => {
    viewport(1000, 800);
    render(<SidePanel />);
    const clip = screen.getByTestId("clip");
    clip.getBoundingClientRect = () => rect(0, 100, 300, 300);
    const root = clip.querySelector(".relative") as HTMLElement;
    root.getBoundingClientRect = () => rect(10, 150, 256);
    fireEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    fireEvent(window, new Event("resize"));
    expect(panel.style.visibility).toBe("");
    root.getBoundingClientRect = () => rect(10, 20, 256); // scrolled above the clip box
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.visibility).toBe("hidden"));
    root.getBoundingClientRect = () => rect(10, 150, 256);
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.visibility).toBe(""));
  });

  it("Tab and Shift+Tab leave the panel for the controls around the trigger, not the end of the document", async () => {
    viewport(1000, 800);
    // jsdom has no layout: say every element is rendered.
    vi.spyOn(HTMLElement.prototype, "offsetParent", "get").mockImplementation(function (this: HTMLElement) { return this.parentElement; });
    const user = userEvent.setup();
    const { container } = render(
      <div>
        <button>before</button>
        <CustomSelect options={[{ value: "x", label: "Xray" }, { value: "y", label: "Yankee" }]} value="x" onChange={() => {}} searchable />
        <button>after</button>
      </div>,
    );
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => rect(40, 100, 180);
    await user.click(screen.getByRole("button", { name: /Xray/ }));
    const search = screen.getByRole("combobox");
    await waitFor(() => expect(search).toHaveFocus());
    // The panel's last tabbable is the search box (options are not tab stops): Tab goes to the control after the trigger.
    await user.tab();
    expect(screen.getByRole("button", { name: "after" })).toHaveFocus();
    // and back: Shift+Tab on the panel's first control returns to the trigger.
    await user.click(screen.getByRole("button", { name: /Xray/ }));
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: /Xray/ })).toHaveFocus();
  });

  it("a focus sentinel at each end of the panel catches engines whose Tab order skips buttons", async () => {
    viewport(1000, 800);
    vi.spyOn(HTMLElement.prototype, "offsetParent", "get").mockImplementation(function (this: HTMLElement) { return this.parentElement; });
    const { container } = render(
      <div>
        <button>before</button>
        <ModelSelect options={OPTIONS} value="a" onChange={() => {}} />
        <button>after</button>
      </div>,
    );
    (container.querySelector(".relative") as HTMLElement).getBoundingClientRect = () => rect(40, 100, 256);
    fireEvent.click(screen.getByRole("button", { name: /Alpha/ }));
    const panel = document.querySelector('[data-yunui="model-select-panel"]') as HTMLElement;
    const sentinels = panel.querySelectorAll<HTMLElement>("[data-yunui-focus-sentinel]");
    expect(sentinels).toHaveLength(2);
    // Focusable content must not sit under aria-hidden (axe aria-hidden-focus).
    sentinels.forEach(sentinel => expect(sentinel).not.toHaveAttribute("aria-hidden"));
    act(() => sentinels[1].focus());
    expect(screen.getByRole("button", { name: "after" })).toHaveFocus();
    act(() => sentinels[0].focus());
    expect(screen.getByRole("button", { name: /Alpha/ })).toHaveFocus();
  });

  it("keeps a panel inside its boundary element sideways (a menu in a sheet inset from the screen edge)", async () => {
    viewport(390, 800, 256);
    function InSheet() {
      const anchor = useRef<HTMLDivElement>(null);
      const sheet = useRef<HTMLDivElement>(null);
      return (
        <div ref={sheet} data-testid="sheet">
          <div ref={anchor} data-testid="anchor" />
          <FloatingPanel anchorRef={anchor} boundaryRef={sheet} align="end" data-testid="panel">
            menu
          </FloatingPanel>
        </div>
      );
    }
    render(<InSheet />);
    // the sheet is inset 16 px; the anchor hugs its left side, so an end-aligned 256 px panel would start at 8
    screen.getByTestId("sheet").getBoundingClientRect = () => rect(16, 0, 358, 800);
    screen.getByTestId("anchor").getBoundingClientRect = () => rect(40, 600, 100);
    fireEvent(window, new Event("resize"));
    const panel = screen.getByTestId("panel");
    await waitFor(() => expect(panel.style.left).toBe("16px")); // lined up with the sheet's edge, not 8 px out of it
    expect(Number.parseFloat(panel.style.maxWidth)).toBe(358);
  });

  it("keeps a scrolled list where it was: scrolling it, or a measure, does not throw it back to the top", async () => {
    viewport(800, 400, 256, 900); // 900 px of options, so the panel is capped and scrolls
    function Menu() {
      const anchor = useRef<HTMLDivElement>(null);
      return (
        <div>
          <div ref={anchor} data-testid="anchor" />
          <FloatingPanel anchorRef={anchor} data-testid="panel" style={{ overflow: "auto" }}>
            options
          </FloatingPanel>
        </div>
      );
    }
    render(<Menu />);
    screen.getByTestId("anchor").getBoundingClientRect = () => rect(40, 20, 100);
    const panel = screen.getByTestId("panel");
    fireEvent(window, new Event("resize"));
    await waitFor(() => expect(panel.style.maxHeight).not.toBe(""));
    // a browser clamps the offset to 0 when it lays the panel out with nothing overflowing (the cap lifted for a
    // measure, which reads scrollHeight), and the offset stays 0 after the cap returns
    let offset = 0;
    Object.defineProperty(panel, "scrollTop", { configurable: true, get: () => offset, set: (v: number) => { offset = v; } });
    Object.defineProperty(panel, "scrollHeight", {
      configurable: true,
      get: () => {
        if (panel.style.maxHeight === "") offset = 0;
        return 900;
      },
    });
    panel.scrollTop = 300;
    fireEvent.scroll(panel);
    fireEvent(window, new Event("resize"));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(panel.scrollTop).toBe(300);
  });
});

describe("FloatingPanel scrolling (12-15: the console's model menu could not be scrolled)", () => {
  function Panel() {
    const anchor = useRef<HTMLButtonElement>(null);
    return (
      <>
        <button ref={anchor}>open</button>
        <FloatingPanel anchorRef={anchor} data-testid="panel">
          {Array.from({ length: 50 }, (_, i) => <div key={i}>row {i}</div>)}
        </FloatingPanel>
      </>
    );
  }

  it("does not re-measure on its own scroll, so a long list keeps the reader's position", () => {
    viewport(1000, 800, 256, 1700);
    render(<Panel />);
    const panel = screen.getByTestId("panel");
    const raf = vi.spyOn(window, "requestAnimationFrame");
    panel.scrollTop = 400;
    fireEvent.scroll(panel);
    expect(raf).not.toHaveBeenCalled();
    fireEvent.scroll(window);
    expect(raf).toHaveBeenCalled();
    expect(panel.scrollTop).toBe(400);
  });
});
