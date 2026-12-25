"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "../lib/cn";
import { monotonePath } from "../lib/monotone-path";
import { thinRun } from "../lib/chart-math";
import { useSteady } from "../lib/unchanged";
import { axisText, ChartEmpty, ChartLegend, ChartTooltip, consumeKey, GridLine, Swatch, TONE_VAR, tooltipSide } from "./chart-parts";

export type TimeSeriesTone = "accent" | "info" | "success" | "warning" | "error" | "neutral";

export interface TimeSeriesPoint {
  /** Numeric domain value (for example a timestamp in epoch milliseconds). */
  x: number;
  /** Missing, null, undefined, NaN and infinities are gaps, never zeroes. */
  values: Readonly<Record<string, number | null | undefined>>;
}

export interface TimeSeriesDefinition {
  /** Stable key that selects the corresponding value in each point. */
  key: string;
  label: string;
  tone?: TimeSeriesTone;
  /** Explicit CSS color override for this series. */
  color?: string;
  dashed?: boolean;
}

export interface TimeSeriesChartProps {
  data: readonly TimeSeriesPoint[];
  series: readonly TimeSeriesDefinition[];
  ariaLabel: string;
  emptyLabel?: string;
  unavailableLabel?: string;
  hiddenLabel?: string;
  missingValueLabel?: string;
  legendLabel?: string;
  keyboardHint?: string;
  height?: number;
  formatX?: (value: number) => string;
  formatY?: (value: number) => string;
  /** Break a line when adjacent sorted x values differ by more than this value. */
  maxGap?: number;
  /** Controlled selection; without `onActiveXChange`, a supplied value is read-only. */
  activeX?: number | null;
  /** Render the always-on value row under the plot (default true). Hosts that read values from the tooltip and legend turn it off. */
  showReadout?: boolean;
  onActiveXChange?: (value: number | null) => void;
  showLegend?: boolean;
  /**
   * Opt-in idle treatment (YunDesign's idle spectrum): the plot is drawn at 35% opacity with two
   * faint hairline rules at one third and two thirds of its height, so the quiet chart still reads
   * as headroom rather than as a broken or empty one. Axes, legend and keyboard behavior are unchanged.
   */
  idle?: boolean;
  /**
   * Value-axis floor. "zero" (default) starts non-negative series at 0 so noise between 19.7 and 19.8
   * renders as a flat line instead of a canyon; "auto" zooms to the data range.
   */
  baseline?: "zero" | "auto";
  /**
   * Fixed x domain `[min, max]`. By default the x axis spans the first to the newest sample, so every new
   * sample re-scales everything. A host that animates time itself (a live chart that slides with the clock)
   * passes the window instead, and points sit at positions that depend on their own time only.
   */
  xDomain?: readonly [number, number];
  /** Explicit x tick values (absolute, inside `xDomain` or the data extent); replaces the sample-snapped ticks. */
  xTicks?: readonly number[];
  /**
   * Upper bound of the value axis. The axis never ends below the data (it grows to fit), but it does not
   * shrink to the data either, so a host can hold a stable "nice" maximum and the plot stops rescaling
   * on every sample.
   */
  yMax?: number;
  /** Below this many samples the chart shows the calm idle treatment with dots only, not a jagged line. */
  minSamples?: number;
  /** Caption shown over the idle plot while fewer than `minSamples` samples exist. */
  collectingLabel?: (have: number, need: number) => string;
  className?: string;
}

const DEFAULT_HEIGHT = 252;
const DEFAULT_WIDTH = 640;
const MARGIN = { top: 8, right: 10, bottom: 22 };
const Y_TICK_COUNT = 5;
const X_TICK_COUNT = 5;

interface IndexedPoint extends TimeSeriesPoint {
  inputIndex: number;
}

interface PlotPoint {
  x: number;
  y: number;
}

interface PlotSegment {
  point?: PlotPoint;
  path?: string;
}

/**
 * Normalize finite x-values in ascending order; equal x-values are coalesced
 * with last-input-wins semantics, so `activeX` identifies a single sample.
 * Non-finite x-values are discarded. Series keys should be unique; duplicate
 * definitions keep the first definition. Values that are null/non-finite are
 * gaps, and `maxGap` splits a line only when `deltaX > maxGap`.
 */
