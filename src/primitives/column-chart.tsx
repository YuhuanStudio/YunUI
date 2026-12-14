"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "../lib/cn";
import { compact, linearTicks, niceMax } from "../lib/chart-math";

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
  className?: string;
}

const M = { top: 14, right: 6, bottom: 22 };

/** Thin columns with a hover tooltip (see the file header). */
export function ColumnChart({ data, ariaLabel, height = 150, formatValue = (v) => compact(v), unit, color = "var(--chart-1)", markers, className }: ColumnChartProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(480);
  const [active, setActive] = useState<number | null>(null);
  const uid = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 0) setWidth((c) => (c === w ? c : w));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const max = useMemo(() => data.reduce((m, d) => Math.max(m, d.value), 0), [data]);
  const top = niceMax(max * 1.04 || 1);
  const ticks = linearTicks(0, top, Math.max(2, Math.min(4, Math.floor((height - 36) / 34))));
  const labels = ticks.map((t) => compact(t));
  const left = Math.max(26, Math.ceil(Math.max(...labels.map((l) => l.length)) * 6.4) + 12);
  const plotW = Math.max(40, width - left - M.right);
  const plotH = Math.max(40, height - M.top - M.bottom);
  const n = Math.max(1, data.length);
  const band = plotW / n;
  const bw = Math.max(2, Math.min(24, band - 3));
  const y = (v: number) => plotH - (v / top) * plotH;
  // x labels: every k-th so neighbouring labels keep 10px between them
  const maxLabel = Math.max(1, ...data.map((d) => d.label.length));
  const k = Math.max(1, Math.ceil((maxLabel * 6.4 + 10) / band));
  const maxIdx = max > 0 ? data.findIndex((d) => d.value === max) : -1;

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * n)));
    setActive(data.length ? i : null);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!data.length) return;
    const cur = active ?? -1;
    if (e.key === "ArrowRight") setActive(Math.min(data.length - 1, cur + 1));
    else if (e.key === "ArrowLeft") setActive(Math.max(0, cur < 0 ? data.length - 1 : cur - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(data.length - 1);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };
  const d = active != null ? data[active] : undefined;
  const cx = (i: number) => left + band * i + band / 2;
  const flip = active != null && cx(active) > width * 0.6;

  return (
    <div
      ref={ref}
      className={cn("yunui-metric", className)}
      data-yunui="column-chart"
      role="group"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKey}
      onBlur={() => setActive(null)}
      style={{ height, position: "relative", outline: "none" }}
    >
      <svg width={width} height={height} role="img" aria-label={ariaLabel} style={{ display: "block", overflow: "visible" }}>
        <g transform={`translate(${left},${M.top})`}>
          {ticks.map((t, i) => (
            <g key={t}>
              <line x1={0} x2={plotW} y1={y(t)} y2={y(t)} stroke={i === 0 ? "var(--chart-axis)" : "var(--chart-grid)"} shapeRendering="crispEdges" />
              <text x={-8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--chart-ink)" style={{ fontVariantNumeric: "tabular-nums" }}>
                {labels[i]}
              </text>
            </g>
          ))}
          {data.map((p, i) => {
            const h = Math.max(p.value > 0 ? 1 : 0, (p.value / top) * plotH);
            const x = band * i + (band - bw) / 2;
            const r = Math.min(4, bw / 2, h);
            // rounded at the data end (top), square at the baseline
            const path = h > 0 ? `M${x},${plotH} V${plotH - h + r} Q${x},${plotH - h} ${x + r},${plotH - h} H${x + bw - r} Q${x + bw},${plotH - h} ${x + bw},${plotH - h + r} V${plotH} Z` : "";
            return (
              <g key={p.id} className="yunui-column-bar" opacity={active == null || active === i ? 1 : 0.55}>
                {path && <path d={path} fill={color} />}
                {i % k === 0 && (
                  <text x={band * i + band / 2} y={plotH + 15} textAnchor="middle" fontSize={11} fill="var(--chart-ink)" style={{ fontVariantNumeric: "tabular-nums" }}>
                    {p.label}
                  </text>
                )}
              </g>
            );
          })}
          {maxIdx >= 0 && max > 0 && !markers?.some((m) => m.id === data[maxIdx]!.id) && (
            <text x={band * maxIdx + band / 2} y={y(max) - 5} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--text-primary, currentColor)">
              {formatValue(max)}
            </text>
          )}
          {markers?.map((m) => {
            const i = data.findIndex((p) => p.id === m.id);
            if (i < 0) return null;
            return (
              <g key={m.id} data-marker={m.id}>
                <line x1={band * i + band / 2} x2={band * i + band / 2} y1={-4} y2={plotH} stroke="var(--chart-marker)" shapeRendering="crispEdges" />
                <text x={band * i + band / 2 + 4} y={-3} fontSize={10} fill="var(--chart-ink)">
                  {m.label}
                </text>
              </g>
            );
          })}
          <rect x={0} y={0} width={plotW} height={plotH} fill="transparent" onPointerMove={onMove} onPointerLeave={() => setActive(null)} data-testid="column-overlay" />
        </g>
      </svg>
      {d && active != null && (
        <div className="yunui-metric-tip" role="presentation" style={{ top: 0, [flip ? "right" : "left"]: flip ? width - cx(active) + 10 : cx(active) + 10 }} data-yunui="column-tooltip">
          <div className="yunui-metric-tip-head">{d.title ?? d.label}</div>
          <div className="yunui-metric-tip-row">
            <span className="yunui-metric-key" style={{ background: color, width: 8, height: 8, borderRadius: 2 }} aria-hidden />
            <span className="yunui-metric-tip-value">{formatValue(d.value)}</span>
            {unit && <span className="yunui-metric-tip-label">{unit}</span>}
          </div>
        </div>
      )}
      <p id={`${uid}-d`} className="yunui-metric-sr" aria-live="polite">
        {d ? `${d.title ?? d.label}: ${formatValue(d.value)}${unit ? ` ${unit}` : ""}` : ""}
      </p>
    </div>
  );
}
