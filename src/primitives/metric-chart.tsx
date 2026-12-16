"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";
import { compact, ema, isNum, linearTicks, lineRuns, logTicks, lowerBound, makeYScale, nearestIndex, niceMax, timeTicks, type XY } from "../lib/chart-math";
import { monotonePath } from "../lib/monotone-path";
import { Modal } from "./modal/Modal";
import { useMetricGroup } from "./metric-group";

// =====================================================
// METRIC CHART
// The analytics line chart: one calm surface for live and recorded metrics.
//  - A synchronized crosshair and tooltip across every chart inside a <MetricChartGroup>
//    (hover one panel and each panel reads the same moment), and a shared drag-to-zoom window.
//  - One tooltip listing every series at that moment, sorted, values first, keyed with line swatches.
//  - Legend: hover to highlight a series and dim the rest, click to isolate, shift-click to hide.
//  - Optional EMA smoothing with the raw series faint behind, log value axis, min/max band,
//    threshold bands, event markers (a restart is a line, never a bridge), expand to full view.
//  - Missing data is a gap. A line is never drawn across null values or a gap wider than `maxGap`.
// Pure SVG, no chart library. Colors come from the --chart-* tokens (validated palette).
// =====================================================

export interface MetricPoint {
  /** Numeric x (epoch milliseconds for time charts). */
  x: number;
  /** null / undefined / non-finite values are gaps, never zeroes. */
  values: Readonly<Record<string, number | null | undefined>>;
}

export interface MetricSeries {
  key: string;
  label: string;
  /** CSS color. Defaults to the next --chart-N slot in series order. */
  color?: string;
  /** De-emphasis: gray, thinner (context series; one hue + gray is the emphasis form). */
  muted?: boolean;
  dashed?: boolean;
  /** Keys of values holding the min / max of the samples a row aggregates: drawn as a faint band. */
  band?: { lo: string; hi: string };
  /** Opt out of EMA smoothing (counts, steps). */
  raw?: boolean;
}

export interface MetricMarker {
  x: number;
  label: string;
  kind?: "restart" | "away" | "switch" | "event";
}

export interface MetricBand {
  /** Y-range of the band, in value units. */
  from: number;
  to: number;
  tone: "warning" | "error" | "info";
  label?: string;
}

export interface MetricChartLabels {
  legend: string;
  reset: string;
  expand: string;
  smooth: string;
  logScale: string;
  linearScale: string;
  zoomHint: string;
  empty: string;
  collecting: (have: number, need: number) => string;
  missing: string;
  raw: string;
  noData: string;
  keyboardHint: string;
  isolateHint: string;
  zoomed: string;
  close: string;
}

const DEFAULT_LABELS: MetricChartLabels = {
  legend: "Series",
  reset: "Reset zoom",
  expand: "Expand",
  smooth: "Smoothing",
  logScale: "Log scale",
  linearScale: "Linear scale",
  zoomHint: "Drag to zoom, double-click to reset",
  empty: "No data",
  collecting: (have, need) => `Collecting samples (${have}/${need})`,
  missing: "—",
  raw: "raw",
  noData: "No data at this time",
  keyboardHint: "Use left and right arrow keys, Home or End to read values; Escape clears.",
  isolateHint: "Click to isolate, Shift-click to hide",
  zoomed: "Zoomed",
  close: "Close",
};

export interface MetricChartProps {
  data: readonly MetricPoint[];
  series: readonly MetricSeries[];
  ariaLabel: string;
  height?: number;
  /** Axis tick labels. */
  formatX?: (x: number) => string;
  /** Tooltip header (defaults to formatX). */
  formatXFull?: (x: number) => string;
  formatY?: (y: number) => string;
  /** Break a line where two neighbouring samples are further apart than this (x units). */
  maxGap?: number;
  /** Fixed x window `[min, max]` (a live chart). */
  xDomain?: readonly [number, number];
  /** Slide the drawn series with the clock between samples (needs `xDomain` = the live window). */
  live?: boolean;
  /** Explicit absolute x ticks; default are round times. */
  xTicks?: readonly number[];
  /** Hold the value axis at least this high (a host with hysteresis passes its stable maximum). */
  yMax?: number;
  /** Controlled value-axis scale and its change callback. Without them the tool keeps its own state. */
  scale?: "linear" | "log";
  onScaleChange?: (scale: "linear" | "log") => void;
  /** EMA weight of the history in [0, 1). The toolbar toggles between 0 and this value when `tools.smooth`. */
  smoothing?: number;
  /** Start with smoothing on. */
  smoothed?: boolean;
  markers?: readonly MetricMarker[];
  bands?: readonly MetricBand[];
  tools?: { smooth?: boolean; log?: boolean; expand?: boolean };
  /** Title of the expanded view (defaults to ariaLabel). */
  expandTitle?: string;
  /** Wash under the line. Default: on when exactly one series is shown. */
  area?: boolean;
  /** Below this many samples draw dots only and say so. */
  minSamples?: number;
  /** Show the legend (default: when there are two or more series). */
  showLegend?: boolean;
  labels?: Partial<MetricChartLabels>;
  className?: string;
}