function normalizeData(data: readonly TimeSeriesPoint[]): TimeSeriesPoint[] {
  const sorted: IndexedPoint[] = data
    .map((point, inputIndex) => ({ ...point, inputIndex }))
    .filter((point) => Number.isFinite(point.x))
    .sort((a, b) => a.x - b.x || a.inputIndex - b.inputIndex);
  const byX = new Map<number, TimeSeriesPoint>();
  for (const point of sorted) byX.set(point.x, { x: point.x, values: point.values });
  return [...byX.values()].sort((a, b) => a.x - b.x);
}

function validValue(value: number | null | undefined): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function niceStep(span: number): number {
  if (!Number.isFinite(span) || span <= 0) return 1;
  const rough = span / (Y_TICK_COUNT - 1);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const fraction = rough / magnitude;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * magnitude;
}

function makeYTicks(min: number, max: number, integerOnly = false, scale = 1): number[] {
  const span = max - min;
  // Integer-valued series never get fractional ticks: they would round to duplicate labels (1, 1, 0).
  const base = integerOnly ? Math.max(1, Math.ceil(niceStep(span))) : niceStep(span);
  const step = base * scale;
  const first = Math.ceil(min / step) * step;
  const values: number[] = [];
  for (let value = first, guard = 0; value <= max + step * 1e-8 && guard < 12; value += step, guard += 1) {
    values.push(Number(value.toPrecision(12)));
  }
  if (!values.length) values.push(min, max);
  return values;
}

function selectXTickValues(points: readonly TimeSeriesPoint[], min: number, max: number, count: number, plotWidth = Infinity, minSpacing = 0): number[] {
  if (points.length <= 1) return points.map((point) => point.x);
  if (count <= 1) return [points[Math.floor((points.length - 1) / 2)]!.x];
  const candidates = Array.from({ length: count }, (_, index) => min + (max - min) * index / (count - 1));
  const selected: number[] = [];
  for (const candidate of candidates) {
    let nearest = points[0]!.x;
    let distance = Math.abs(nearest - candidate);
    for (let index = 1; index < points.length; index += 1) {
      const next = points[index]!.x;
      const nextDistance = Math.abs(next - candidate);
      if (nextDistance < distance) {
        nearest = next;
        distance = nextDistance;
      }
    }
    if (selected.at(-1) !== nearest) selected.push(nearest);
  }
  if (minSpacing <= 0 || !Number.isFinite(plotWidth) || max <= min) return selected;
  // Snapping to the nearest sample can leave clustered ticks; thin by pixel distance, keeping the last one.
  const px = (x: number) => ((x - min) / (max - min)) * plotWidth;
  const kept: number[] = [];
  for (const x of selected) if (!kept.length || px(x) - px(kept.at(-1)!) >= minSpacing) kept.push(x);
  const last = selected.at(-1)!;
  if (kept.at(-1) !== last) {
    while (kept.length && px(last) - px(kept.at(-1)!) < minSpacing) kept.pop();
    kept.push(last);
  }
  return kept;
}

function pointForX(points: readonly TimeSeriesPoint[], x: number | null | undefined): TimeSeriesPoint | null {
  if (x == null || !points.length) return null;
  let nearest = points[0]!;
  let distance = Math.abs(nearest.x - x);
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index]!;
    const nextDistance = Math.abs(point.x - x);
    if (nextDistance < distance) {
      nearest = point;
      distance = nextDistance;
    }
  }
  return nearest;
}

// one for all: making one costs sixty times what using it does, and a chart formats hundreds of values a draw
let decimal: Intl.NumberFormat | undefined;
function formatDefault(value: number): string {
  return (decimal ??= new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })).format(value);
}

function segmentsForSeries(
  points: readonly TimeSeriesPoint[],
  definition: TimeSeriesDefinition,
  xScale: (x: number) => number,
  yScale: (y: number) => number,
  maxGap: number | undefined,
): PlotPoint[][] {
  const segments: PlotPoint[][] = [];
  let current: PlotPoint[] = [];
  let previousX: number | undefined;
  for (const point of points) {
    const value = validValue(point.values[definition.key]);
    const gap = previousX !== undefined && maxGap !== undefined && point.x - previousX > maxGap;
    if (value === undefined || gap) {
      if (current.length) segments.push(current);
      current = [];
    }
    if (value !== undefined) {
      current.push({ x: xScale(point.x), y: yScale(value) });
    }
    previousX = point.x;
  }
  if (current.length) segments.push(current);
  return segments;
}

