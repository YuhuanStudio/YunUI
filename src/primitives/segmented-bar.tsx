"use client";

import { type HTMLAttributes, type ReactNode } from "react";
import { ChartLegend, Swatch, TONE_VAR, trackClass } from "./chart-parts";
import { cn } from "../lib/cn";

// =====================================================
// SEGMENTED BAR
// A single horizontal bar split into proportional colored segments — memory
// allocation (active / cache / free), disk usage by bucket, a request mix.
// Unlike MetricBar (one fill), this stacks many segments to `total`. An
// optional legend lists each segment with its value. Presentation only.
// =====================================================

export type SegmentTone = "accent" | "success" | "warning" | "error" | "info" | "neutral";

export interface BarSegment {
  /** Segment magnitude, in the same unit as `total`. */
  value: number;
  /** Semantic color. Ignored when `color` is set. */
  tone?: SegmentTone;
  /** Explicit CSS color, overriding `tone`. */
  color?: string;
  /** Legend label and segment title (tooltip). */
  label?: ReactNode;
}

/** A marker drawn across the bar at `value` — a peak, a soft/hard limit. */
export interface BarMark {
  /** Position, in the same unit as `total`. Clamped to the axis. */
  value: number;
  /** Tooltip, and the label in the legend row when `legend` is on. */
  label?: ReactNode;
  /** Semantic color of the tick; defaults to the foreground. */
  tone?: SegmentTone;
  /** Explicit CSS color, overriding `tone`. */
  color?: string;
}

export interface SegmentedBarProps {
  /** The segments, drawn left → right. */
  segments: BarSegment[];
  /** Axis total. Defaults to the sum of segment values; the remainder shows as track. */
  total?: number;
  /**
   * Markers over the bar (peak, soft/hard limit). Drawn as thin ticks that
   * extend slightly past the track; purely decorative for assistive tech, so
   * put the meaning in `label` as well.
   */
  marks?: BarMark[];
  /** Bar thickness in px. */
  height?: number;
  /** Show a legend of segments with their values below the bar. */
  legend?: boolean;
  /** Format a segment value for the legend (e.g. bytes → "1.2 GB"). */
  formatValue?: (value: number) => ReactNode;
  /**
   * Accessible name for the whole graphic, e.g. "Storage used: 62%".
   * Without it the element is treated as decoration rather than being
   * announced as an anonymous image — an unnamed `role="img"` tells a screen
   * reader there is a picture here and nothing about it.
   */
  label?: string;
  /**
   * The bar stands for progress towards `total`: it is a `progressbar` named by `label`, announcing the share
   * that is filled. Without a legend or marks it is the bar alone, and `className` goes on it.
   */
  progressbar?: boolean;
  /** `progressbar`: the reading in words ("12,000 of 48,000 tokens"). */
  valueText?: string;
  className?: string;
}

const markColor = (m: BarMark) =>
  m.color ?? (m.tone ? TONE_VAR[m.tone] : "var(--color-foreground)");

const segColor = (s: BarSegment) => s.color ?? TONE_VAR[s.tone ?? "accent"];

/**
 * A proportional multi-segment bar. Give it segments and (optionally) a `total`;
 * each segment takes a slice of the width, with any leftover shown as track.
 */
export function SegmentedBar({
  segments,
  total,
  marks,
  height = 8,
  legend = false,
  formatValue,
  label,
  progressbar = false,
  valueText,
  className,
  ...internal
}: SegmentedBarProps) {
  // extra attributes of the bar, for `StackedProgress`; kept off the public props
  const { barProps } = internal as { barProps?: HTMLAttributes<HTMLDivElement> & { "data-yunui"?: string } };
  const sum = segments.reduce((a, s) => a + Math.max(0, s.value), 0);
  const axis = total ?? (sum || 1);

  const bare = progressbar && !legend && !marks?.length;
  // a progressbar's parts are phrasing, as `StackedProgress` always drew them
  const Segment = progressbar ? "span" : "div";
  const bar = (
      <div
        {...barProps}
        className={cn("flex w-full overflow-hidden rounded-full", trackClass, bare && className)}
        style={{ height }}
        // Only claim a role when there is a name for it: an unnamed `role="img"` is announced as an anonymous
        // image, which is worse than leaving the bar as decorative markup.
        {...(progressbar
          ? { role: "progressbar", "aria-label": label, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(Math.min(1, sum / axis) * 100), "aria-valuetext": valueText }
          : { role: label ? "img" : undefined, "aria-label": label })}
      >
        {segments.map((s, i) => {
          const w = (Math.max(0, s.value) / axis) * 100;
          if (w <= 0) return null;
          return (
            <Segment
              key={i}
              data-tone={s.color ? undefined : s.tone}
              // the track already rounds the left end; rounding it twice shades the corner of a progressbar
              className={cn("yunui-bar-fill h-full transition-[width] duration-(--dur-slow) last:rounded-r-full", !progressbar && "first:rounded-l-full")}
              style={{ width: `${w}%`, backgroundColor: segColor(s) }}
              title={typeof s.label === "string" ? s.label : undefined}
            />
          );
        })}
      </div>
  );
  if (bare) return bar;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="relative w-full">
      {bar}
      {(marks ?? []).map((m, i) => {
        if (!Number.isFinite(m.value)) return null;
        const pos = Math.min(100, Math.max(0, (m.value / axis) * 100));
        return (
          <span
            key={i}
            aria-hidden
            data-bar-mark=""
            title={typeof m.label === "string" ? m.label : undefined}
            className="pointer-events-auto absolute -top-0.5 -bottom-0.5 w-0.5 -translate-x-1/2 rounded-full"
            style={{ left: `${pos}%`, backgroundColor: markColor(m) }}
          />
        );
      })}
      </div>
      {legend && (
        <ChartLegend
          items={[
            ...segments.map((s, i) => ({
              key: `s${i}`,
              label: s.label,
              mark: <Swatch shape="square" color={segColor(s)} />,
              value: formatValue ? formatValue(s.value) : s.value,
            })),
            ...(marks ?? []).flatMap((m, i) =>
              m.label != null && Number.isFinite(m.value)
                ? [{ key: `m${i}`, label: m.label, mark: <span aria-hidden className="h-2.5 w-0.5 shrink-0 rounded-full" style={{ backgroundColor: markColor(m) }} />, value: formatValue ? formatValue(m.value) : m.value }]
                : [],
            ),
          ]}
        />
      )}
    </div>
  );
}
