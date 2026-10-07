import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card, CardTitle, Table, TableCell, TableHead, TableRow } from "../index";
import { StatCard } from "../patterns/stat-card";
import { SectionRow } from "../patterns/data-states";
import { AnimatedNumber, shouldSpring } from "../primitives/animated-number";
import { Sparkline } from "../primitives/sparkline";
import { TimeSeriesChart } from "../primitives/time-series-chart";

const css = readFileSync(resolve(process.cwd(), "styles/yunui.css"), "utf8");
const density = css.slice(css.indexOf('[data-yunui-density="compact"] {'));

function rule(selector: string) {
  const at = density.indexOf(selector + " {");
  expect(at, selector).toBeGreaterThan(-1);
  return density.slice(at, density.indexOf("}", at));
}

describe("compact app density scale", () => {
  it("is opt-in: the default heading scale is untouched", () => {
    const before = css.slice(0, css.indexOf('[data-yunui-density="compact"] {'));
    expect(before).toMatch(/\.heading-xl \{\s*font-size: 2rem;/);
  });
  it("maps the YunDesign-derived scale", () => {
    expect(rule('[data-yunui-density="compact"] .heading-xl')).toMatch(/font-size: 1\.25rem/);
    expect(rule('[data-yunui-density="compact"] .text-body')).toMatch(/font-size: 0\.8125rem;\s*line-height: 1\.55/);
    expect(rule('[data-yunui-density="compact"] .text-caption')).toMatch(/font-size: 0\.75rem/);
    expect(rule('[data-yunui-density="compact"] .text-label')).toMatch(/font-weight: 500;[\s\S]*text-transform: none/);
    expect(rule('[data-yunui-density="compact"] .yunui-stat-value')).toMatch(/font-size: 1\.375rem/);
  });
  it("keeps body line-heights comfortable for Chinese text and never below 12px", () => {
    const sizes = [...density.matchAll(/--text-(?:xs|sm|base)--line-height: ([\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(1.5);
    expect(density).toMatch(/--text-xs: 0\.75rem/);
  });
  it("caps motion at 150 ms and respects reduced motion", () => {
    expect(rule('[data-yunui-density="compact"] .animate-enter')).toMatch(/150ms/);
    expect(density).toMatch(/prefers-reduced-motion: reduce\) \{\s*\[data-yunui-density="compact"\] \.animate-enter \{\s*animation: none/);
  });
  it("never uses the muted ink for text", () => {
    expect(density).not.toMatch(/--text-muted/);
  });
});

describe("density hook classes", () => {
  it("are present on the components the scale targets", () => {
    render(
      <>
        <SectionRow title="Section" />
        <StatCard label="L" value="1" />
        <Card><CardTitle>Card</CardTitle></Card>
        <Table><thead><tr><TableHead>H</TableHead></tr></thead><tbody><TableRow><TableCell>C</TableCell></TableRow></tbody></Table>
      </>,
    );
    expect(screen.getByText("Section")).toHaveClass("yunui-section-title");
    expect(screen.getByText("1")).toHaveClass("yunui-stat-value");
    expect(screen.getByText("Card")).toHaveClass("yunui-card-title");
    expect(screen.getByText("H")).toHaveClass("yunui-th");
    expect(screen.getByText("C")).toHaveClass("yunui-td");
    expect(screen.getByRole("table")).toHaveClass("yunui-table");
  });
});

describe("no motion on updates", () => {
  it("AnimatedNumber springs on mount but jumps for polled updates", () => {
    expect(shouldSpring(null, 1000, 5000)).toBe(true);
    expect(shouldSpring(1000, 4000, 5000)).toBe(false);
    expect(shouldSpring(1000, 6000, 5000)).toBe(true);
    expect(shouldSpring(1000, 1001, 0)).toBe(true);
  });
  it("AnimatedNumber uses tabular figures", () => {
    const { container } = render(<AnimatedNumber value={42} />);
    expect(container.querySelector(".yunui-num")).not.toBeNull();
  });
  it("TimeSeriesChart keeps its path nodes and adds no animation when data updates", () => {
    const series = [{ key: "v", label: "V" }];
    const make = (n: number) => Array.from({ length: 8 }, (_, i) => ({ x: i * 3000, values: { v: (i * n) % 7 } }));
    const { container, rerender } = render(<TimeSeriesChart data={make(3)} series={series} ariaLabel="c" />);
    const path = container.querySelector("path[stroke]");
    expect(path).not.toBeNull();
    rerender(<TimeSeriesChart data={make(5)} series={series} ariaLabel="c" />);
    expect(container.querySelector("path[stroke]")).toBe(path);
    expect(container.innerHTML).not.toMatch(/animate|transition|pathLength/);
  });
  it("Sparkline adds no animation", () => {
    const { container } = render(<Sparkline data={[1, 3, 2, 5]} area />);
    expect(container.innerHTML).not.toMatch(/animate|transition|pathLength/);
  });
});