function closestPointIndex(points: readonly TimeSeriesPoint[], value: number): number {
  let result = 0;
  let distance = Math.abs(points[0]!.x - value);
  for (let index = 1; index < points.length; index += 1) {
    const nextDistance = Math.abs(points[index]!.x - value);
    if (nextDistance < distance) {
      result = index;
      distance = nextDistance;
    }
  }
  return result;
}

/** Responsive, dependency-free multi-series time chart for arbitrary numeric x data. */
export function TimeSeriesChart({
  data,
  series,
  ariaLabel,
  emptyLabel = "No data",
  unavailableLabel = "No finite values for the visible series",
  hiddenLabel = "All series are hidden",
  missingValueLabel = "—",
  legendLabel = "series",
  keyboardHint = "Use left and right arrow keys, Home or End to inspect sample values.",
  height = DEFAULT_HEIGHT,
  formatX = formatDefault,
  formatY = formatDefault,
  maxGap,
  activeX,
  showReadout = true,
  onActiveXChange,
  showLegend = true,
  idle: idleProp = false,
  baseline = "zero",
  xDomain,
  xTicks,
  yMax,
  minSamples = 0,
  collectingLabel = (have, need) => `Collecting samples (${have}/${need})`,
  className,
}: TimeSeriesChartProps) {
  const instanceId = useId();
  const chartRef = useRef<HTMLDivElement>(null);
  const pointerSelectionRef = useRef(false);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [hiddenKeys, setHiddenKeys] = useState<ReadonlySet<string>>(() => new Set());
  const [internalActiveX, setInternalActiveX] = useState<number | null>(null);
  const [keyboardAnnouncement, setKeyboardAnnouncement] = useState("");
  const controlledActiveX = activeX !== undefined;
  const selectedX = controlledActiveX ? (activeX != null && Number.isFinite(activeX) ? activeX : null) : internalActiveX;
  const canSetActiveX = !controlledActiveX || Boolean(onActiveXChange);
  const points = useMemo(() => normalizeData(data), [data]);
  const steadySeries = useSteady(series);
  const definitions = useMemo(() => {
    const seen = new Set<string>();
    return steadySeries.filter((item) => {
      if (!item.key || seen.has(item.key)) return false;
      seen.add(item.key);
      return true;
    });
  }, [steadySeries]);
  const visibleSeries = useMemo(() => definitions.filter((item) => !hiddenKeys.has(item.key)), [definitions, hiddenKeys]);
  const maxGapValue = maxGap !== undefined && Number.isFinite(maxGap) && maxGap >= 0 ? maxGap : undefined;
  const plotHeight = Math.max(1, height - MARGIN.top - MARGIN.bottom);

  useEffect(() => {
    const element = chartRef.current;
    if (!element) return;
    const measure = () => {
      const next = Math.floor(element.getBoundingClientRect().width);
      if (next > 0) setWidth((current) => current === next ? current : next);
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);
      observer.observe(element);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const finiteValues = useMemo(() => {
    const result: number[] = [];
    for (const point of points) for (const definition of visibleSeries) {
      const value = validValue(point.values[definition.key]);
      if (value !== undefined) result.push(value);
    }
    return result;
  }, [points, visibleSeries]);
  const hasPlottableValues = finiteValues.length > 0;
  const fixedX = xDomain && Number.isFinite(xDomain[0]) && Number.isFinite(xDomain[1]) && xDomain[1] > xDomain[0] ? xDomain : undefined;
  const rawMinX = fixedX ? fixedX[0] : points[0]?.x ?? 0;
  const rawMaxX = fixedX ? fixedX[1] : points.at(-1)?.x ?? 1;
  const xPadding = rawMinX === rawMaxX ? 0.5 : 0;
  const minX = rawMinX - xPadding;
  const maxX = rawMaxX + xPadding;
  const dataMinY = hasPlottableValues ? finiteValues.reduce((min, value) => Math.min(min, value), Infinity) : 0;
  const rawMinY = baseline === "zero" && dataMinY >= 0 ? 0 : dataMinY;
  const collecting = minSamples > 0 && points.length < minSamples;
  const idle = idleProp || collecting;
  const dataMaxY = hasPlottableValues ? finiteValues.reduce((max, value) => Math.max(max, value), -Infinity) : 1;
  const rawMaxY = yMax !== undefined && Number.isFinite(yMax) ? Math.max(yMax, dataMaxY) : dataMaxY;
  const yPadding = rawMinY === rawMaxY ? Math.max(Math.abs(rawMinY) * 0.05, 1) : 0;
  // A quantity that is never negative is not drawn below zero: a flat line at 0 lies on the floor.
  const minY = dataMinY >= 0 ? Math.max(0, rawMinY - yPadding) : rawMinY - yPadding;
  const maxY = rawMaxY + yPadding;
  const integerOnly = finiteValues.every(Number.isInteger);
  const yTicks = useMemo(() => {
    if (!hasPlottableValues) return [];
    // Coarsen the step until the formatted labels are unique, so a narrow range never prints "19.8, 19.8, 19.7".
    let ticks: number[] = [];
    for (const scale of [1, 2, 5, 10, 20, 50, 100]) {
      ticks = makeYTicks(minY, maxY, integerOnly, scale);
      const labels = ticks.map((tick) => formatY(tick));
      if (new Set(labels).size === labels.length) break;
    }
    return ticks;
  }, [hasPlottableValues, minY, maxY, integerOnly, formatY]);
  // the value gutter is as wide as its widest label
  const left = Math.max(28, Math.ceil(Math.max(1, ...yTicks.map((tick) => formatY(tick).length)) * 6.4) + 12);
  const plotWidth = Math.max(1, width - left - MARGIN.right);
  // the widest of a spread of labels, both ends among them: formatting every sample to space five was most of a draw
  const widestXLabel = useMemo(() => {
    const step = Math.max(1, Math.floor(points.length / 24));
    let widest = points.length ? formatX(points.at(-1)!.x).length : 0;
    for (let index = 0; index < points.length; index += step) widest = Math.max(widest, formatX(points[index]!.x).length);
    return widest;
  }, [points, formatX]);
  const minXLabelSpacing = Math.max(80, widestXLabel * 6.5 + 16);
  const xTickCount = Math.max(1, Math.min(X_TICK_COUNT, Math.floor(plotWidth / minXLabelSpacing) + 1));
  const xTickValues = useMemo(() => hasPlottableValues ? (xTicks ? xTicks.filter((tick) => tick >= minX && tick <= maxX) : selectXTickValues(points, minX, maxX, xTickCount, plotWidth, minXLabelSpacing)) : [], [hasPlottableValues, xTicks, points, minX, maxX, xTickCount, plotWidth, minXLabelSpacing]);
  const { xScale, yScale } = useMemo(() => ({
    xScale: (x: number) => left + ((x - minX) / (maxX - minX || 1)) * plotWidth,
    yScale: (y: number) => MARGIN.top + plotHeight - ((y - minY) / (maxY - minY || 1)) * plotHeight,
  }), [minX, maxX, minY, maxY, left, plotWidth, plotHeight]);
  const plottedSeries = useMemo(() => visibleSeries.map((definition) => ({
    definition,
    color: definition.color ?? TONE_VAR[definition.tone ?? "accent"],
    segments: segmentsForSeries(points, definition, xScale, yScale, maxGapValue).flatMap((segment): PlotSegment[] => segment.length === 1
      ? [{ point: segment[0] }]
      : collecting ? segment.map((point): PlotSegment => ({ point })) : [{ path: monotonePath(thinRun(segment, plotWidth)) }]),
  })), [visibleSeries, points, xScale, yScale, maxGapValue, collecting, plotWidth]);
  // the lines, apart from the cursor: a move along the chart leaves them alone
  const lines = useMemo(() => plottedSeries.map(({ definition, color, segments }) => (
    <g key={definition.key}>
      {segments.map((segment, index) => segment.point
        ? <circle key={`${definition.key}-point-${index}`} cx={segment.point.x} cy={segment.point.y} r={collecting ? "2" : "3"} fill={color} />
        : <path key={`${definition.key}-segment-${index}`} d={segment.path ?? ""} fill="none" stroke={color} strokeWidth="1.5" strokeDasharray={definition.dashed ? "5 4" : undefined} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
    </g>
  )), [plottedSeries, collecting]);
  const activePoint = pointForX(points, selectedX);
  const readoutPoint = activePoint ?? points.at(-1) ?? null;
  const canNavigate = points.length > 0 && hasPlottableValues && canSetActiveX;
  const xFormatter = formatX;
  const yFormatter = formatY;
  const clipId = `${instanceId}-plot-clip`;
  const chartWidth = Math.max(width, left + MARGIN.right + 1);

  const setActivePoint = (nextX: number | null, fromKeyboard: boolean) => {
    pointerSelectionRef.current = !fromKeyboard && !controlledActiveX && nextX !== null;
    if (fromKeyboard) {
      const nextPoint = pointForX(points, nextX);
      setKeyboardAnnouncement(nextPoint ? `${xFormatter(nextPoint.x)}. ${definitions.map((definition) => {
        const value = validValue(nextPoint.values[definition.key]);
        return `${definition.label}: ${value === undefined ? missingValueLabel : yFormatter(value)}`;
      }).join(". ")}` : "");
    } else {
      setKeyboardAnnouncement("");
    }
    if (!canSetActiveX) return;
    if (!controlledActiveX) setInternalActiveX(nextX);
    onActiveXChange?.(nextX);
  };

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!canSetActiveX || !points.length || !hasPlottableValues) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = ((event.clientX - rect.left) / rect.width) * chartWidth;
    const domainX = minX + ((svgX - left) / plotWidth) * (maxX - minX);
    const index = closestPointIndex(points, domainX);
    // still on the same sample: nothing to draw and nothing to tell
    if (points[index]!.x !== selectedX) setActivePoint(points[index]!.x, false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!canNavigate) return;
    if (event.key === "Escape") { if (selectedX !== null) { consumeKey(event); setActivePoint(null, true); } return; }
    const currentIndex = activePoint ? closestPointIndex(points, activePoint.x) : -1;
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight") nextIndex = currentIndex < 0 ? 0 : Math.min(points.length - 1, currentIndex + 1);
    else if (event.key === "ArrowLeft") nextIndex = currentIndex < 0 ? points.length - 1 : Math.max(0, currentIndex - 1);
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = points.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    setActivePoint(points[nextIndex]!.x, true);
  };

  const toggleSeries = (key: string) => {
    setHiddenKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const noDataText = data.length === 0 ? emptyLabel : definitions.length > 0 && visibleSeries.length === 0 ? hiddenLabel : unavailableLabel;

  return (
    <figure className={cn("min-w-0", className)} data-yunui="time-series-chart" data-active-x={activePoint?.x ?? undefined}>
      {showLegend && definitions.length > 0 ? (
        <ChartLegend
          className="mb-1.5"
          label={`${ariaLabel} ${legendLabel}`}
          onToggle={toggleSeries}
          items={definitions.map((definition) => ({
            key: definition.key,
            label: definition.label,
            mark: <Swatch color={definition.color ?? TONE_VAR[definition.tone ?? "accent"]} dashed={definition.dashed} />,
            off: hiddenKeys.has(definition.key),
          }))}
        />
      ) : null}

      <div
        ref={chartRef}
        className="relative min-w-0 rounded-lg focus-ring"
        role="group"
        aria-label={ariaLabel}
        tabIndex={canNavigate ? 0 : -1}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => {
          // Controlled selection belongs to the host. Uncontrolled keyboard
          // selection should also persist; only pointer-hover state is transient.
          if (!controlledActiveX && pointerSelectionRef.current && selectedX !== null) setActivePoint(null, false);
        }}
        data-yunui="time-series-interaction"
      >
        {hasPlottableValues ? (
          <svg
            className="block w-full overflow-visible"
            width="100%"
            height={height}
            viewBox={`0 0 ${chartWidth} ${height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            data-idle={idle ? "true" : undefined}
            style={idle ? { opacity: 0.35 } : undefined}
            onPointerMove={handlePointerMove}
          >
            <defs>
              {/* room for the ringed points on the edges and for the top value */}
              <clipPath id={clipId}><rect x={left - 6} y={MARGIN.top - 6} width={plotWidth + 12} height={plotHeight + 12} /></clipPath>
            </defs>
            {yTicks.map((tick, index) => {
              const y = yScale(tick);
              return (
                <g key={`y-${tick}`}>
                  <GridLine x1={left} x2={chartWidth - MARGIN.right} y={y} base={index === 0} />
                  <text {...axisText} data-axis="y" x={left - 8} y={y} textAnchor="end" dominantBaseline="middle">{yFormatter(tick)}</text>
                </g>
              );
            })}
            {xTickValues.map((tick) => {
              const x = xScale(tick);
              const anchor = x < left + 26 ? "start" : x > chartWidth - MARGIN.right - 26 ? "end" : "middle";
              return <text {...axisText} key={`x-${tick}`} data-axis="x" x={x} y={height - 7} textAnchor={anchor}>{xFormatter(tick)}</text>;
            })}
            {idle ? [1, 2].map((third) => {
              const y = MARGIN.top + (plotHeight * third) / 3;
              return <line key={`idle-${third}`} data-idle-rule="true" x1={left} x2={chartWidth - MARGIN.right} y1={y} y2={y} stroke="var(--border-hairline)" strokeWidth="1" vectorEffect="non-scaling-stroke" />;
            }) : null}
            <g clipPath={`url(#${clipId})`}>
              {lines}
              {activePoint ? plottedSeries.map(({ definition, color }) => {
                const value = validValue(activePoint.values[definition.key]);
                return value === undefined ? null : <circle key={definition.key} cx={xScale(activePoint.x)} cy={yScale(value)} r="3.25" fill="var(--chart-surface)" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />;
              }) : null}
              {activePoint ? <line x1={xScale(activePoint.x)} x2={xScale(activePoint.x)} y1={MARGIN.top} y2={height - MARGIN.bottom} stroke="var(--chart-marker)" shapeRendering="crispEdges" /> : null}
            </g>
          </svg>
        ) : (
          <ChartEmpty role="status" className="min-h-[180px]">{noDataText}</ChartEmpty>
        )}

        {collecting && hasPlottableValues ? (
          <div data-yunui="time-series-collecting" className="pointer-events-none absolute inset-x-0 flex items-center justify-center text-xs text-muted-foreground" style={{ top: MARGIN.top, height: height - MARGIN.top - MARGIN.bottom }}>
            {collectingLabel(points.length, minSamples)}
          </div>
        ) : null}

        {activePoint && hasPlottableValues ? (
          <ChartTooltip
            aria-hidden="true"
            className="max-h-40"
            style={{ top: 4, ...tooltipSide(xScale(activePoint.x), chartWidth) }}
            head={xFormatter(activePoint.x)}
            rows={definitions.map((definition) => {
              const value = validValue(activePoint.values[definition.key]);
              return {
                key: definition.key,
                mark: <Swatch color={definition.color ?? TONE_VAR[definition.tone ?? "accent"]} dashed={definition.dashed} />,
                label: definition.label,
                value: value === undefined ? missingValueLabel : yFormatter(value),
              };
            })}
          />
        ) : null}
      </div>

      {showReadout && readoutPoint ? (
        <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-2xs tabular-nums yunui-fine-print" aria-live="off" data-yunui="time-series-readout">
          <span className="text-muted-foreground">{xFormatter(readoutPoint.x)}</span>
          {definitions.map((definition) => {
            const value = validValue(readoutPoint.values[definition.key]);
            const visible = !hiddenKeys.has(definition.key);
            return <span key={definition.key} className={cn("inline-flex items-baseline gap-1", !visible && "opacity-50")}><span className="text-muted-foreground">{definition.label}</span><span className="yunui-readout-value tabular-nums text-foreground">{value === undefined ? missingValueLabel : yFormatter(value)}</span></span>;
          })}
        </div>
      ) : null}
      <figcaption className="sr-only">{ariaLabel}. {keyboardHint}</figcaption>
      <span className="sr-only" data-yunui="time-series-keyboard-announcement" aria-live={keyboardAnnouncement ? "polite" : "off"} aria-atomic="true">{keyboardAnnouncement}</span>
    </figure>
  );
}

export default TimeSeriesChart;
