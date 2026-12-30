import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { YunUIProvider } from "../adapters/context";
import { AgentTimeline } from "../ai/agent-timeline";
import { StableHeight } from "../live/stable-height";
import { CapabilityBadge } from "../patterns/badges";
import { ErrorBoundary } from "../patterns/error-boundary";
import { ConfirmModal } from "../primitives/modal/ConfirmModal";
import { Modal } from "../primitives/modal/Modal";
import { Sheet } from "../primitives/sheet";
import { MembershipCard } from "../patterns/membership-card";
import { StatusIsland } from "../patterns/status-island";
import { Checkbox } from "../primitives/checkbox";
import { HoldButton } from "../primitives/hold-button";
import { Picker } from "../primitives/picker";

const wrap = (ui: ReactNode) => render(<YunUIProvider>{ui}</YunUIProvider>);
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Picker", () => {
  it("shows the search row, and so the filter button, for a short list with filters", async () => {
    const user = userEvent.setup();
    wrap(<Picker aria-label="Model" options={[{ value: "a", label: "A" }]} value="" onChange={() => {}} filters={[{ key: "x", node: "X", match: () => true }]} />);
    await user.click(screen.getByRole("button", { name: /Model/ }));
    expect(screen.getByRole("button", { name: "Filters" })).toBeInTheDocument();
  });
});

describe("CapabilityBadge", () => {
  it.each([
    ["tts", "Text-to-Speech"], ["stt", "Speech-to-Text"], ["audio_translation", "Audio Translation"],
    ["video_generation", "Video Generation"], ["music_generation", "Music Generation"],
    ["threed_generation", "3D Generation"], ["realtime_voice", "Realtime Voice"],
  ])("draws %s with its English name", (capability, name) => {
    const { container } = wrap(<CapabilityBadge capability={capability} />);
    expect(container).toHaveTextContent(name);
    expect(container.querySelector("svg")).not.toBeNull();
  });
  it("draws nothing for an unknown capability, object keys included", () => {
    for (const capability of ["nope", "toString", "constructor"]) {
      const { container } = wrap(<CapabilityBadge capability={capability} />);
      expect(container.textContent).toBe("");
    }
  });
});

describe("AgentTimeline decisions", () => {
  const approval = (decision: "approved" | "rejected") => ({ kind: "approval" as const, id: decision, title: "Send the report", decision, allowLabel: "Send", denyLabel: "Keep" });
  it("says a word, not the raw value, and takes another through labels", () => {
    const { rerender } = wrap(<AgentTimeline blocks={[approval("approved"), approval("rejected")]} />);
    expect(screen.getByText("Approved")).toBeInTheDocument();
    expect(screen.getByText("Denied")).toBeInTheDocument();
    rerender(<YunUIProvider><AgentTimeline blocks={[approval("approved")]} labels={{ approved: "已核准" }} /></YunUIProvider>);
    expect(screen.getByText("已核准")).toBeInTheDocument();
  });
  it("lets an approval's title wrap", () => {
    wrap(<AgentTimeline blocks={[approval("approved")]} />);
    expect(screen.getByText("Send the report").closest(".whitespace-normal\\!")).not.toBeNull();
  });
});

describe("ErrorBoundary", () => {
  const Boom = (): never => {
    throw new Error("secret stack detail");
  };
  it("never shows the raw message; labels.message may read the error", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const plain = render(<ErrorBoundary><Boom /></ErrorBoundary>);
    expect(plain.container).toHaveTextContent("An unexpected error occurred.");
    expect(plain.container).not.toHaveTextContent("secret");
    plain.unmount();
    const own = render(<ErrorBoundary labels={{ message: (e) => `Code: ${e.message}` }}><Boom /></ErrorBoundary>);
    expect(own.container).toHaveTextContent("Code: secret stack detail");
  });
});

describe("StableHeight", () => {
  it("releases its held height when the document itself scrolls", () => {
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    let contentBottom = 900;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { top: 0, height: 500, bottom: contentBottom } as DOMRect;
    });
    vi.spyOn(document.documentElement, "clientHeight", "get").mockReturnValue(600);
    const ui = (tab: string) => <StableHeight watch={tab}><p>{tab}</p></StableHeight>;
    const { rerender, container } = render(ui("a"));
    rerender(ui("b"));
    const box = container.querySelector<HTMLElement>("[data-yunui=stable-height]")!;
    expect(box.style.minHeight).toBe("500px");
    contentBottom = 300; // the new panel does not reach the foot of the window: keep holding
    fireEvent.scroll(window);
    expect(box.style.minHeight).toBe("500px");
    contentBottom = 700;
    // Safari scrolls the page itself while the panels change: that is not the reader
    fireEvent.scroll(window);
    expect(box.style.minHeight).toBe("500px");
    fireEvent.wheel(window);
    fireEvent.scroll(window);
    expect(box.style.minHeight).toBe("");
  });
});

describe("HoldButton fill", () => {
  it("states its transition with priority, so a reduced-motion reset cannot fill it at once", () => {
    render(<HoldButton onHold={() => {}} duration={2000}>Hold</HoldButton>);
    const button = screen.getByRole("button", { name: "Hold" });
    const fill = button.querySelector<HTMLElement>("[aria-hidden]")!;
    fireEvent.pointerDown(button, { button: 0, pointerId: 1 });
    expect(fill.style.getPropertyValue("transition")).toContain("2000ms");
    expect(fill.style.getPropertyPriority("transition")).toBe("important");
    fireEvent.pointerUp(button, { pointerId: 1 });
  });
});

