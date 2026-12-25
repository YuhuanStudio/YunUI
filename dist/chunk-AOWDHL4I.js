"use client";
import { monotonePath } from './chunk-5MQ6WTHQ.js';
import { thinRun } from './chunk-47BHZ46V.js';
import { TONE_VAR, useWidth, ChartEmpty, GridLine, ChartTooltip, Swatch, tooltipSide, consumeKey } from './chunk-I2OWC2QF.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId, useRef, useState, useMemo } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var VIEW_H = 140;
function normalize(data) {
  return data.map((d) => typeof d === "number" ? { value: d } : d);
}
var PAD = 6;
function AreaChart({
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
  className
}) {
  const gradientId = useId();
  const stroke = color ?? TONE_VAR[tone];
  const containerRef = useRef(null);
  const width = useWidth(containerRef, 600);
  const [hovered, setHovered] = useState(null);
  const points = useMemo(() => normalize(data), [data]);
  const values = points.map((p) => Number.isFinite(p.value) ? p.value : 0);
  const minVal = Math.min(...values, 0);
  const span = Math.max(...values, 1) - minVal || 1;
  const bottom = height - 1;
  const x = (i) => PAD + i / Math.max(points.length - 1, 1) * (width - PAD * 2);
  const y = (i) => bottom - (values[i] - minVal) / span * (bottom - Math.max(PAD, height * 0.1));
  const linePath = useMemo(() => monotonePath(thinRun(points.map((_, i) => ({ x: x(i), y: y(i) })), width)), [points, width, height]);
  const areaPath = `${linePath} L ${x(points.length - 1)},${bottom} L ${x(0)},${bottom} Z`;
  const active = hovered !== null && hovered < points.length ? hovered : null;
  const fmt = formatValue ?? ((v) => String(v));
  const every = Math.max(1, Math.ceil(points.length / Math.max(2, Math.min(6, Math.floor(width / 64)))));
  const onKey = (e) => {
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
    return /* @__PURE__ */ jsx("div", { className: cn("w-full", className), ref: containerRef, style: { height }, children: /* @__PURE__ */ jsx(ChartEmpty, { children: noDataLabel }) });
  }
  return /* @__PURE__ */ jsxs("div", { className: cn("flex min-w-0 flex-col", className), children: [
    /* @__PURE__ */ jsxs(
      "div",
      {
        ref: containerRef,
        className: "relative w-full rounded-md focus-ring",
        style: { height },
        tabIndex: showTooltip ? 0 : void 0,
        role: "group",
        "aria-label": ariaLabel,
        onKeyDown: showTooltip ? onKey : void 0,
        onBlur: () => setHovered(null),
        children: [
          /* @__PURE__ */ jsxs(
            "svg",
            {
              viewBox: `0 0 ${width} ${height}`,
              preserveAspectRatio: "none",
              className: "block h-full w-full overflow-visible",
              role: "img",
              "aria-label": ariaLabel,
              onMouseMove: (e) => {
                if (!showTooltip) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const at = (e.clientX - rect.left) / (rect.width || 1);
                setHovered(Math.min(points.length - 1, Math.max(0, Math.round(at * (points.length - 1)))));
              },
              onMouseLeave: () => setHovered(null),
              children: [
                /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1", children: [
                  /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: stroke, stopOpacity: 0.16 }),
                  /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: stroke, stopOpacity: 0.02 })
                ] }) }),
                showGrid && [0, 0.25, 0.5, 0.75, 1].map((t) => /* @__PURE__ */ jsx(GridLine, { x2: width, y: PAD + (bottom - PAD) * t, base: t === 1 }, t)),
                /* @__PURE__ */ jsx("path", { d: areaPath, fill: `url(#${gradientId})` }),
                /* @__PURE__ */ jsx("path", { d: linePath, fill: "none", stroke, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" }),
                active !== null && /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx("line", { x1: x(active), x2: x(active), y1: 0, y2: bottom, stroke: "var(--chart-marker)", shapeRendering: "crispEdges" }),
                  /* @__PURE__ */ jsx("circle", { cx: x(active), cy: y(active), r: 4, fill: stroke, stroke: "var(--chart-surface)", strokeWidth: 2 })
                ] })
              ]
            }
          ),
          showTooltip && active !== null && /* @__PURE__ */ jsx(
            ChartTooltip,
            {
              style: { top: 0, ...tooltipSide(x(active), width) },
              head: points[active].label,
              rows: [{ key: "v", mark: /* @__PURE__ */ jsx(Swatch, { color: stroke }), value: fmt(values[active]) }]
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "sr-only", "aria-live": "polite", children: active !== null && /* @__PURE__ */ jsxs(Fragment, { children: [
            points[active].label,
            " ",
            fmt(values[active])
          ] }) })
        ]
      }
    ),
    showXAxis && points.some((p) => p.label != null) && /* @__PURE__ */ jsx("div", { className: "relative mt-1.5 h-4 text-2xs tabular-nums text-muted-foreground", children: points.map((p, i) => {
      if (p.label == null || i % every !== 0) return null;
      const at = x(i) / width * 100;
      return /* @__PURE__ */ jsx("span", { className: "absolute top-0 whitespace-nowrap", style: { left: `${at}%`, transform: `translateX(-${at}%)` }, children: p.label }, i);
    }) })
  ] });
}

export { AreaChart };
//# sourceMappingURL=chunk-AOWDHL4I.js.map
//# sourceMappingURL=chunk-AOWDHL4I.js.map