"use client";

import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "../lib/cn";
import { compact, linearTicks, niceMax } from "../lib/chart-math";
import { axisText, ChartEmpty, ChartTooltip, consumeKey, GridLine, Swatch, tooltipSide, useWidth } from "./chart-parts";

// =====================================================
// COLUMN CHART
// Thin columns for counts per bucket or per day: <= 24px wide, 4px rounded at the data end, square at
// the baseline, hairline grid, sparse round y ticks. One series = one hue, no legend. The hovered
// column lifts and a tooltip reads label and value; the maximum is the only direct label. Markers
// (a percentile, a limit) are single hairlines over a column. Every value is also in the
// accessible description, so the tooltip never gates a number.
// =====================================================

export interface ColumnDatum {
  id: string;
  label: string;
  value: number;
  /** Longer label for the tooltip header (defaults to `label`). */
  title?: string;
}

export interface ColumnMarker {
  /** The column the marker sits on. */
  id: string;
  label: string;
}

export interface ColumnChartProps {
  data: readonly ColumnDatum[];
  ariaLabel: string;
  height?: number;
  /** Tooltip and max-label value format. */
  formatValue?: (v: number) => string;
  /** Tooltip caption after the value (for example "requests"). */
  unit?: string;
  /** CSS color of the columns (default slot 1). */
  color?: string;
  markers?: readonly ColumnMarker[];
  /** Shown when `data` is empty. @defaultValue "No data" */
  emptyLabel?: string;
  className?: string;
}

const M = { top: 14, right: 6, bottom: 22 };

