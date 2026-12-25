"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { useId, useRef, useState, useMemo, useEffect } from 'react';
import { cn } from '../lib/cn.js';
import { monotonePath } from '../lib/monotone-path.js';

const TONE_COLOR = {
  accent: "var(--color-accent)",
  info: "var(--info)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  neutral: "var(--color-muted-foreground)"
};
const DEFAULT_HEIGHT = 252;
const DEFAULT_WIDTH = 640;
const MARGIN = { top: 14, right: 14, bottom: 34, left: 54 };
const Y_TICK_COUNT = 5;
const X_TICK_COUNT = 5;
function normalizeData(data) {
  const sorted = data.map((point, inputIndex) => ({ ...point, inputIndex })).filter((point) => Number.isFinite(point.x)).sort((a, b) => a.x - b.x || a.inputIndex - b.inputIndex);
  const byX = /* @__PURE__ */ new Map();
  for (const point of sorted) byX.set(point.x, { x: point.x, values: point.values });
  return [...byX.values()].sort((a, b) => a.x - b.x);
}
function validValue(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
function niceStep(span) {
  if (!Number.isFinite(span) || span <= 0) return 1;
  const rough = span / (Y_TICK_COUNT - 1);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const fraction = rough / magnitude;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * magnitude;
}
function makeYTicks(min, max, integerOnly = false, scale = 1) {
  const span = max - min;
  const base = integerOnly ? Math.max(1, Math.ceil(niceStep(span))) : niceStep(span);
  const step = base * scale;
  const first = Math.ceil(min / step) * step;
  const values = [];
  for (let value = first, guard = 0; value <= max + step * 1e-8 && guard < 12; value += step, guard += 1) {
    values.push(Number(value.toPrecision(12)));
  }
  if (!values.length) values.push(min, max);
  return values;
}
function selectXTickValues(points, min, max, count, plotWidth = Infinity, minSpacing = 0) {
  if (points.length <= 1) return points.map((point) => point.x);
  if (count <= 1) return [points[Math.floor((points.length - 1) / 2)].x];
  const candidates = Array.from({ length: count }, (_, index) => min + (max - min) * index / (count - 1));
  const selected = [];
  for (const candidate of candidates) {
    let nearest = points[0].x;
    let distance = Math.abs(nearest - candidate);
    for (let index = 1; index < points.length; index += 1) {
      const next = points[index].x;
      const nextDistance = Math.abs(next - candidate);
      if (nextDistance < distance) {
        nearest = next;
        distance = nextDistance;
      }
    }
    if (selected.at(-1) !== nearest) selected.push(nearest);
  }
  if (minSpacing <= 0 || !Number.isFinite(plotWidth) || max <= min) return selected;
  const px = (x) => (x - min) / (max - min) * plotWidth;
  const kept = [];
  for (const x of selected) if (!kept.length || px(x) - px(kept.at(-1)) >= minSpacing) kept.push(x);
  const last = selected.at(-1);
  if (kept.at(-1) !== last) {
    while (kept.length && px(last) - px(kept.at(-1)) < minSpacing) kept.pop();
    kept.push(last);
  }
  return kept;
}
function pointForX(points, x) {
  if (x == null || !points.length) return null;
  let nearest = points[0];
  let distance = Math.abs(nearest.x - x);
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index];
    const nextDistance = Math.abs(point.x - x);
    if (nextDistance < distance) {
      nearest = point;
      distance = nextDistance;
    }
  }
  return nearest;
}
function formatDefault(value) {
  return new Intl.NumberFormat(void 0, { maximumFractionDigits: 2 }).format(value);
}
function segmentsForSeries(points, definition, xScale, yScale, maxGap) {
  const segments = [];
  let current = [];
  let previousX;
  for (const point of points) {
    const value = validValue(point.values[definition.key]);
    const gap = previousX !== void 0 && maxGap !== void 0 && point.x - previousX > maxGap;
    if (value === void 0 || gap) {
      if (current.length) segments.push(current);
      current = [];
    }
    if (value !== void 0) {
      current.push({ x: xScale(point.x), y: yScale(value) });
    }
    previousX = point.x;
  }
  if (current.length) segments.push(current);
  return segments;
}
function closestPointIndex(points, value) {
  let result = 0;
  let distance = Math.abs(points[0].x - value);
  for (let index = 1; index < points.length; index += 1) {
    const nextDistance = Math.abs(points[index].x - value);
    if (nextDistance < distance) {
      result = index;
      distance = nextDistance;
    }
  }
  return result;
}
function TimeSeriesChart({
  data,
  series,
  ariaLabel,
  emptyLabel = "No data",
  unavailableLabel = "No finite values for the visible series",
  hiddenLabel = "All series are hidden",
  missingValueLabel = "\u2014",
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
  className
}) {
  const instanceId = useId();
  const chartRef = useRef(null);
  const pointerSelectionRef = useRef(false);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [hiddenKeys, setHiddenKeys] = useState(() => /* @__PURE__ */ new Set());
  const [internalActiveX, setInternalActiveX] = useState(null);
  const [keyboardAnnouncement, setKeyboardAnnouncement] = useState("");
  const controlledActiveX = activeX !== void 0;
  const selectedX = controlledActiveX ? activeX != null && Number.isFinite(activeX) ? activeX : null : internalActiveX;
  const canSetActiveX = !controlledActiveX || Boolean(onActiveXChange);
  const points = useMemo(() => normalizeData(data), [data]);
  const definitions = useMemo(() => {
    const seen = /* @__PURE__ */ new Set();
    return series.filter((item) => {
      if (!item.key || seen.has(item.key)) return false;
      seen.add(item.key);
      return true;
    });
  }, [series]);
  const visibleSeries = useMemo(() => definitions.filter((item) => !hiddenKeys.has(item.key)), [definitions, hiddenKeys]);
  const maxGapValue = maxGap !== void 0 && Number.isFinite(maxGap) && maxGap >= 0 ? maxGap : void 0;
  const plotWidth = Math.max(1, width - MARGIN.left - MARGIN.right);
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
    const result = [];
    for (const point of points) for (const definition of visibleSeries) {
      const value = validValue(point.values[definition.key]);
      if (value !== void 0) result.push(value);
    }
    return result;
  }, [points, visibleSeries]);
  const hasPlottableValues = finiteValues.length > 0;
  const fixedX = xDomain && Number.isFinite(xDomain[0]) && Number.isFinite(xDomain[1]) && xDomain[1] > xDomain[0] ? xDomain : void 0;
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
  const rawMaxY = yMax !== void 0 && Number.isFinite(yMax) ? Math.max(yMax, dataMaxY) : dataMaxY;
  const yPadding = rawMinY === rawMaxY ? Math.max(Math.abs(rawMinY) * 0.05, 1) : 0;
  const minY = rawMinY - yPadding;
  const maxY = rawMaxY + yPadding;
  const integerOnly = finiteValues.every(Number.isInteger);
  const yTicks = useMemo(() => {
    if (!hasPlottableValues) return [];
    let ticks = [];
    for (const scale of [1, 2, 5, 10, 20, 50, 100]) {
      ticks = makeYTicks(minY, maxY, integerOnly, scale);
      const labels = ticks.map((tick) => formatY(tick));
      if (new Set(labels).size === labels.length) break;
    }
    return ticks;
  }, [hasPlottableValues, minY, maxY, integerOnly, formatY]);
  const widestXLabel = useMemo(() => points.reduce((length, point) => Math.max(length, formatX(point.x).length), 0), [points, formatX]);
  const minXLabelSpacing = Math.max(80, widestXLabel * 6.5 + 16);
  const xTickCount = Math.max(1, Math.min(X_TICK_COUNT, Math.floor(plotWidth / minXLabelSpacing) + 1));
  const xTickValues = useMemo(() => hasPlottableValues ? xTicks ? xTicks.filter((tick) => tick >= minX && tick <= maxX) : selectXTickValues(points, minX, maxX, xTickCount, plotWidth, minXLabelSpacing) : [], [hasPlottableValues, xTicks, points, minX, maxX, xTickCount, plotWidth, minXLabelSpacing]);
  const { xScale, yScale } = useMemo(() => ({
    xScale: (x) => MARGIN.left + (x - minX) / (maxX - minX || 1) * plotWidth,
    yScale: (y) => MARGIN.top + plotHeight - (y - minY) / (maxY - minY || 1) * plotHeight
  }), [minX, maxX, minY, maxY, plotWidth, plotHeight]);
  const plottedSeries = useMemo(() => visibleSeries.map((definition) => ({
    definition,
    color: definition.color ?? TONE_COLOR[definition.tone ?? "accent"],
    segments: segmentsForSeries(points, definition, xScale, yScale, maxGapValue).flatMap((segment) => segment.length === 1 ? [{ point: segment[0] }] : collecting ? segment.map((point) => ({ point })) : [{ path: monotonePath(segment) }])
  })), [visibleSeries, points, xScale, yScale, maxGapValue, collecting]);
  const activePoint = pointForX(points, selectedX);
  const readoutPoint = activePoint ?? points.at(-1) ?? null;
  const canNavigate = points.length > 0 && hasPlottableValues && canSetActiveX;
  const xFormatter = formatX;
  const yFormatter = formatY;
  const clipId = `${instanceId}-plot-clip`;
  const chartWidth = Math.max(width, MARGIN.left + MARGIN.right + 1);
  const setActivePoint = (nextX, fromKeyboard) => {
    pointerSelectionRef.current = !fromKeyboard && !controlledActiveX && nextX !== null;
    if (fromKeyboard) {
      const nextPoint = pointForX(points, nextX);
      setKeyboardAnnouncement(nextPoint ? `${xFormatter(nextPoint.x)}. ${definitions.map((definition) => {
        const value = validValue(nextPoint.values[definition.key]);
        return `${definition.label}: ${value === void 0 ? missingValueLabel : yFormatter(value)}`;
      }).join(". ")}` : "");
    } else {
      setKeyboardAnnouncement("");
    }
    if (!canSetActiveX) return;
    if (!controlledActiveX) setInternalActiveX(nextX);
    onActiveXChange?.(nextX);
  };
  const handlePointerMove = (event) => {
    if (!canSetActiveX || !points.length || !hasPlottableValues) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const svgX = (event.clientX - rect.left) / rect.width * chartWidth;
    const domainX = minX + (svgX - MARGIN.left) / plotWidth * (maxX - minX);
    const index = closestPointIndex(points, domainX);
    setActivePoint(points[index].x, false);
  };
  const handleKeyDown = (event) => {
    if (!canNavigate) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setActivePoint(null, true);
      return;
    }
    const currentIndex = activePoint ? closestPointIndex(points, activePoint.x) : -1;
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = currentIndex < 0 ? 0 : Math.min(points.length - 1, currentIndex + 1);
    else if (event.key === "ArrowLeft") nextIndex = currentIndex < 0 ? points.length - 1 : Math.max(0, currentIndex - 1);
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = points.length - 1;
    if (nextIndex === void 0) return;
    event.preventDefault();
    setActivePoint(points[nextIndex].x, true);
  };
  const toggleSeries = (key) => {
    setHiddenKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
  const tooltipX = activePoint ? xScale(activePoint.x) : 0;
  const tooltipMaxWidth = Math.max(0, Math.min(288, chartWidth - 16));
  const tooltipHalf = tooltipMaxWidth / 2;
  const tooltipLeft = activePoint ? Math.max(8 + tooltipHalf, Math.min(chartWidth - 8 - tooltipHalf, tooltipX)) : 0;
  const noDataText = data.length === 0 ? emptyLabel : definitions.length > 0 && visibleSeries.length === 0 ? hiddenLabel : unavailableLabel;
  return /* @__PURE__ */ jsxs("figure", { className: cn("min-w-0", className), "data-yunui": "time-series-chart", "data-active-x": activePoint?.x ?? void 0, children: [
    showLegend && definitions.length > 0 ? /* @__PURE__ */ jsx("div", { className: "mb-2 flex flex-wrap items-center gap-1.5", role: "group", "aria-label": `${ariaLabel} ${legendLabel}`, children: definitions.map((definition) => {
      const visible = !hiddenKeys.has(definition.key);
      const color = definition.color ?? TONE_COLOR[definition.tone ?? "accent"];
      return /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          "aria-pressed": visible,
          onClick: () => toggleSeries(definition.key),
          className: cn(
            "btn btn-ghost btn-sm yunui-fine-print inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11px]",
            !visible && "opacity-50"
          ),
          children: [
            /* @__PURE__ */ jsx(
              "span",
              {
                "aria-hidden": "true",
                className: "inline-block w-3 shrink-0 border-t-2",
                style: { borderColor: color, borderStyle: definition.dashed ? "dashed" : "solid" }
              }
            ),
            definition.label
          ]
        },
        definition.key
      );
    }) }) : null,
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: chartRef,
        className: "relative min-w-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        role: "group",
        "aria-label": ariaLabel,
        tabIndex: canNavigate ? 0 : -1,
        onKeyDown: handleKeyDown,
        onPointerLeave: () => {
          if (!controlledActiveX && pointerSelectionRef.current && selectedX !== null) setActivePoint(null, false);
        },
        "data-yunui": "time-series-interaction",
        children: [
          hasPlottableValues ? /* @__PURE__ */ jsxs(
            "svg",
            {
              className: "block w-full overflow-visible",
              width: "100%",
              height,
              viewBox: `0 0 ${chartWidth} ${height}`,
              preserveAspectRatio: "none",
              "aria-hidden": "true",
              "data-idle": idle ? "true" : void 0,
              style: idle ? { opacity: 0.35 } : void 0,
              onPointerMove: handlePointerMove,
              children: [
                /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", { id: clipId, children: /* @__PURE__ */ jsx("rect", { x: MARGIN.left, y: MARGIN.top, width: plotWidth, height: plotHeight }) }) }),
                yTicks.map((tick) => {
                  const y = yScale(tick);
                  return /* @__PURE__ */ jsxs("g", { children: [
                    /* @__PURE__ */ jsx("line", { x1: MARGIN.left, x2: chartWidth - MARGIN.right, y1: y, y2: y, stroke: "var(--border-default)", strokeDasharray: "3 5", strokeOpacity: "0.72" }),
                    /* @__PURE__ */ jsx("text", { "data-axis": "y", x: MARGIN.left - 8, y: y + 3.5, textAnchor: "end", fill: "var(--text-tertiary)", fontSize: "10", fontFamily: "var(--font-mono, ui-monospace, monospace)", children: yFormatter(tick) })
                  ] }, `y-${tick}`);
                }),
                xTickValues.map((tick) => {
                  const x = xScale(tick);
                  const anchor = x < MARGIN.left + 26 ? "start" : x > chartWidth - MARGIN.right - 26 ? "end" : "middle";
                  return /* @__PURE__ */ jsxs("g", { children: [
                    /* @__PURE__ */ jsx("line", { x1: x, x2: x, y1: MARGIN.top, y2: height - MARGIN.bottom, stroke: "var(--border-default)", strokeOpacity: "0.22" }),
                    /* @__PURE__ */ jsx("text", { "data-axis": "x", x, y: height - 9, textAnchor: anchor, fill: "var(--text-tertiary)", fontSize: "10", fontFamily: "var(--font-mono, ui-monospace, monospace)", children: xFormatter(tick) })
                  ] }, `x-${tick}`);
                }),
                idle ? [1, 2].map((third) => {
                  const y = MARGIN.top + plotHeight * third / 3;
                  return /* @__PURE__ */ jsx("line", { "data-idle-rule": "true", x1: MARGIN.left, x2: chartWidth - MARGIN.right, y1: y, y2: y, stroke: "var(--border-hairline)", strokeWidth: "1", vectorEffect: "non-scaling-stroke" }, `idle-${third}`);
                }) : null,
                /* @__PURE__ */ jsxs("g", { clipPath: `url(#${clipId})`, children: [
                  plottedSeries.map(({ definition, color, segments }) => {
                    return /* @__PURE__ */ jsxs("g", { children: [
                      segments.map((segment, index) => segment.point ? /* @__PURE__ */ jsx("circle", { cx: segment.point.x, cy: segment.point.y, r: collecting ? "2" : "3", fill: color }, `${definition.key}-point-${index}`) : /* @__PURE__ */ jsx("path", { d: segment.path ?? "", fill: "none", stroke: color, strokeWidth: "1.5", strokeDasharray: definition.dashed ? "5 4" : void 0, strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" }, `${definition.key}-segment-${index}`)),
                      activePoint ? (() => {
                        const value = validValue(activePoint.values[definition.key]);
                        return value === void 0 ? null : /* @__PURE__ */ jsx("circle", { cx: xScale(activePoint.x), cy: yScale(value), r: "3.25", fill: "var(--bg-card)", stroke: color, strokeWidth: "2", vectorEffect: "non-scaling-stroke" });
                      })() : null
                    ] }, definition.key);
                  }),
                  activePoint ? /* @__PURE__ */ jsx("line", { x1: xScale(activePoint.x), x2: xScale(activePoint.x), y1: MARGIN.top, y2: height - MARGIN.bottom, stroke: "var(--text-tertiary)", strokeOpacity: "0.65", strokeDasharray: "3 4", vectorEffect: "non-scaling-stroke" }) : null
                ] })
              ]
            }
          ) : /* @__PURE__ */ jsx("div", { role: "status", className: "flex min-h-[180px] items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground", children: noDataText }),
          collecting && hasPlottableValues ? /* @__PURE__ */ jsx("div", { "data-yunui": "time-series-collecting", className: "pointer-events-none absolute inset-x-0 flex items-center justify-center text-xs text-muted-foreground", style: { top: MARGIN.top, height: height - MARGIN.top - MARGIN.bottom }, children: collectingLabel(points.length, minSamples) }) : null,
          activePoint && hasPlottableValues ? /* @__PURE__ */ jsxs(
            "div",
            {
              "aria-hidden": "true",
              className: "pointer-events-none absolute top-1 z-10 max-h-40 overflow-auto rounded-lg border border-border bg-card px-3 py-2 shadow-lg",
              style: { left: tooltipLeft, maxWidth: tooltipMaxWidth, transform: "translateX(-50%)" },
              children: [
                /* @__PURE__ */ jsx("p", { className: "yunui-fine-print mb-1 whitespace-nowrap font-mono text-[10px] text-muted-foreground", children: xFormatter(activePoint.x) }),
                /* @__PURE__ */ jsx("div", { className: "space-y-1", children: definitions.map((definition) => {
                  const value = validValue(activePoint.values[definition.key]);
                  const color = definition.color ?? TONE_COLOR[definition.tone ?? "accent"];
                  return /* @__PURE__ */ jsxs("div", { className: "yunui-fine-print flex min-w-0 items-baseline justify-between gap-4 text-[11px]", children: [
                    /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", style: { color }, children: definition.label }),
                    /* @__PURE__ */ jsx("span", { className: "shrink-0 font-mono tabular-nums text-foreground", children: value === void 0 ? missingValueLabel : yFormatter(value) })
                  ] }, definition.key);
                }) })
              ]
            }
          ) : null
        ]
      }
    ),
    showReadout && readoutPoint ? /* @__PURE__ */ jsxs("div", { className: "mt-2 flex min-h-8 flex-wrap items-baseline gap-x-3 gap-y-1 rounded-md bg-muted/40 px-2.5 py-2 text-[11px] yunui-fine-print", "aria-live": "off", "data-yunui": "time-series-readout", children: [
      /* @__PURE__ */ jsx("span", { className: "font-mono text-muted-foreground", children: xFormatter(readoutPoint.x) }),
      definitions.map((definition) => {
        const value = validValue(readoutPoint.values[definition.key]);
        const visible = !hiddenKeys.has(definition.key);
        return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-baseline gap-1", !visible && "opacity-50"), children: [
          /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: definition.label }),
          /* @__PURE__ */ jsx("span", { className: "yunui-readout-value font-mono tabular-nums text-foreground", children: value === void 0 ? missingValueLabel : yFormatter(value) })
        ] }, definition.key);
      })
    ] }) : null,
    /* @__PURE__ */ jsxs("figcaption", { className: "sr-only", children: [
      ariaLabel,
      ". ",
      keyboardHint
    ] }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", "data-yunui": "time-series-keyboard-announcement", "aria-live": keyboardAnnouncement ? "polite" : "off", "aria-atomic": "true", children: keyboardAnnouncement })
  ] });
}
var time_series_chart_default = TimeSeriesChart;

export { TimeSeriesChart, time_series_chart_default as default };
//# sourceMappingURL=time-series-chart.js.map
//# sourceMappingURL=time-series-chart.js.map