import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { monotonePath } from "../lib/monotone-path";
import { Sparkline } from "../primitives/sparkline";
import { TimeSeriesChart } from "../primitives/time-series-chart";

const yLabels = () => [...document.querySelectorAll('text[data-axis="y"]')].map((n) => n.textContent);
const noisy = [19.8, 19.7, 19.8, 19.8, 19.7, 19.8].map((v, i) => ({ x: i * 3000, values: { v } }));

describe("monotonePath", () => {
  it("never overshoots the sample range between points", () => {
    const pts = [{ x: 0, y: 10 }, { x: 10, y: 10 }, { x: 20, y: 0 }, { x: 30, y: 0 }, { x: 40, y: 5 }];
    const d = monotonePath(pts);
    const nums = [...d.matchAll(/C([\d.-]+),([\d.-]+) ([\d.-]+),([\d.-]+)/g)].flatMap((m) => [Number(m[2]), Number(m[4])]);
    expect(Math.min(...nums)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...nums)).toBeLessThanOrEqual(10);
    expect(d).toMatch(/^M0\.00,10\.00 C/);
  });
  it("degrades to a segment for two points and a move for one", () => {
    expect(monotonePath([{ x: 0, y: 0 }, { x: 1, y: 1 }])).toBe("M0.00,0.00 L1.00,1.00");
    expect(monotonePath([{ x: 0, y: 0 }])).toBe("M0.00,0.00");
  });
});

describe("TimeSeriesChart value domain", () => {
  it("starts non-negative series at zero by default so noise stays flat", () => {
    render(<TimeSeriesChart data={noisy} series={[{ key: "v", label: "V" }]} ariaLabel="n" />);
    expect(yLabels()).toContain("0");
  });
  it("can still zoom with baseline=auto", () => {
    render(<TimeSeriesChart data={noisy} series={[{ key: "v", label: "V" }]} ariaLabel="n" baseline="auto" />);
    expect(yLabels()).not.toContain("0");
  });
  it("never repeats a y label on a narrow range", () => {
    render(<TimeSeriesChart data={noisy} series={[{ key: "v", label: "V" }]} ariaLabel="n" baseline="auto" formatY={(v) => v.toFixed(1)} />);
    const labels = yLabels();
    expect(new Set(labels).size).toBe(labels.length);
  });
  it("draws a cubic path, not a polyline, once enough samples exist", () => {
    render(<TimeSeriesChart data={noisy} series={[{ key: "v", label: "V" }]} ariaLabel="n" />);
    expect(document.querySelector("svg path[stroke]")?.getAttribute("d")).toMatch(/ C/);
  });
  it("shows the idle collecting state with dots only below minSamples", () => {
    render(<TimeSeriesChart data={noisy.slice(0, 3)} series={[{ key: "v", label: "V" }]} ariaLabel="n" minSamples={5} collectingLabel={(h, n) => `${h}/${n}`} />);
    expect(document.querySelector('[data-yunui="time-series-collecting"]')).toHaveTextContent("3/5");
    expect(document.querySelectorAll("svg path[stroke]")).toHaveLength(0);
  });
});

describe("Sparkline", () => {
  it("is zero-based for non-negative data and smooth", () => {
    const { container } = render(<Sparkline data={[19.8, 19.7, 19.8, 19.7]} height={28} strokeWidth={1} />);
    const d = container.querySelector("path[stroke]")!.getAttribute("d")!;
    expect(d).toMatch(/ C/);
    const ys = [...d.matchAll(/(?:M|C|L|\s)([\d.]+),([\d.]+)/g)].map((m) => Number(m[2]));
    // zero-based: all values sit near the top of the 28px box, within ~1px of each other.
    expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(1);
  });
});