/** Thin columns with a hover tooltip (see the file header). */
export function ColumnChart({ data, ariaLabel, height = 150, formatValue = (v) => compact(v), unit, color = "var(--chart-1)", markers, emptyLabel = "No data", className }: ColumnChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useWidth(ref, 480);
  const [active, setActive] = useState<number | null>(null);
  const uid = useId().replace(/:/g, "");

  const max = useMemo(() => data.reduce((m, d) => Math.max(m, d.value), 0), [data]);
  const top = niceMax(max * 1.04 || 1);
  const ticks = linearTicks(0, top, Math.max(2, Math.min(4, Math.floor((height - 36) / 34))));
  const labels = ticks.map((t) => compact(t));
  const left = Math.max(26, Math.ceil(Math.max(...labels.map((l) => l.length)) * 6.4) + 12);
  const plotW = Math.max(40, width - left - M.right);
  const plotH = Math.max(40, height - M.top - M.bottom);
  // No screen shows more columns than it has room for at 3 px each (2 of ink, 1 of gap): past that one column stands
  // for several samples and is as high as the highest of them, so a peak is never lost. The readout names a sample.
  const per = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(plotW / 3))));
  const shown = useMemo(() => {
    if (per === 1) return data;
    const bins: ((typeof data)[number] & { peak: number })[] = [];
    for (let start = 0; start < data.length; start += per) {
      let peak = start;
      for (let i = start + 1; i < Math.min(start + per, data.length); i++) if (data[i]!.value > data[peak]!.value) peak = i;
      bins.push({ ...data[start]!, value: data[peak]!.value, peak });
    }
    return bins;
  }, [data, per]);
  /** The column a sample stands in. */
  const at = (i: number) => Math.floor(i / per);
  const n = Math.max(1, shown.length);
  const band = plotW / n;
  const bw = Math.max(2, Math.min(24, band - 3));
  const y = (v: number) => plotH - (v / top) * plotH;
  // x labels: every k-th so neighbouring labels keep 10px between them
  const maxLabel = Math.max(1, ...data.map((d) => d.label.length));
  const k = Math.max(1, Math.ceil((maxLabel * 6.4 + 10) / band));
  const maxIdx = max > 0 ? data.findIndex((d) => d.value === max) : -1;

  const column = (p: (typeof data)[number], i: number) => {
    const h = Math.max(p.value > 0 ? 1 : 0, (p.value / top) * plotH);
    const x = band * i + (band - bw) / 2;
    const r = Math.min(4, bw / 2, h);
    // rounded at the data end (top), square at the baseline
    const path = h > 0 ? `M${x},${plotH} V${plotH - h + r} Q${x},${plotH - h} ${x + r},${plotH - h} H${x + bw - r} Q${x + bw},${plotH - h} ${x + bw},${plotH - h + r} V${plotH} Z` : "";
    return (
      <g key={p.id}>
        {path && <path d={path} fill={color} />}
        {i % k === 0 && (
          <text {...axisText} x={band * i + band / 2} y={plotH + 15} textAnchor="middle">
            {p.label}
          </text>
        )}
      </g>
    );
  };
  // the columns are built from the data and the size; a move of the pointer leaves them alone
  const columns = useMemo(() => shown.map(column), [shown, top, plotH, band, bw, k, color]); // eslint-disable-line react-hooks/exhaustive-deps

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * n)));
    const bin = shown[i] as { peak?: number } | undefined;
    setActive(data.length ? (bin?.peak ?? i) : null);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!data.length) return;
    const cur = active ?? -1;
    if (e.key === "ArrowRight") setActive(Math.min(data.length - 1, cur + 1));
    else if (e.key === "ArrowLeft") setActive(Math.max(0, cur < 0 ? data.length - 1 : cur - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(data.length - 1);
    else if (e.key === "Escape" && active != null) {
      consumeKey(e);
      setActive(null);
      return;
    }
    else return;
    e.preventDefault();
  };
  const d = active != null ? data[active] : undefined;
  const cx = (i: number) => left + band * at(i) + band / 2;
  /** A label over an edge column stays inside the chart. */
  const edge = (i: number) => (cx(i) > width - 40 ? "end" : "middle");

  return (
    <div
      ref={ref}
      className={cn("yunui-metric rounded-md focus-ring", className)}
      data-yunui="column-chart"
      role="group"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      style={{ height }}
    >
      {data.length === 0 ? (
        <ChartEmpty>{emptyLabel}</ChartEmpty>
      ) : (
      <svg width={width} height={height} role="img" aria-label={ariaLabel} style={{ display: "block", overflow: "visible" }}>
        <g transform={`translate(${left},${M.top})`}>
          {ticks.map((t, i) => (
            <g key={t}>
              <GridLine x2={plotW} y={y(t)} base={i === 0} />
              <text {...axisText} x={-8} y={y(t)} textAnchor="end" dominantBaseline="middle">
                {labels[i]}
              </text>
            </g>
          ))}
          {/* dimmed as one: fading each column of a few hundred by itself restyled every one on every frame of the fade */}
          <g className="yunui-column-bar" opacity={active == null ? 1 : 0.55}>{columns}</g>
          {active != null && data[active] && column(shown[at(active)]!, at(active))}
          {maxIdx >= 0 && max > 0 && !markers?.some((m) => m.id === data[maxIdx]!.id) && (
            <text {...axisText} x={band * at(maxIdx) + band / 2} y={y(max) - 5} textAnchor={edge(maxIdx)} fontWeight={600} fill="var(--color-foreground)">
              {formatValue(max)}
            </text>
          )}
          {markers?.map((m) => {
            const i = data.findIndex((p) => p.id === m.id);
            if (i < 0) return null;
            return (
              <g key={m.id} data-marker={m.id}>
                <line x1={band * at(i) + band / 2} x2={band * at(i) + band / 2} y1={-4} y2={plotH} stroke="var(--chart-marker)" shapeRendering="crispEdges" />
                <text {...axisText} x={band * at(i) + band / 2 + (edge(i) === "end" ? -4 : 4)} y={-3} textAnchor={edge(i) === "end" ? "end" : "start"}>
                  {m.label}
                </text>
              </g>
            );
          })}
          <rect x={0} y={0} width={plotW} height={plotH} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setActive(null)} data-testid="column-overlay" />
        </g>
      </svg>
      )}
      {d && active != null && (
        <ChartTooltip
          data-yunui="column-tooltip"
          style={{ top: 0, ...tooltipSide(cx(active), width, 10) }}
          head={d.title ?? d.label}
          rows={[{ key: "v", mark: <Swatch shape="square" color={color} />, label: unit, value: formatValue(d.value) }]}
        />
      )}
      <p id={`${uid}-d`} className="yunui-metric-sr" aria-live="polite">
        {d ? `${d.title ?? d.label}: ${formatValue(d.value)}${unit ? ` ${unit}` : ""}` : ""}
      </p>
    </div>
  );
}