describe("StatusIsland exit", () => {
  function Host() {
    const [open, setOpen] = useState(true);
    const ref = useRef<HTMLButtonElement>(null);
    return (
      <>
        <button ref={ref} onClick={() => setOpen(false)}>close</button>
        <StatusIsland open={open} onClose={() => setOpen(false)} anchorRef={ref} label="Status">x</StatusIsland>
      </>
    );
  }
  it("stays mounted for as long as the card's transition lasts", () => {
    vi.useFakeTimers();
    render(<Host />);
    act(() => void vi.advanceTimersByTime(50));
    const card = screen.getByRole("dialog").firstElementChild as HTMLElement;
    card.style.transitionDuration = "0.2s, 0.2s";
    fireEvent.click(screen.getByText("close"));
    act(() => void vi.advanceTimersByTime(180));
    expect(screen.queryByRole("dialog")).not.toBeNull();
    act(() => void vi.advanceTimersByTime(30));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("MembershipCard", () => {
  it("draws its caption in sentence case, without tracking", () => {
    render(<MembershipCard label="Membership" />);
    expect(screen.getByText("Membership").className).not.toMatch(/uppercase|tracking-/);
  });
});

describe("Checkbox and labels", () => {
  it("is named and toggled by a wrapping label and by htmlFor", async () => {
    const user = userEvent.setup();
    const wrapped = vi.fn();
    const pointed = vi.fn();
    render(
      <>
        <label><Checkbox onCheckedChange={wrapped} />Wrapped words</label>
        <Checkbox id="c" onCheckedChange={pointed} />
        <label htmlFor="c">Pointed words</label>
      </>,
    );
    expect(screen.getByRole("checkbox", { name: "Wrapped words" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Pointed words" })).toBeInTheDocument();
    await user.click(screen.getByText("Wrapped words"));
    await user.click(screen.getByText("Pointed words"));
    expect(wrapped).toHaveBeenCalledWith(true);
    expect(pointed).toHaveBeenCalledWith(true);
  });
});

describe("ConfirmModal first focus", () => {
  it.each([["danger", "Cancel"], ["warning", "Cancel"], ["info", "Confirm"], ["success", "Confirm"]] as const)("%s opens on %s", (variant, name) => {
    wrap(<ConfirmModal isOpen variant={variant} title="T" message="M" onClose={() => {}} onConfirm={() => {}} />);
    expect(document.activeElement).toHaveTextContent(name);
  });
});

describe("window body under a description", () => {
  const body = () => screen.getByText("Body").closest(".px-5")!;
  it("Modal and Sheet add the space only when the head has a description", () => {
    const modal = wrap(<Modal isOpen onClose={() => {}} title="T" subtitle="D">Body</Modal>);
    expect(body().classList).toContain("pt-2");
    modal.unmount();
    const bare = wrap(<Modal isOpen onClose={() => {}} title="T">Body</Modal>);
    expect(body().classList).toContain("pt-1");
    bare.unmount();
    wrap(<Sheet open onClose={() => {}} title="T" description="D">Body</Sheet>);
    expect(body().classList).toContain("pt-2");
  });
});

describe("Picker list, chips and foot", () => {
  const options = ["Alpha", "Bravo", "Charlie", "Delta"].map((label) => ({ value: label, label }));

  it("opens at the top when rows are pinned, and the Pinned heading does not stick", async () => {
    const user = userEvent.setup();
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    wrap(<Picker aria-label="Model" options={options} value="Delta" onChange={() => {}} pinned={["Bravo"]} onTogglePin={() => {}} />);
    await user.click(screen.getByRole("button", { name: /Model/ }));
    await act(() => new Promise((r) => setTimeout(r, 20)));
    expect(scroll).not.toHaveBeenCalled();
    expect(screen.getByText("Pinned", { selector: "[data-yunui=picker-heading] > *" }).parentElement!.classList).not.toContain("sticky");
    await user.keyboard("{ArrowUp}");
    expect(scroll).toHaveBeenCalled();
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  });

  it("folds chips into +N by the field's measured width", () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(150);
    const { container } = wrap(<Picker multiple aria-label="Model" options={options} value={["Alpha", "Bravo", "Charlie"]} onChange={() => {}} />);
    expect(container.querySelectorAll("[data-yunui=picker-chip]")).toHaveLength(1);
    expect(container).toHaveTextContent("+2");
  });

  it("hides the field's clear button while the panel is open, and aligns the foot with the rows", async () => {
    const user = userEvent.setup();
    const { container } = wrap(<Picker multiple clearable aria-label="Model" options={options} value={["Alpha"]} onChange={() => {}} />);
    const clear = container.querySelector<HTMLElement>("[data-yunui=picker-field] [aria-label='Clear all']")!;
    expect(clear.classList).not.toContain("invisible");
    await user.click(screen.getByRole("button", { name: /Model \(/ }));
    expect(clear.classList).toContain("invisible");
    expect(document.querySelector("[data-yunui=picker-footer]")!.classList).toContain("px-[calc(var(--row-x)+0.25rem)]");
  });
});
