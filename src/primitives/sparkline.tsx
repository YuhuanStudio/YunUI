"use client";

import { useId, useMemo, useState } from "react";
import { ChartTooltip, consumeKey, TONE_VAR } from "./chart-parts";
import { cn } from "../lib/cn";
import { monotonePath } from "../lib/monotone-path";
import { thinRun } from "../lib/chart-math";
import { useSteady } from "../lib/unchanged";

// =====================================================
// SPARKLINE
// A tiny inline line/area chart for a single series of numbers — request
// throughput, GPU utilization, latency over time. Pure SVG, no chart library.
// Presentation only: the host supplies the data window; the component scales it
// to fit. Semantic `tone` picks the stroke color from the design tokens; a raw
// `color` overrides it.
// =====================================================

export type SparklineTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";

export interface SparklineProps extends Omit<React.SVGProps<SVGSVGElement>, "color"> {
  /** The series to plot, oldest → newest. Fewer than 2 points renders nothing. */
  data: number[];
  /** Intrinsic viewBox width; the SVG still scales to its container. */
  width?: number;
  /** Intrinsic viewBox height. */
  height?: number;
  /** Semantic stroke color. Ignored when `color` is set. */
  tone?: SparklineTone;
  /** Explicit CSS color for the stroke (and area fill), overriding `tone`. */
  color?: string;
  /** Stroke width in viewBox units. */
  strokeWidth?: number;
  /** Fill the area under the line with a vertical gradient of the stroke color. */
  area?: boolean;
  /** Lower bound of the value axis. Defaults to 0 for non-negative data (so noise does not look like a canyon), else the data minimum. */
  min?: number;
  /** Upper bound of the value axis. Defaults to the data maximum. */
  max?: number;
  /**
   * Accessible name for the whole graphic, e.g. "Storage used: 62%".
   * Without it the element is treated as decoration rather than being
   * announced as an anonymous image — an unnamed `role="img"` tells a screen
   * reader there is a picture here and nothing about it.
   */
  label?: string;
  className?: string;
}

/**
 * A minimal inline line chart. Give it a rolling window of numbers and it draws
 * a smooth, container-width sparkline; set `area` for a gradient fill.
 */
export function Sparkline({
  data,
  width = 100,
  height = 28,
  tone = "accent",
  color,
  strokeWidth = 1.25,
  area = false,
  min,
  max,
  label,
  className,
  ...props
}: SparklineProps) {
  const gradientId = useId();
  const stroke = color ?? TONE_VAR[tone];

  if (!Array.isArray(data) || data.length < 2) {
    return <svg width={width} height={height} className={className} aria-hidden {...props} />;
  }

  const dataMin = Math.min(...data);
  const lo = min ?? (dataMin >= 0 ? 0 : dataMin);
  const hi = max ?? Math.max(...data);
  const span = hi - lo || 1;
  const stepX = width / (data.length - 1);
  // Inset by strokeWidth so the line never clips at the top/bottom edge.
  const pad = strokeWidth;
  const usableH = height - pad * 2;

  const points = data.map((v, i) => {
    const x = i * stepX;
    const y = pad + usableH - ((v - lo) / span) * usableH;
    return [x, y] as const;
  });

  const line = monotonePath(thinRun(points.map(([x, y]) => ({ x, y })), width));
  const areaPath = `${line} L${width} ${height} L0 ${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      preserveAspectRatio="none"
      className={cn("overflow-visible", className)}
      // Same rule as SegmentedBar: an unnamed role="img" on an <svg> is an
      // anonymous image to a screen reader. Without a label this is decoration.
      role={label ? "img" : undefined}
      aria-label={label}
      {...props}
    >
      {area && (
        <>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.08} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
        </>
      )}
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export interface SparklineTipProps extends SparklineProps {
  /** Reading shown for the sample under the pointer, e.g. `(v, i) => \`${v} ms\``. Required: a sparkline with a tooltip says what it reads. */
  readout: (value: number, index: number) => string;
}

/**
 * A sparkline you can read: the pointer (or focus + arrow keys) snaps to the nearest sample, ringed
 * in the surface color, and a small tooltip carries the value. Same geometry as {@link Sparkline}.
 */
export function SparklineTip({ readout, className, label, data, width = 100, height = 28, strokeWidth = 1.25, min, max, tone = "accent", color, ...rest }: SparklineTipProps) {
  const [active, setActive] = useState<number | null>(null);
  const ok = Array.isArray(data) && data.length >= 2;
  const lo = ok ? (min ?? (Math.min(...data) >= 0 ? 0 : Math.min(...data))) : 0;
  const hi = ok ? (max ?? Math.max(...data)) : 1;
  const span = hi - lo || 1;
  const pad = strokeWidth;
  const stroke = color ?? TONE_VAR[tone];
  const at = (i: number) => ({ left: `${(i / (data.length - 1)) * 100}%`, top: `${((pad + (height - pad * 2) - ((data[i]! - lo) / span) * (height - pad * 2)) / height) * 100}%` });
  const attributes = useSteady(rest);
  // the line is the same element while a reading moves along it
  const line = useMemo(
    () => <Sparkline data={data} width={width} height={height} strokeWidth={strokeWidth} min={min} max={max} tone={tone} color={color} {...attributes} label={label} className="h-full w-full" />,
    [data, width, height, strokeWidth, min, max, tone, color, label, attributes],
  );
  const pick = (clientX: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return Math.min(data.length - 1, Math.max(0, Math.round(((clientX - r.left) / (r.width || 1)) * (data.length - 1))));
  };
  return (
    <div
      className={cn("relative rounded-md focus-ring", className)}
      role={label ? "group" : undefined}
      aria-label={label}
      data-yunui="sparkline-tip"
      tabIndex={ok ? 0 : undefined}
      onPointerMove={(e) => ok && setActive(pick(e.clientX, e.currentTarget))}
      onPointerLeave={() => setActive(null)}
      onBlur={() => setActive(null)}
      onKeyDown={(e) => {
        if (!ok) return;
        const cur = active ?? data.length;
        if (e.key === "ArrowLeft") setActive(Math.max(0, cur - 1));
        else if (e.key === "ArrowRight") setActive(Math.min(data.length - 1, cur + 1));
        else if (e.key === "Escape" && active != null) {
          consumeKey(e);
          setActive(null);
          return;
        }
        else return;
        e.preventDefault();
      }}
    >
      {line}
      {ok && active != null && (
        <span
          aria-hidden
          style={{ position: "absolute", width: 8, height: 8, marginLeft: -4, marginTop: -4, borderRadius: 4, background: stroke, boxShadow: "0 0 0 2px var(--chart-surface, var(--bg-card, #fff))", pointerEvents: "none", ...at(active) }}
        />
      )}
      {/* there before its content, so the reading is announced */}
      <span aria-live="polite">
        {ok && active != null && (
          // left and translate by the same share, so it stays inside the box at both ends
          <ChartTooltip
            rows={[{ key: "v", value: readout(data[active]!, active) }]}
            className="bottom-full mb-1 whitespace-nowrap"
            style={{ left: at(active).left, transform: `translateX(-${at(active).left})` }}
          />
        )}
      </span>
    </div>
  );
}
