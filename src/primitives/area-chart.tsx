"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChartEmpty, ChartTooltip, consumeKey, GridLine, Swatch, TONE_VAR, tooltipSide, useWidth } from "./chart-parts";
import { cn } from "../lib/cn";
import { monotonePath } from "../lib/monotone-path";
import { thinRun } from "../lib/chart-math";

// =====================================================
// AREA CHART
// An interactive line/area chart for a single time series — traffic, cost,
// tokens, latency over time. Smooth monotone curve, faint area fill, hairline
// grid, and a hover guide with a value tooltip. Container-width (ResizeObserver),
// pure SVG, no chart library. Presentation only: the host supplies the series
// and (optionally) x-axis labels + a value formatter.
//
// This is the "full" chart; for a tiny at-a-glance trend with no axes/tooltip
// use `Sparkline` instead.
// =====================================================

export type AreaChartTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";

export interface AreaChartPoint {
  /** The plotted value. */
  value: number;
  /** X-axis + tooltip label for this point (e.g. a formatted time). */
  label?: ReactNode;
}

export interface AreaChartProps {
  /** The series, oldest → newest. Accepts plain numbers or `{ value, label }`. */
  data: Array<AreaChartPoint | number>;
  /** Semantic stroke/fill color. Ignored when `color` is set. */
  tone?: AreaChartTone;
  /** Explicit CSS color, overriding `tone`. */
  color?: string;
  /** Chart height in px (the width fills the container). */
  height?: number;
  /** Format a value for the tooltip (e.g. `(v) => "$" + v.toFixed(2)`). */
  formatValue?: (value: number) => ReactNode;
  /** Draw the horizontal grid. */
  showGrid?: boolean;
  /** Enable the hover guide line + value tooltip. */
  showTooltip?: boolean;
  /** Render the x-axis labels below the chart (needs point `label`s). */
  showXAxis?: boolean;
  /** Line thickness. */
  strokeWidth?: number;
  /** Accessible name for the chart. */
  ariaLabel?: string;
  /** Text shown when there are fewer than two points. @defaultValue "No data" */
  noDataLabel?: string;
  className?: string;
}

const VIEW_H = 140;

function normalize(data: Array<AreaChartPoint | number>): AreaChartPoint[] {
  return data.map((d) => (typeof d === "number" ? { value: d } : d));
}

/** Room around the plot for the ringed point at either end and at the top. */
const PAD = 6;

/**
 * A container-width interactive area chart. Hover (or focus and use the arrow keys) to reveal a guide
 * line and a tooltip with the point's label + formatted value.
 */
export function AreaChart({
  data,
  tone = "accent",
  color,
  height = VIEW_H,
  formatValue,
  showGrid = true,
  showTooltip = true,
  showXAxis = false,
  strokeWidth = 2,
  ariaLabel = "Area chart",
  noDataLabel = "No data",
  className,
}: AreaChartProps) {
  const gradientId = useId();
  const stroke = color ?? TONE_VAR[tone];
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useWidth(containerRef, 600);
  const [hovered, setHovered] = useState<number | null>(null);

  const points = useMemo(() => normalize(data), [data]);
  const values = points.map((p) => (Number.isFinite(p.value) ? p.value : 0));
  const minVal = Math.min(...values, 0);
  const span = Math.max(...values, 1) - minVal || 1;
  const bottom = height - 1;
  const x = (i: number) => PAD + (i / Math.max(points.length - 1, 1)) * (width - PAD * 2);
  const y = (i: number) => bottom - ((values[i]! - minVal) / span) * (bottom - Math.max(PAD, height * 0.1));

  // built when the data or the size changes, not for every move of the pointer
  const linePath = useMemo(() => monotonePath(thinRun(points.map((_, i) => ({ x: x(i), y: y(i) })), width)), [points, width, height]); // eslint-disable-line react-hooks/exhaustive-deps
  const areaPath = `${linePath} L ${x(points.length - 1)},${bottom} L ${x(0)},${bottom} Z`;
  const active = hovered !== null && hovered < points.length ? hovered : null;
  const fmt = formatValue ?? ((v: number) => String(v));
  // as many labels as fit, each under its own point
  const every = Math.max(1, Math.ceil(points.length / Math.max(2, Math.min(6, Math.floor(width / 64)))));

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = active ?? points.length;
    if (e.key === "ArrowLeft") setHovered(Math.max(0, cur - 1));
    else if (e.key === "ArrowRight") setHovered(Math.min(points.length - 1, active === null ? 0 : cur + 1));
    else if (e.key === "Escape" && active !== null) {
      consumeKey(e);
      setHovered(null);
      return;
    } else return;
    e.preventDefault();
  };

  if (points.length < 2) {
    return (
      <div className={cn("w-full", className)} ref={containerRef} style={{ height }}>
        <ChartEmpty>{noDataLabel}</ChartEmpty>
      </div>
    );
  }

  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <div
        ref={containerRef}
        className="relative w-full rounded-md focus-ring"
        style={{ height }}
        tabIndex={showTooltip ? 0 : undefined}
        role="group"
        aria-label={ariaLabel}
        onKeyDown={showTooltip ? onKey : undefined}
        onBlur={() => setHovered(null)}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="block h-full w-full overflow-visible"
          role="img"
          aria-label={ariaLabel}
          onMouseMove={(e) => {
            if (!showTooltip) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const at = (e.clientX - rect.left) / (rect.width || 1);
            setHovered(Math.min(points.length - 1, Math.max(0, Math.round(at * (points.length - 1)))));
          }}
          onMouseLeave={() => setHovered(null)}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.16} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          {showGrid && [0, 0.25, 0.5, 0.75, 1].map((t) => <GridLine key={t} x2={width} y={PAD + (bottom - PAD) * t} base={t === 1} />)}
          <path d={areaPath} fill={`url(#${gradientId})`} />
          <path d={linePath} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {active !== null && (
            <>
              <line x1={x(active)} x2={x(active)} y1={0} y2={bottom} stroke="var(--chart-marker)" shapeRendering="crispEdges" />
              <circle cx={x(active)} cy={y(active)} r={4} fill={stroke} stroke="var(--chart-surface)" strokeWidth={2} />
            </>
          )}
        </svg>

        {showTooltip && active !== null && (
          <ChartTooltip
            style={{ top: 0, ...tooltipSide(x(active), width) }}
            head={points[active]!.label}
            rows={[{ key: "v", mark: <Swatch color={stroke} />, value: fmt(values[active]!) }]}
          />
        )}
        <span className="sr-only" aria-live="polite">
          {active !== null && <>{points[active]!.label} {fmt(values[active]!)}</>}
        </span>
      </div>

      {showXAxis && points.some((p) => p.label != null) && (
        <div className="relative mt-1.5 h-4 text-2xs tabular-nums text-muted-foreground">
          {points.map((p, i) => {
            if (p.label == null || i % every !== 0) return null;
            const at = (x(i) / width) * 100;
            // each label shifts by its own position, so the ends stay inside
            return (
              <span key={i} className="absolute top-0 whitespace-nowrap" style={{ left: `${at}%`, transform: `translateX(-${at}%)` }}>
                {p.label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