// ---------------------------------------------------------------- helpers

const SLOTS = 8;
const colorOf = (s: MetricSeries, i: number) => s.color ?? (s.muted ? "var(--chart-muted)" : `var(--chart-${(i % SLOTS) + 1})`);
const BAND_COLOR: Record<MetricBand["tone"], string> = { warning: "var(--warning)", error: "var(--error)", info: "var(--info)" };
const MIN_ZOOM_PX = 8;

/** The short line swatch that keys a series in the legend and the tooltip (a dash pattern for a dashed series). */
const keyStyle = (color: string, dashed?: boolean, muted?: boolean) => ({
  height: muted ? 2 : 3,
  background: dashed ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)` : color,
});

const defaultFormat = (v: number) => compact(v);

/** Hold `value` still while `frozen` (so a tooltip never reads numbers that move under the pointer). */
function useFrozen<T>(value: T, frozen: boolean): T {
  const held = useRef(value);
  if (!frozen) held.current = value;
  return held.current;
}

function useWidth(ref: React.RefObject<HTMLElement | null>): number {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const next = Math.floor(el.getBoundingClientRect().width);
      if (next > 0) setW((c) => (c === next ? c : next));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

const reduced = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------------------------------------------------------------- the chart

interface Row {
  key: string;
  label: string;
  color: string;
  value: number | null;
  raw: number | null;
  muted: boolean;
  dashed: boolean;
}

/** The analytics line chart (see the file header). */
export function MetricChart(props: MetricChartProps) {
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const [expanded, setExpanded] = useState(false);
  const tools = props.tools ?? {};
  const body = <MetricChartBody {...props} labels={labels} onExpand={tools.expand ? () => setExpanded(true) : undefined} />;
  return (
    <>
      {body}
      {expanded && (
        <Modal isOpen onClose={() => setExpanded(false)} title={props.expandTitle ?? props.ariaLabel} size="6xl">
          <MetricChartBody
            {...props}
            labels={labels}
            height={Math.max(320, Math.min(560, typeof window === "undefined" ? 420 : Math.round(window.innerHeight * 0.55)))}
            tools={{ ...tools, expand: false }}
            expandedView
          />
        </Modal>
      )}
    </>
  );
}

function MetricChartBody({
  data,
  series,
  ariaLabel,
  height = 180,
  formatX = (x) => String(x),
  formatXFull,
  formatY = defaultFormat,
  maxGap,
  xDomain,
  live = false,
  xTicks,
  yMax,
  scale: scaleProp,
  onScaleChange,
  smoothing = 0.6,
  smoothed = false,
  markers,
  bands,
  tools,
  area,
  minSamples = 0,
  showLegend,
  labels,
  className,
  onExpand,
  expandedView = false,
}: MetricChartProps & { labels: MetricChartLabels; onExpand?: () => void; expandedView?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const group = useMetricGroup();
  const boxRef = useRef<HTMLDivElement>(null);
  const width = useWidth(boxRef) || 640;

  const [ownHover, setOwnHover] = useState<number | null>(null);
  const [ownZoom, setOwnZoom] = useState<readonly [number, number] | null>(null);
  const hoverX = group ? group.hoverX : ownHover;
  const setHoverX = group ? group.setHoverX : setOwnHover;
  const zoom = group ? group.zoom : ownZoom;
  const setZoom = group ? group.setZoom : setOwnZoom;

  const [ownScale, setOwnScale] = useState<"linear" | "log">("linear");
  const scaleKind = scaleProp ?? ownScale;
  const [smoothOn, setSmoothOn] = useState(smoothed);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const [isolated, setIsolated] = useState<string | null>(null);
  const [legendHover, setLegendHover] = useState<string | null>(null);
  const [pointerKey, setPointerKey] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ a: number; b: number } | null>(null);
  const dragRef = useRef<{ a: number; id: number } | null>(null);

  // While any chart of the group is being read, this one holds still.
  const frozen = hoverX != null;
  const dataF = useFrozen(data, frozen);
  const domainF = useFrozen(xDomain, frozen);
  const yMaxF = useFrozen(yMax, frozen);
  const zoomed = zoom != null;

  const defs = useMemo(() => {
    const seen = new Set<string>();
    return series.filter((s) => s.key && !seen.has(s.key) && (seen.add(s.key), true));
  }, [series]);
  const shown = useMemo(() => defs.filter((s) => (isolated ? s.key === isolated : !hidden.has(s.key))), [defs, hidden, isolated]);
  const smoothW = smoothOn ? smoothing : 0;

  // ---- data: sorted, deduplicated, smoothed
  const pts = useMemo(() => {
    const a = dataF.filter((p) => isNum(p.x)).slice();
    a.sort((p, q) => p.x - q.x);
    const out: MetricPoint[] = [];
    for (const p of a) {
      if (out.length && out[out.length - 1]!.x === p.x) out[out.length - 1] = p;
      else out.push(p);
    }
    return out;
  }, [dataF]);
  const xs = useMemo(() => pts.map((p) => p.x), [pts]);
  const cols = useMemo(() => {
    const raw: Record<string, (number | null)[]> = {};
    const sm: Record<string, (number | null)[]> = {};
    for (const s of defs) {
      const v = pts.map((p) => (isNum(p.values[s.key]) ? (p.values[s.key] as number) : null));
      raw[s.key] = v;
      sm[s.key] = smoothW > 0 && !s.raw ? ema(v, smoothW) : v;
    }
    return { raw, sm };
  }, [defs, pts, smoothW]);

  // A host's maxGap is a floor: rows that stand for several samples are further apart than the raw interval, and
  // a line must not fall apart into dots because of that. A real outage is far wider than 2.5 typical steps.
  const stepMs = useMemo(() => {
    if (xs.length < 3) return 0;
    const d: number[] = [];
    for (let i = 1; i < xs.length; i++) d.push(xs[i]! - xs[i - 1]!);
    d.sort((a, b) => a - b);
    return d[d.length >> 1]!;
  }, [xs]);
  const gapLimit = maxGap == null ? undefined : Math.max(maxGap, stepMs * 2.5);

  // ---- x domain
  const newestAt = xs.length ? xs[xs.length - 1]! : 0;
  const base = zoom ?? domainF ?? (xs.length ? ([xs[0]!, xs[xs.length - 1]!] as const) : ([0, 1] as const));
  const x0 = base[0];
  const x1 = base[1] > base[0] ? base[1] : base[0] + 1;
  const span = x1 - x0;
  const sliding = live && !zoomed && !!domainF;

  // ---- y domain over the visible window
  const i0 = Math.max(0, lowerBound(xs, x0) - 1);
  const i1 = Math.min(xs.length, lowerBound(xs, x1 + 1) + 1);
  let dataMax = 0;
  let dataMinPos = Infinity;
  let any = 0;
  for (const s of shown) {
    const col = cols.sm[s.key]!;
    const hi = s.band ? pts.map((p) => p.values[s.band!.hi]) : null;
    for (let i = i0; i < i1; i++) {
      const vs = [col[i], hi ? hi[i] : null];
      for (const v of vs) {
        if (!isNum(v)) continue;
        any++;
        if (v > dataMax) dataMax = v;
        if (v > 0 && v < dataMinPos) dataMinPos = v;
      }
      const r = cols.raw[s.key]![i];
      if (isNum(r) && r > dataMax && smoothW === 0) dataMax = r;
    }
  }
  for (const s of shown) {
    // the faint raw line must fit, too
    if (smoothW > 0 && !s.raw) for (let i = i0; i < i1; i++) {
      const r = cols.raw[s.key]![i];
      if (isNum(r) && r > dataMax) dataMax = r;
    }
  }
  const useLog = scaleKind === "log" && isFinite(dataMinPos);
  const yTopLin = Math.max(zoomed ? 0 : (yMaxF ?? 0), niceMax(dataMax * 1.04 || 1));
  let yTop = yTopLin;
  let yMin = 0;
  let yTicks: number[];
  if (useLog) {
    const topTicks = logTicks(1e-6, Math.max(dataMax * 1.2, 2), 100);
    yTop = topTicks.find((t) => t >= dataMax) ?? niceMax(dataMax);
    const lowTicks = logTicks(1e-6, dataMinPos, 100);
    yMin = [...lowTicks].reverse().find((t) => t <= dataMinPos) ?? dataMinPos / 2;
    if (yTop <= yMin * 1.5) yTop = yMin * 10;
    yTicks = logTicks(yMin, yTop, Math.max(2, Math.floor((height - 30) / 34)));
  } else {
    yTicks = linearTicks(0, yTop, Math.max(2, Math.min(4, Math.floor((height - 30) / 36))));
  }
  const yLabels = yTicks.map(formatY);
  const left = Math.max(28, Math.ceil(Math.max(...yLabels.map((l) => l.length), 1) * 6.4) + 12);
  const M = { top: 8, right: 10, bottom: 22, left };
  const plotW = Math.max(40, width - M.left - M.right);
  const plotH = Math.max(40, height - M.top - M.bottom);
  const xPx = (x: number) => ((x - x0) / span) * plotW;
  const yScale = makeYScale(useLog ? "log" : "linear", yMin, yTop, 0, plotH);
  const slideNow = useRef(0);

  // ---- live slide: the data layer follows the clock between samples (no React render per frame)
  useLayoutEffect(() => {
    const root = boxRef.current;
    if (!root) return;
    // One CSS variable moves the data layer and the time labels (yunui.css); nothing re-renders per frame.
    const apply = (px: number) => {
      slideNow.current = px;
      root.style.setProperty("--live-shift", px.toFixed(2));
    };
    if (!sliding || frozen || reduced() || !newestAt) {
      if (!frozen) apply(0);
      return;
    }
    let id = 0;
    const frame = () => {
      const px = Math.min(plotW, Math.max(0, ((Date.now() - newestAt) / span) * plotW));
      apply(px);
      id = requestAnimationFrame(frame);
    };
    frame();
    return () => cancelAnimationFrame(id);
  }, [sliding, frozen, newestAt, span, plotW]);

  // ---- geometry of the static layer
  const toXY = useCallback((x: number, y: number): XY => ({ x: xPx(x), y: yScale(y) }), [x0, span, plotW, plotH, useLog, yMin, yTop]); // eslint-disable-line react-hooks/exhaustive-deps
  const focusKey = legendHover ?? pointerKey;
  const wantArea = area ?? shown.length === 1;
  const collecting = minSamples > 0 && pts.filter((p) => shown.some((s) => isNum(p.values[s.key]))).length < minSamples;

  const layer = useMemo(() => {
    const out: ReactNode[] = [];
    shown.forEach((s) => {
      const idx = defs.indexOf(s);
      const color = colorOf(s, idx);
      const dim = focusKey != null && focusKey !== s.key ? 0.28 : 1;
      const clean = (arr: (number | null)[]) => (useLog ? arr.map((v) => (isNum(v) && v > 0 ? v : null)) : arr);
      const smooth = clean(cols.sm[s.key]!);
      const raw = clean(cols.raw[s.key]!);
      const runs = lineRuns(xs, smooth, gapLimit, toXY);
      const rawRuns = smoothW > 0 && !s.raw ? lineRuns(xs, raw, gapLimit, toXY) : null;
      if (collecting) {
        out.push(
          <g key={s.key} opacity={dim}>
            {runs.flat().map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={2} fill={color} />
            ))}
          </g>,
        );
        return;
      }
      if (s.band) {
        const lo = clean(pts.map((p) => (isNum(p.values[s.band!.lo]) ? (p.values[s.band!.lo] as number) : null)));
        const hi = clean(pts.map((p) => (isNum(p.values[s.band!.hi]) ? (p.values[s.band!.hi] as number) : null)));
        const hiRuns = lineRuns(xs, hi, gapLimit, toXY);
        const loRuns = lineRuns(xs, lo, gapLimit, toXY);
        hiRuns.forEach((hr, k) => {
          const lr = loRuns[k];
          if (!lr || hr.length < 2 || hr.length !== lr.length) return;
          const d = `${monotonePath(hr)} L${lr[lr.length - 1]!.x.toFixed(2)},${lr[lr.length - 1]!.y.toFixed(2)} ${monotonePath([...lr].reverse()).replace(/^M/, "L")} Z`;
          out.push(<path key={`${s.key}-band-${k}`} d={d} fill={color} opacity={0.12 * dim} stroke="none" />);
        });
      }
      if (wantArea && !s.band) {
        runs.forEach((r, k) => {
          if (r.length < 2) return;
          const d = `${monotonePath(r)} L${r[r.length - 1]!.x.toFixed(2)},${plotH} L${r[0]!.x.toFixed(2)},${plotH} Z`;
          out.push(<path key={`${s.key}-area-${k}`} d={d} fill={`url(#${uid}-a-${idx})`} stroke="none" opacity={dim} />);
        });
      }
      rawRuns?.forEach((r, k) => {
        if (r.length < 2) return;
        out.push(<path key={`${s.key}-raw-${k}`} d={monotonePath(r)} fill="none" stroke={color} strokeWidth={1} opacity={0.22 * dim} strokeLinejoin="round" strokeLinecap="round" />);
      });
      runs.forEach((r, k) => {
        if (r.length === 1) {
          out.push(<circle key={`${s.key}-pt-${k}`} cx={r[0]!.x} cy={r[0]!.y} r={2.5} fill={color} opacity={dim} />);
          return;
        }
        out.push(
          <path
            key={`${s.key}-${k}`}
            d={monotonePath(r)}
            fill="none"
            stroke={color}
            strokeWidth={s.muted ? 1.5 : 2}
            strokeDasharray={s.dashed ? "5 4" : undefined}
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity={dim}
          />,
        );
      });
    });
    return out;
  }, [shown, defs, cols, xs, pts, gapLimit, toXY, smoothW, focusKey, useLog, wantArea, plotH, uid, collecting]);

  // ---- x ticks (absolute round times), kept off both edges
  const ticks = useMemo(() => {
    const raw = xTicks ?? timeTicks(x0, x1, Math.max(2, Math.floor(plotW / 110)));
    return raw.filter((t) => t >= x0 && t <= x1).filter((t) => xPx(t) > 22 && xPx(t) < plotW - 22);
  }, [xTicks, x0, x1, plotW]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---- hover
  const hoverIdx = hoverX != null && xs.length ? nearestIndex(xs, hoverX) : -1;
  const median = useMemo(() => {
    if (xs.length < 3) return Infinity;
    const d: number[] = [];
    for (let i = 1; i < xs.length; i++) d.push(xs[i]! - xs[i - 1]!);
    d.sort((a, b) => a - b);
    return d[d.length >> 1]!;
  }, [xs]);
  const hoverValid = hoverIdx >= 0 && Math.abs(xs[hoverIdx]! - (hoverX ?? 0)) <= Math.max(maxGap ?? 0, median * 3, span / 40) && xs[hoverIdx]! >= x0 && xs[hoverIdx]! <= x1;
  const hx = hoverValid ? xPx(xs[hoverIdx]!) - slideNow.current : null;

  const rows: Row[] = useMemo(() => {
    if (!hoverValid) return [];
    const r: Row[] = shown.map((s) => ({
      key: s.key,
      label: s.label,
      color: colorOf(s, defs.indexOf(s)),
      value: cols.sm[s.key]![hoverIdx] ?? null,
      raw: cols.raw[s.key]![hoverIdx] ?? null,
      muted: !!s.muted,
      dashed: !!s.dashed,
    }));
    r.sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity));
    return r;
  }, [hoverValid, shown, defs, cols, hoverIdx]);

  const nearestMarker = hoverValid ? markers?.find((m) => Math.abs(xPx(m.x) - xPx(xs[hoverIdx]!)) <= 6) : undefined;

  const svgRef = useRef<SVGSVGElement>(null);
  const timeAt = (clientX: number) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return x0;
    const px = clientX - rect.left - M.left + slideNow.current;
    return x0 + (Math.min(plotW, Math.max(0, px)) / plotW) * span;
  };
  const onMove = (e: ReactPointerEvent<SVGRectElement>) => {
    if (dragRef.current) {
      setDrag({ a: dragRef.current.a, b: timeAt(e.clientX) });
      return;
    }
    const t = timeAt(e.clientX);
    setHoverX(t);
    // the series nearest the pointer's height wins the emphasis
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect && shown.length > 1) {
      const i = nearestIndex(xs, t);
      const py = e.clientY - rect.top - M.top;
      let best: string | null = null;
      let bestD = 22;
      for (const s of shown) {
        const v = cols.sm[s.key]![i];
        if (!isNum(v) || (useLog && v <= 0)) continue;
        const dy = Math.abs(yScale(v) - py);
        if (dy < bestD) {
          bestD = dy;
          best = s.key;
        }
      }
      setPointerKey(best);
    }
  };
  const onDown = (e: ReactPointerEvent<SVGRectElement>) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const t = timeAt(e.clientX);
    dragRef.current = { a: t, id: e.pointerId };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onUp = (e: ReactPointerEvent<SVGRectElement>) => {
    const d = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!d) return;
    const t = timeAt(e.clientX);
    if (Math.abs(((t - d.a) / span) * plotW) >= MIN_ZOOM_PX) setZoom([Math.min(d.a, t), Math.max(d.a, t)]);
  };
  const leave = () => {
    if (dragRef.current) return;
    setHoverX(null);
    setPointerKey(null);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!xs.length) return;
    const cur = hoverIdx >= 0 ? hoverIdx : xs.length - 1;
    let next = cur;
    if (e.key === "ArrowLeft") next = Math.max(0, cur - 1);
    else if (e.key === "ArrowRight") next = Math.min(xs.length - 1, cur + 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = xs.length - 1;
    else if (e.key === "Escape") {
      setHoverX(null);
      return;
    } else return;
    e.preventDefault();
    setHoverX(xs[next]!);
  };

  const toggleLegend = (key: string, additive: boolean) => {
    if (additive) {
      setIsolated(null);
      setHidden((h) => {
        const n = new Set(h);
        if (n.has(key)) n.delete(key);
        else if (defs.length - n.size > 1) n.add(key);
        return n;
      });
    } else {
      setHidden(new Set());
      setIsolated((cur) => (cur === key ? null : key));
    }
  };

  const hasLegend = showLegend ?? defs.length > 1;
  const hasTools = !!(tools?.smooth || tools?.log || onExpand || zoomed);
  const empty = !any;
  const fmtFull = formatXFull ?? formatX;
  const flip = hx != null && hx > plotW * 0.55;
  const hoverLabel = hoverValid ? `${fmtFull(xs[hoverIdx]!)}: ${rows.map((r) => `${r.label} ${r.value == null ? labels.missing : formatY(r.value)}`).join(", ")}` : "";

  return (
    <div className={cn("yunui-metric", className)} data-yunui="metric-chart" data-live={sliding || undefined} ref={boxRef}>
      {(hasLegend || hasTools) && (
        <div className="yunui-metric-head">
          {hasLegend ? (
            <ul className="yunui-metric-legend" aria-label={labels.legend}>
              {defs.map((s, i) => {
                const off = isolated ? isolated !== s.key : hidden.has(s.key);
                return (
                  <li key={s.key}>
                    <button
                      type="button"
                      className="yunui-metric-legend-item"
                      aria-pressed={!off}
                      title={labels.isolateHint}
                      data-off={off || undefined}
                      onPointerEnter={() => setLegendHover(s.key)}
                      onPointerLeave={() => setLegendHover(null)}
                      onFocus={() => setLegendHover(s.key)}
                      onBlur={() => setLegendHover(null)}
                      onClick={(e) => toggleLegend(s.key, e.shiftKey || e.altKey || e.metaKey)}
                    >
                      <span className="yunui-metric-key" style={keyStyle(colorOf(s, i), s.dashed, s.muted)} aria-hidden />
                      {s.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <span />
          )}
          {hasTools && (
            <div className="yunui-metric-tools" role="toolbar" aria-label={ariaLabel}>
              {zoomed && (
                <button type="button" className="yunui-metric-tool yunui-metric-tool-text" onClick={() => setZoom(null)}>
                  {labels.reset}
                </button>
              )}
              {tools?.smooth && (
                <button type="button" className="yunui-metric-tool" aria-pressed={smoothOn} aria-label={labels.smooth} title={labels.smooth} onClick={() => setSmoothOn((v) => !v)}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                    <path d="M1.5 9c1.2-3 2.3 1 3.5-2s2.3 1 3.5-2 2.3 1 3.5-1 1.5 0 2.5-1" opacity=".4" />
                    <path d="M1.5 11c3-4 5.5 0 7-3s4 1 6-3" />
                  </svg>
                </button>
              )}
              {tools?.log && (
                <button
                  type="button"
                  className="yunui-metric-tool yunui-metric-tool-text"
                  aria-pressed={scaleKind === "log"}
                  aria-label={scaleKind === "log" ? labels.linearScale : labels.logScale}
                  title={scaleKind === "log" ? labels.linearScale : labels.logScale}
                  onClick={() => {
                    const next = scaleKind === "log" ? "linear" : "log";
                    onScaleChange ? onScaleChange(next) : setOwnScale(next);
                  }}
                >
                  log
                </button>
              )}
              {onExpand && (
                <button type="button" className="yunui-metric-tool" aria-label={labels.expand} title={labels.expand} onClick={onExpand}>
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5l-4.5 4.5M2.5 13.5 7 9" />
                  </svg>
                </button>
              )}
            </div>
          )}
        </div>
      )}
      <div
        className="yunui-metric-plot"
        style={{ height, touchAction: "pan-y" }}
        role="group"
        aria-label={ariaLabel}
        aria-describedby={`${uid}-hint`}
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => hoverX != null && setHoverX(null)}
        data-testid="metric-plot"
      >
        <svg ref={svgRef} width={width} height={height} role="img" aria-label={ariaLabel} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <clipPath id={`${uid}-c`}>
              <rect x={0} y={-5} width={plotW + 6} height={plotH + 10} />
            </clipPath>
            <clipPath id={`${uid}-cx`}>
              <rect x={0} y={plotH} width={plotW} height={M.bottom} />
            </clipPath>
            {defs.map((s, i) => (
              <linearGradient key={s.key} id={`${uid}-a-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={colorOf(s, i)} stopOpacity="0.16" />
                <stop offset="1" stopColor={colorOf(s, i)} stopOpacity="0.02" />
              </linearGradient>
            ))}
          </defs>
          <g transform={`translate(${M.left},${M.top})`}>
            {bands?.map((b, i) => {
              const ya = Math.max(0, Math.min(plotH, yScale(Math.max(b.from, b.to))));
              const yb = Math.max(0, Math.min(plotH, yScale(Math.min(b.from, b.to))));
              if (yb - ya < 0.5) return null;
              return (
                <g key={i} data-band={b.tone}>
                  <rect x={0} y={ya} width={plotW} height={yb - ya} fill={BAND_COLOR[b.tone]} opacity={0.09} />
                  {b.label && yb - ya > 12 && (
                    <text x={plotW - 4} y={ya + 11} textAnchor="end" fontSize={10} fill="var(--chart-ink)" opacity={0.8}>
                      {b.label}
                    </text>
                  )}
                </g>
              );
            })}
            {yTicks.map((t, i) => (
              <g key={t}>
                <line x1={0} x2={plotW} y1={yScale(t)} y2={yScale(t)} stroke={i === 0 ? "var(--chart-axis)" : "var(--chart-grid)"} strokeWidth={1} shapeRendering="crispEdges" />
                <text x={-8} y={yScale(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="var(--chart-ink)" style={{ fontVariantNumeric: "tabular-nums" }} data-axis="y">
                  {yLabels[i]}
                </text>
              </g>
            ))}
            <g clipPath={`url(#${uid}-cx)`}>
              <g data-live-axis>
                {ticks.map((t) => (
                  <text key={t} x={xPx(t)} y={plotH + 15} textAnchor="middle" fontSize={11} fill="var(--chart-ink)" style={{ fontVariantNumeric: "tabular-nums" }} data-axis="x">
                    {formatX(t)}
                  </text>
                ))}
              </g>
            </g>
            <g clipPath={`url(#${uid}-c)`}>
              <g data-live-layer>
                {markers?.map((m, i) =>
                  m.x >= x0 && m.x <= x1 ? (
                    <g key={`m${i}`} data-marker={m.kind ?? "event"}>
                      <line x1={xPx(m.x)} x2={xPx(m.x)} y1={0} y2={plotH} stroke="var(--chart-marker)" strokeWidth={1} shapeRendering="crispEdges" />
                      <circle cx={xPx(m.x)} cy={3} r={2.5} fill="var(--chart-marker)" />
                    </g>
                  ) : null,
                )}
                {layer}
                {!hoverValid &&
                  !collecting &&
                  shown.map((s) => {
                    // the end dot: the newest value of each series, ringed in the surface color
                    const col = cols.sm[s.key]!;
                    for (let i = col.length - 1; i >= 0; i--) {
                      const v = col[i];
                      if (isNum(v) && (!useLog || v > 0)) {
                        if (xs[i]! < x0 || xs[i]! > x1) return null;
                        if (gapLimit != null && xs[xs.length - 1]! - xs[i]! > gapLimit) return null;
                        const dim = focusKey != null && focusKey !== s.key ? 0.28 : 1;
                        return <circle key={s.key} cx={xPx(xs[i]!)} cy={yScale(v)} r={4} fill={colorOf(s, defs.indexOf(s))} stroke="var(--chart-surface)" strokeWidth={2} opacity={dim} />;
                      }
                    }
                    return null;
                  })}
              </g>
            </g>
            {hx != null && (
              <g pointerEvents="none" data-crosshair>
                <line x1={hx} x2={hx} y1={0} y2={plotH} stroke="var(--chart-ink)" strokeOpacity={0.45} strokeWidth={1} shapeRendering="crispEdges" />
                {shown.map((s) => {
                  const v = cols.sm[s.key]![hoverIdx];
                  if (!isNum(v) || (useLog && v <= 0)) return null;
                  const dim = focusKey != null && focusKey !== s.key ? 0.4 : 1;
                  return <circle key={s.key} cx={hx} cy={yScale(v)} r={4} fill={colorOf(s, defs.indexOf(s))} stroke="var(--chart-surface)" strokeWidth={2} opacity={dim} />;
                })}
              </g>
            )}
            {drag && (
              <rect
                x={Math.min(xPx(drag.a), xPx(drag.b)) - slideNow.current}
                width={Math.abs(xPx(drag.b) - xPx(drag.a))}
                y={0}
                height={plotH}
                fill="var(--chart-ink)"
                opacity={0.1}
                pointerEvents="none"
                data-zoom-selection
              />
            )}
            <rect
              x={0}
              y={0}
              width={plotW}
              height={plotH}
              fill="transparent"
              style={{ cursor: "crosshair" }}
              onPointerMove={onMove}
              onPointerDown={onDown}
              onPointerUp={onUp}
              onPointerLeave={leave}
              onPointerCancel={() => {
                dragRef.current = null;
                setDrag(null);
                leave();
              }}
              onDoubleClick={() => zoomed && setZoom(null)}
              data-testid="metric-overlay"
            />
          </g>
        </svg>
        {empty && (
          <div className="yunui-metric-empty" style={{ left: M.left, right: M.right, top: M.top, height: plotH }}>
            <span>{labels.empty}</span>
          </div>
        )}
        {!empty && collecting && (
          <div className="yunui-metric-empty" style={{ left: M.left, right: M.right, top: M.top, height: plotH }}>
            <span>{labels.collecting(pts.filter((p) => shown.some((s) => isNum(p.values[s.key]))).length, minSamples)}</span>
          </div>
        )}
        {hx != null && (
          <div className="yunui-metric-tip" role="presentation" style={{ top: M.top + 4, [flip ? "right" : "left"]: flip ? width - (M.left + hx) + 12 : M.left + hx + 12 }} data-yunui="metric-tooltip">
            <div className="yunui-metric-tip-head">{fmtFull(xs[hoverIdx]!)}</div>
            {rows.map((r) => (
              <div key={r.key} className="yunui-metric-tip-row" data-focus={focusKey === r.key || undefined}>
                <span className="yunui-metric-key" style={keyStyle(r.color, r.dashed, r.muted)} aria-hidden />
                <span className="yunui-metric-tip-value">{r.value == null ? labels.missing : formatY(r.value)}</span>
                <span className="yunui-metric-tip-label">{r.label}</span>
                {smoothW > 0 && r.raw != null && r.value != null && Math.abs(r.raw - r.value) > 1e-9 && (
                  <span className="yunui-metric-tip-raw">
                    {labels.raw} {formatY(r.raw)}
                  </span>
                )}
              </div>
            ))}
            {nearestMarker && <div className="yunui-metric-tip-marker">{nearestMarker.label}</div>}
          </div>
        )}
      </div>
      <p id={`${uid}-hint`} className="yunui-metric-sr">
        {labels.keyboardHint} {labels.zoomHint}
      </p>
      <p className="yunui-metric-sr" aria-live="polite">
        {hoverLabel}
      </p>
      {zoomed && !expandedView && <span className="yunui-metric-sr">{labels.zoomed}</span>}
    </div>
  );
}
