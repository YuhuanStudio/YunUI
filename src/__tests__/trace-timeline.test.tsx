import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TraceTimeline, type TraceSpan } from "../patterns";
import { MetricHero } from "../index";

const tracks = [
  { id: "q", label: "Queue" },
  { id: "gpu", label: "GPU" },
];
const spans: TraceSpan[] = [
  { id: "queue", track: "q", start: 0, end: 20, label: "queue", tone: "neutral" },
  { id: "prefill", track: "gpu", start: 20, end: 120, label: "prefill", detail: <p>4096 tokens</p> },
  { id: "decode", track: "gpu", start: 120, end: 400, label: "decode", tone: "success" },
  { id: "verify", track: "gpu", start: 400, label: "verify" },
];

const get = (c: HTMLElement, id: string) => c.querySelector<HTMLElement>(`[data-trace-span="${id}"]`)!;

describe("TraceTimeline", () => {
  it("positions spans in proportion to time on a shared axis", () => {
    const { container } = render(<TraceTimeline label="t" tracks={tracks} spans={spans} duration={500} />);
    const prefill = get(container, "prefill");
    expect(prefill.style.left).toBe("4%");
    expect(prefill.style.width).toBe("20%");
    // open-ended span runs to the axis end
    const verify = get(container, "verify");
    expect(verify.style.left).toBe("80%");
    expect(verify.style.width).toBe("20%");
    expect(verify).toHaveAttribute("data-open-ended");
  });

  it("derives the axis from the data when duration is omitted", () => {
    const { container } = render(<TraceTimeline label="t" tracks={tracks} spans={spans.slice(0, 3)} />);
    expect(get(container, "decode").style.left).toBe("30%");
  });

  it("names spans with their time range", () => {
    render(<TraceTimeline label="t" tracks={tracks} spans={spans} formatTime={(t) => `${t}ms`} />);
    expect(screen.getByRole("button", { name: "prefill, 20ms – 120ms (100ms)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^verify, 400ms – running/ })).toBeInTheDocument();
  });

  it("expands spans with detail via Enter/click and reports it", () => {
    const onChange = vi.fn();
    const { container } = render(
      <TraceTimeline label="t" tracks={tracks} spans={spans} onExpandedChange={onChange} />,
    );
    const prefill = get(container, "prefill");
    expect(prefill).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(prefill);
    expect(prefill).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("4096 tokens")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(["prefill"]);
    fireEvent.click(prefill);
    expect(screen.queryByText("4096 tokens")).toBeNull();
    // no detail → not expandable
    expect(get(container, "decode")).not.toHaveAttribute("aria-expanded");
  });

  it("is controllable", () => {
    render(<TraceTimeline label="t" tracks={tracks} spans={spans} expanded={["prefill"]} />);
    expect(screen.getByText("4096 tokens")).toBeInTheDocument();
  });

  it("uses a roving tabindex with arrow / Home / End navigation", () => {
    const { container } = render(<TraceTimeline label="t" tracks={tracks} spans={spans} />);
    expect(get(container, "queue")).toHaveAttribute("tabindex", "0");
    expect(get(container, "prefill")).toHaveAttribute("tabindex", "-1");

    get(container, "queue").focus();
    fireEvent.keyDown(get(container, "queue"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(get(container, "prefill"));
    expect(get(container, "prefill")).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(get(container, "prefill"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(get(container, "decode"));
    fireEvent.keyDown(get(container, "decode"), { key: "End" });
    expect(document.activeElement).toBe(get(container, "verify"));
    fireEvent.keyDown(get(container, "verify"), { key: "Home" });
    expect(document.activeElement).toBe(get(container, "prefill"));
    fireEvent.keyDown(get(container, "prefill"), { key: "ArrowLeft" });
    expect(document.activeElement).toBe(get(container, "prefill"));
    fireEvent.keyDown(get(container, "prefill"), { key: "ArrowUp" });
    expect(document.activeElement).toBe(get(container, "queue"));
  });

  it("renders markers on the axis and in the legend", () => {
    const { container } = render(
      <TraceTimeline
        label="t"
        tracks={tracks}
        spans={spans}
        duration={500}
        markers={[{ id: "ttft", at: 125, label: "First token", tone: "info" }]}
      />,
    );
    const marks = container.querySelectorAll<HTMLElement>('[data-trace-marker="ttft"]');
    expect(marks.length).toBe(2); // full-height: drawn on each track
    expect(marks[0].style.left).toBe("25%");
    expect(screen.getByText("First token")).toBeInTheDocument();
  });

  it("offers a semantic table fallback with the same data", () => {
    render(
      <TraceTimeline
        label="t"
        tracks={tracks}
        spans={spans}
        markers={[{ id: "m", at: 50, label: "Cache hit" }]}
        formatTime={(t) => `${t}ms`}
        labels={{ table: "表格" }}
      />,
    );
    fireEvent.mouseDown(screen.getByRole("tab", { name: "表格" }));
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Track", "Span", "Start", "End", "Duration",
    ]);
    // 4 spans + 1 marker + header
    expect(screen.getAllByRole("row")).toHaveLength(6);
    expect(screen.getByText("running")).toBeInTheDocument();
    expect(screen.getByText("Marker: Cache hit")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /prefill/ })).toBeNull();
  });

  it("starts in table view when asked and ignores invalid spans", () => {
    render(
      <TraceTimeline
        label="t"
        tracks={tracks}
        defaultView="table"
        spans={[...spans, { id: "bad", track: "gpu", start: NaN, end: 1, label: "bad" }]}
      />,
    );
    expect(screen.queryByText("bad")).toBeNull();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
});

describe("TraceTimeline surface", () => {
  it("draws a box only when asked", () => {
    const { rerender } = render(<TraceTimeline label="t" tracks={tracks} spans={spans} />);
    expect(screen.getByRole("group", { name: "t" }).className).not.toContain("border");
    rerender(<TraceTimeline label="t" tracks={tracks} spans={spans} surface="card" />);
    expect(screen.getByRole("group", { name: "t" }).className).toContain("border-border");
  });
});

describe("MetricHero", () => {
  it("shows value, unit and a single spoken summary", () => {
    render(<MetricHero label="Decode speed" value={80.04} decimals={1} unit="tok/s" state="live" />);
    const group = screen.getByRole("group", { name: "Decode speed" });
    expect(group).toHaveAttribute("data-state", "live");
    expect(group.textContent).toContain("80");
    expect(screen.getByText(/Decode speed: 80 tok\/s, Live/)).toBeInTheDocument();
    expect(screen.getByText("Live")).toBeInTheDocument();
  });

  it("renders held state and labels, and an em dash without a value", () => {
    const { rerender } = render(<MetricHero label="x" value={null} state="held" labels={{ held: "已保留" }} />);
    expect(screen.getByText("已保留")).toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
    rerender(<MetricHero label="x" value={12} />);
    expect(screen.queryByText("Live")).toBeNull();
    expect(screen.queryByText("Held")).toBeNull();
  });

  it("draws a sparkline only with 2+ points", () => {
    const { container, rerender } = render(<MetricHero label="x" value={1} history={[1]} />);
    expect(container.querySelector("svg")).toBeNull();
    rerender(<MetricHero label="x" value={1} history={[1, 2, 3]} />);
    expect(container.querySelector("svg path")).not.toBeNull();
  });
});
