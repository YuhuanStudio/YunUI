import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Alert, EmptyState } from "../primitives";
import { StateMessage } from "../primitives/state-message";
import { Banner, FigureGrid, Figure, GenerationWorkspace, MediaGallery, PageErrorState, PageTurn, ResultStage } from "../patterns";

describe("details of an error", () => {
  it.each([
    ["Alert", <Alert key="a" variant="error" details="E: 42">It failed.</Alert>],
    ["StateMessage", <StateMessage key="s" status="error" title="It failed." details="E: 42" />],
    ["EmptyState", <EmptyState key="e" title="It failed." details="E: 42" />],
    ["PageErrorState", <PageErrorState key="p" message="It failed." details="E: 42" />],
    ["Banner", <Banner key="b" title="It failed." details="E: 42" />],
  ])("%s keeps them shut under the sentence, with copy", async (_, node) => {
    const { container } = render(node);
    const details = container.querySelector("details")!;
    expect(details.open).toBe(false);
    fireEvent.click(screen.getByText("Details"));
    expect(details.open).toBe(true);
    // the body is fetched when first opened
    expect((await screen.findByText("E: 42")).tagName).toBe("PRE");
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("takes the host's words, offers no copy for a node and draws nothing without details", async () => {
    const { container, rerender } = render(<Alert details={<b>trace</b>} detailsLabels={{ details: "More" }}>No.</Alert>);
    fireEvent.click(screen.getByText("More"));
    expect(await screen.findByText("trace")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<Alert>No.</Alert>);
    expect(container.querySelector("details")).toBeNull();
  });
});

describe("ResultStage", () => {
  it("says the state once, in one live region, and shows the result only when done", () => {
    const { rerender } = render(<ResultStage state="empty">the result</ResultStage>);
    expect(screen.getByRole("status")).toHaveTextContent("");
    expect(screen.queryByText("the result")).toBeNull();
    rerender(<ResultStage state="running" preview="half" progress={{ step: 3, steps: 20 }}>the result</ResultStage>);
    expect(screen.getAllByRole("status")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("Working…");
    expect(screen.getByRole("progressbar", { name: "Progress" })).toHaveAttribute("aria-valuenow", "15");
    expect(screen.getByText("Step 3 of 20")).toBeInTheDocument();
    expect(screen.getByText("half")).toBeInTheDocument();
    rerender(<ResultStage state="done" actions={<button>Save</button>}>the result</ResultStage>);
    expect(screen.getByRole("status")).toHaveTextContent("Done");
    expect(screen.getByText("the result")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("has no amount when it is not known, and no line while waiting", () => {
    const { rerender } = render(<ResultStage state="running" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    rerender(<ResultStage state="waiting" />);
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Waiting");
  });

  it("cancels, retries and explains a failure without a second announcement", async () => {
    const cancel = vi.fn();
    const retry = vi.fn();
    const { rerender } = render(<ResultStage state="running" onCancel={cancel} onRetry={retry} labels={{ cancel: "Stop" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(cancel).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
    rerender(<ResultStage state="failed" error="The model ran out of memory." details="OOM at 0x0" onRetry={retry} labels={{ failed: { title: "No picture" } }} />);
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("No picture. The model ran out of memory.");
    fireEvent.click(screen.getByText("Details"));
    expect(await screen.findByText("OOM at 0x0")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(retry).toHaveBeenCalledOnce();
    rerender(<ResultStage state="cancelled" onRetry={retry} />);
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("keeps its room from a ratio or a least height", () => {
    const { container, rerender } = render(<ResultStage state="empty" />);
    const stage = () => container.firstElementChild as HTMLElement;
    expect(stage().style.minHeight).toBe("16rem");
    rerender(<ResultStage state="empty" ratio="16 / 9" />);
    expect(stage().style.aspectRatio).toBe("16 / 9");
    expect(stage().style.minHeight).toBe("");
  });
});

describe("GenerationWorkspace", () => {
  it("folds the controls without losing what is in them", () => {
    const change = vi.fn();
    render(<GenerationWorkspace controls={<input aria-label="Prompt" />} stage="stage" primaryAction={<button>Run</button>} onControlsOpenChange={change} />);
    const field = screen.getByLabelText("Prompt");
    fireEvent.change(field, { target: { value: "a harbour" } });
    const fold = screen.getByRole("button", { name: "Settings" });
    fireEvent.click(fold);
    expect(change).toHaveBeenCalledWith(false);
    expect(fold).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByLabelText("Prompt")).toBe(field);
    expect(field).toHaveValue("a harbour");
    expect(screen.getByRole("button", { name: "Run" })).toBeInTheDocument();
  });

  it("has a handle only when asked, and tells the host the width", () => {
    const width = vi.fn();
    const { rerender } = render(<GenerationWorkspace controls="c" stage="s" />);
    expect(screen.queryByRole("separator")).toBeNull();
    rerender(<GenerationWorkspace controls="c" stage="s" resizable onControlsWidthChange={width} />);
    fireEvent.keyDown(screen.getByRole("separator", { name: "Resize settings" }), { key: "ArrowRight" });
    expect(width).toHaveBeenCalledWith(336);
  });
});

describe("text results in MediaGallery", () => {
  const item = { id: "t", url: "", kind: "text" as const, prompt: "Meeting", text: "First line\nSecond line", model: "org/asr" };

  it("shows title, first lines and copy, and reopens with onPreview", () => {
    const open = vi.fn();
    const remove = vi.fn();
    render(<MediaGallery items={[item]} activeId="t" onPreview={open} onDelete={remove} />);
    expect(screen.getByText(/First line/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    const press = screen.getByRole("button", { name: /Meeting/ });
    expect(press).toHaveAttribute("aria-current", "true");
    fireEvent.click(press);
    expect(open).toHaveBeenCalledWith(item);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(remove).toHaveBeenCalledWith(item);
  });

  it("is not a button without onPreview, and asks loadSrc for nothing", () => {
    const load = vi.fn(() => "x");
    render(<MediaGallery items={[item]} loadSrc={load} />);
    expect(screen.queryByRole("button", { name: /Meeting/ })).toBeNull();
    expect(load).not.toHaveBeenCalled();
  });
});

describe("PageTurn", () => {
  it("links both ways in reading order and draws one or none", () => {
    const { container, rerender } = render(<PageTurn previous={{ href: "/a", title: "Install" }} next={{ href: "/b", title: "Theming" }} />);
    const [first, second] = screen.getAllByRole("link");
    expect(first).toHaveAttribute("href", "/a");
    expect(first).toHaveAttribute("rel", "prev");
    expect(first).toHaveTextContent("PreviousInstall");
    expect(second).toHaveAttribute("rel", "next");
    expect(screen.getByRole("navigation", { name: "Previous and next page" })).toBeInTheDocument();
    rerender(<PageTurn next={{ href: "/b", title: "Theming" }} labels={{ next: "Onwards" }} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link")).toHaveTextContent("Onwards");
    rerender(<PageTurn />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("FigureGrid", () => {
  it("keeps the figures and takes the host's attributes", () => {
    render(<FigureGrid aria-label="Totals" role="group"><Figure label="Requests" value="12" /><Figure label="Errors" value="0" hint="today" /></FigureGrid>);
    expect(screen.getByRole("group", { name: "Totals" })).toHaveTextContent("Requests12Errors0today");
  });
});
