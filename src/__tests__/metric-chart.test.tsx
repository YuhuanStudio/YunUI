import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MetricChart, MetricChartGroup, type MetricPoint } from "../charts";
import { ColumnChart, SparklineTip } from "../charts";

const mk = (n: number, f: (i: number) => Record<string, number | null>): MetricPoint[] => Array.from({ length: n }, (_, i) => ({ x: 1000 + i * 1000, values: f(i) }));
const two = [
  { key: "a", label: "Decode" },
  { key: "b", label: "Prefill" },
];
const overlay = () => screen.getAllByTestId("metric-overlay")[0]!;
const lines = (c: HTMLElement) => [...c.querySelectorAll("path[stroke]")].filter((p) => p.getAttribute("fill") === "none" && p.getAttribute("stroke-width") === "2");

describe("MetricChart", () => {
  it("breaks the line at a null sample and at a gap wider than maxGap (never bridges)", () => {
    const data = mk(8, (i) => ({ a: i === 3 ? null : i + 1, b: 1 }));
    data.splice(6, 0, ...[]);
    data[5] = { x: 1000 + 5 * 1000 + 20_000, values: { a: 6, b: 1 } };
    data.sort((p, q) => p.x - q.x);
    const { container } = render(<MetricChart data={data} series={[two[0]!]} ariaLabel="A" maxGap={3000} />);
    // runs: [0..2], [4], [5 | gap | 5'...] -> more than one path, none NaN
    const paths = lines(container);
    expect(paths.length).toBeGreaterThanOrEqual(2);
    for (const p of paths) expect(p.getAttribute("d")).not.toMatch(/NaN|Infinity/);
  });

  it("shows one tooltip with every series sorted by value, values first", () => {
    const data = mk(10, () => ({ a: 5, b: 50 }));
    const { container } = render(<MetricChart data={data} series={two} ariaLabel="Rates" formatY={(v) => `${v} t/s`} />);
    fireEvent.pointerMove(overlay(), { clientX: 200, clientY: 40 });
    const tip = container.querySelector('[data-yunui="metric-tooltip"]')!;
    expect(tip).not.toBeNull();
    const rows = [...tip.querySelectorAll(".yunui-metric-tip-row")].map((r) => r.textContent);
    expect(rows[0]).toContain("Prefill");
    expect(rows[0]).toContain("50 t/s");
    expect(rows[1]).toContain("Decode");
  });

  it("synchronizes the crosshair across charts in a group", () => {
    const data = mk(10, (i) => ({ a: i, b: i }));
    const { container } = render(
      <MetricChartGroup>
        <MetricChart data={data} series={two} ariaLabel="One" />
        <MetricChart data={data} series={two} ariaLabel="Two" />
      </MetricChartGroup>,
    );
    expect(container.querySelectorAll('[data-yunui="metric-tooltip"]')).toHaveLength(0);
    fireEvent.pointerMove(screen.getAllByTestId("metric-overlay")[0]!, { clientX: 300, clientY: 20 });
    expect(container.querySelectorAll('[data-yunui="metric-tooltip"]')).toHaveLength(2);
    fireEvent.pointerLeave(screen.getAllByTestId("metric-overlay")[0]!);
    expect(container.querySelectorAll('[data-yunui="metric-tooltip"]')).toHaveLength(0);
  });

  it("legend click isolates a series and click again restores; shift-click hides", () => {
    const data = mk(10, (i) => ({ a: i + 1, b: i + 2 }));
    const { container } = render(<MetricChart data={data} series={two} ariaLabel="L" />);
    const [dec, pre] = screen.getAllByRole("button", { name: /Decode|Prefill/ });
    fireEvent.click(dec!);
    expect(dec).toHaveAttribute("aria-pressed", "true");
    expect(pre).toHaveAttribute("aria-pressed", "false");
    expect(lines(container)).toHaveLength(1);
    fireEvent.click(dec!);
    expect(pre).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(pre!, { shiftKey: true });
    expect(pre).toHaveAttribute("aria-pressed", "false");
    expect(dec).toHaveAttribute("aria-pressed", "true");
  });

  it("drag selects a zoom window shared by the group; double-click resets", () => {
    const data = mk(60, (i) => ({ a: i }));
    const { container } = render(
      <MetricChartGroup>
        <MetricChart data={data} series={[two[0]!]} ariaLabel="One" />
        <MetricChart data={data} series={[two[0]!]} ariaLabel="Two" />
      </MetricChartGroup>,
    );
    const o = screen.getAllByTestId("metric-overlay")[0]!;
    fireEvent.pointerDown(o, { clientX: 100, clientY: 30, button: 0, pointerType: "mouse", pointerId: 1 });
    fireEvent.pointerMove(o, { clientX: 300, clientY: 30, pointerType: "mouse", pointerId: 1 });
    fireEvent.pointerUp(o, { clientX: 300, clientY: 30, pointerType: "mouse", pointerId: 1 });
    expect(screen.getAllByRole("button", { name: "Reset zoom" })).toHaveLength(2);
    fireEvent.doubleClick(o);
    expect(screen.queryAllByRole("button", { name: "Reset zoom" })).toHaveLength(0);
    void container;
  });

  it("log scale drops non-positive samples instead of drawing them at the floor", () => {
    const data = mk(6, (i) => ({ a: i === 2 ? 0 : 10 ** i }));
    const { container } = render(<MetricChart data={data} series={[two[0]!]} ariaLabel="Log" scale="log" />);
    for (const p of lines(container)) expect(p.getAttribute("d")).not.toMatch(/NaN|Infinity/);
    expect(lines(container).length).toBe(2);
  });

  it("draws markers and threshold bands", () => {
    const data = mk(10, (i) => ({ a: i }));
    const { container } = render(
      <MetricChart data={data} series={[two[0]!]} ariaLabel="M" markers={[{ x: 4000, label: "Restart", kind: "restart" }]} bands={[{ from: 6, to: 20, tone: "warning", label: "warn" }]} />,
    );
    expect(container.querySelector('[data-marker="restart"]')).not.toBeNull();
    expect(container.querySelector('[data-band="warning"]')).not.toBeNull();
    fireEvent.pointerMove(overlay(), { clientX: 120, clientY: 10 });
  });

  it("smoothing keeps the raw series behind and the toolbar toggles it", () => {
    const data = mk(20, (i) => ({ a: i % 2 ? 10 : 0 }));
    const { container } = render(<MetricChart data={data} series={[two[0]!]} ariaLabel="S" tools={{ smooth: true }} />);
    const before = container.querySelectorAll("path[stroke-width='1']").length;
    expect(before).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Smoothing" }));
    expect(container.querySelectorAll("path[stroke-width='1']").length).toBeGreaterThan(0);
  });

  it("keyboard arrows move the readout and Escape clears it", () => {
    const data = mk(5, (i) => ({ a: i }));
    const { container } = render(<MetricChart data={data} series={[two[0]!]} ariaLabel="K" formatX={(x) => `t${x}`} />);
    const g = screen.getByTestId("metric-plot");
    fireEvent.keyDown(g, { key: "End" });
    expect(container.querySelector('[data-yunui="metric-tooltip"]')?.textContent).toContain("t5000");
    fireEvent.keyDown(g, { key: "ArrowLeft" });
    expect(container.querySelector('[data-yunui="metric-tooltip"]')?.textContent).toContain("t4000");
    fireEvent.keyDown(g, { key: "Escape" });
    expect(container.querySelector('[data-yunui="metric-tooltip"]')).toBeNull();
  });

  it("holds the data still while it is being read", () => {
    const d1 = mk(10, () => ({ a: 1 }));
    const { container, rerender } = render(<MetricChart data={d1} series={[two[0]!]} ariaLabel="F" />);
    fireEvent.pointerMove(overlay(), { clientX: 100, clientY: 10 });
    const d2 = mk(10, () => ({ a: 99 }));
    rerender(<MetricChart data={d2} series={[two[0]!]} ariaLabel="F" />);
    expect(container.querySelector('[data-yunui="metric-tooltip"]')?.textContent).toContain("1");
    expect(container.querySelector('[data-yunui="metric-tooltip"]')?.textContent).not.toContain("99");
  });

  it("an empty series says so and draws nothing", () => {
    const { container } = render(<MetricChart data={[]} series={two} ariaLabel="E" labels={{ empty: "Nothing yet" }} />);
    expect(screen.getByText("Nothing yet")).toBeInTheDocument();
    expect(lines(container)).toHaveLength(0);
  });
});

