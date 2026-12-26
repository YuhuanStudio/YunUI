import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Heatmap } from "../primitives/distribution-charts";
import { TraceTimeline } from "../patterns/trace-timeline";
import { TimeSeriesChart } from "../primitives/time-series-chart";
import { MetricChart } from "../primitives/metric-chart";
import { Sparkline } from "../primitives/sparkline";
import { ColumnChart } from "../primitives/column-chart";

describe("what redraws", () => {
  it("hovering a heatmap cell draws the readout and no cell", () => {
    const format = vi.fn((v: number) => `v${v}`);
    render(<Heatmap ariaLabel="h" rows={["a", "b"]} columns={["c", "d"]} data={[[1, 2], [3, 4]]} formatValue={format} />);
    format.mockClear();
    fireEvent.mouseEnter(screen.getByRole("gridcell", { name: "b, d: v4" }));
    expect(screen.getByText("b · d: v4")).toBeInTheDocument();
    expect(format).toHaveBeenCalledTimes(1);
  });

  it("moving between spans of one lane leaves the other lanes alone", () => {
    const format = vi.fn((t: number) => `${t}ms`);
    const tracks = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
    const spans = [
      { id: "1", track: "a", start: 0, end: 10, label: "one" },
      { id: "2", track: "a", start: 20, end: 30, label: "two" },
      { id: "3", track: "b", start: 3, end: 97, label: "three" },
    ];
    render(<TraceTimeline label="t" tracks={tracks} spans={spans} formatTime={format} />);
    const one = screen.getByRole("button", { name: /^one/ });
    act(() => one.focus());
    format.mockClear();
    fireEvent.keyDown(one, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /^two/ }));
    // the axis labels and the legend may be written again, the untouched lane's span may not
    expect(format.mock.calls.flat()).not.toContain(97);
  });
});

describe("charts with everything written inline", () => {
  const data = Array.from({ length: 500 }, (_, i) => ({ x: i, values: { a: i % 7 } }));

  it("spaces its time labels from a few of them, not from every sample", () => {
    const format = vi.fn((x: number) => `t${x}`);
    render(<TimeSeriesChart ariaLabel="s" data={data} series={[{ key: "a", label: "A" }]} formatX={format} />);
    expect(format.mock.calls.length).toBeLessThan(100);
  });

  it("still shows a changed series", () => {
    const view = (label: string, color?: string) => <MetricChart ariaLabel="m" data={data} series={[{ key: "a", label, color }, { key: "b", label: "B" }]} />;
    const { rerender, container } = render(view("Old", "#111111"));
    rerender(view("New", "#222222"));
    expect(screen.getByRole("button", { name: /New/ })).toBeInTheDocument();
    expect(container.querySelector('path[stroke="#222222"]')).not.toBeNull();
    expect(container.querySelector('path[stroke="#111111"]')).toBeNull();
  });

  it("dims the columns as one, so a hover restyles none of them", () => {
    const columns = Array.from({ length: 300 }, (_, i) => ({ id: `c${i}`, label: `${i}`, value: i + 1 }));
    const { container, getByTestId } = render(<ColumnChart ariaLabel="c" data={columns} />);
    const bars = () => [...container.querySelectorAll(".yunui-column-bar > g")];
    const before = bars().map((bar) => bar.outerHTML);
    fireEvent.pointerMove(getByTestId("column-overlay"), { clientX: 30 });
    expect(container.querySelector('[data-yunui="column-tooltip"]')).not.toBeNull();
    expect(container.querySelector(".yunui-column-bar")!.getAttribute("opacity")).toBe("0.55");
    expect(bars().map((bar) => bar.outerHTML)).toEqual(before);
  });

  it("draws no line denser than the chart is wide", () => {
    const many = Array.from({ length: 20000 }, (_, i) => Math.sin(i));
    const { container } = render(<Sparkline data={many} width={100} height={20} />);
    const d = container.querySelector("path")!.getAttribute("d")!;
    expect(d.split("C").length).toBeLessThan(420);
  });
});

describe("more columns than a chart has room for", () => {
  const data = Array.from({ length: 5000 }, (_, i) => ({ id: `c${i}`, label: `n${i}`, value: i === 1234 ? 900 : i % 50 }));

  it("stand a few to a column, each as high as its highest", () => {
    const { container, getByTestId } = render(<ColumnChart ariaLabel="c" data={data} />);
    expect(container.querySelectorAll(".yunui-column-bar > g").length).toBeLessThan(400);
    // the peak is kept and named
    expect(container.textContent).toContain("900");
    fireEvent.keyDown(getByTestId("column-overlay").closest('[data-yunui="column-chart"]')!, { key: "End" });
    expect(container.querySelector('[data-yunui="column-tooltip"]')!.textContent).toContain("n4999");
  });
});