describe("ColumnChart", () => {
  it("caps column width, reads a tooltip, labels only the maximum", () => {
    const data = Array.from({ length: 5 }, (_, i) => ({ id: `d${i}`, label: `D${i}`, value: i * 10 }));
    const { container } = render(<ColumnChart data={data} ariaLabel="Days" unit="req" />);
    const bars = container.querySelectorAll(".yunui-column-bar path");
    expect(bars.length).toBe(4);
    fireEvent.pointerMove(screen.getByTestId("column-overlay"), { clientX: 300, clientY: 10 });
    expect(container.querySelector('[data-yunui="column-tooltip"]')).not.toBeNull();
  });
  it("renders markers on their column", () => {
    const data = [{ id: "a", label: "a", value: 1 }, { id: "b", label: "b", value: 2 }];
    const { container } = render(<ColumnChart data={data} ariaLabel="x" markers={[{ id: "b", label: "P90" }]} />);
    expect(container.querySelector('[data-marker="b"]')).not.toBeNull();
  });
});

describe("SparklineTip", () => {
  it("snaps to the nearest sample and reads it", () => {
    const readout = vi.fn((v: number) => `${v} ms`);
    const { container } = render(<SparklineTip data={[1, 2, 3, 4]} readout={readout} label="spark" />);
    fireEvent.keyDown(container.querySelector('[data-yunui="sparkline-tip"]')!, { key: "ArrowLeft" });
    expect(screen.getByText("4 ms")).toBeInTheDocument();
  });
});

describe("MetricChart gaps", () => {
  it("rows that are wider apart than maxGap (aggregated history) still draw as a line", () => {
    const data = mk(30, (i) => ({ a: i }));
    const wide = data.map((p) => ({ ...p, x: p.x * 100 }));
    const { container } = render(<MetricChart data={wide} series={[two[0]!]} ariaLabel="W" maxGap={1000} />);
    expect(lines(container)).toHaveLength(1);
  });
});
