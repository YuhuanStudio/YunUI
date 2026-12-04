"use client";
import { cn } from './chunk-VSS7ASN2.js';
import { createContext, useId, useState, useContext, useMemo } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

// src/lib/monotone-path.ts
function monotonePath(points) {
  const n = points.length;
  if (n === 0) return "";
  const f = (v) => v.toFixed(2);
  if (n === 1) return `M${f(points[0].x)},${f(points[0].y)}`;
  if (n === 2) return `M${f(points[0].x)},${f(points[0].y)} L${f(points[1].x)},${f(points[1].y)}`;
  const dx = [];
  const slope = [];
  for (let i = 0; i < n - 1; i++) {
    const w = points[i + 1].x - points[i].x;
    dx.push(w);
    slope.push(w === 0 ? 0 : (points[i + 1].y - points[i].y) / w);
  }
  const tangent = new Array(n).fill(0);
  tangent[0] = slope[0];
  tangent[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const a = slope[i - 1];
    const b = slope[i];
    tangent[i] = a * b <= 0 ? 0 : 2 * a * b / (a + b);
  }
  for (let i = 0; i < n - 1; i++) {
    const s = slope[i];
    if (s === 0) {
      tangent[i] = 0;
      tangent[i + 1] = 0;
      continue;
    }
    const a = tangent[i] / s;
    const b = tangent[i + 1] / s;
    const h = Math.hypot(a, b);
    if (h > 3) {
      tangent[i] = 3 * a * s / h;
      tangent[i + 1] = 3 * b * s / h;
    }
  }
  let d = `M${f(points[0].x)},${f(points[0].y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p = points[i];
    const q = points[i + 1];
    const w = dx[i] / 3;
    d += ` C${f(p.x + w)},${f(p.y + tangent[i] * w)} ${f(q.x - w)},${f(q.y - tangent[i + 1] * w)} ${f(q.x)},${f(q.y)}`;
  }
  return d;
}
var TONE_VAR = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
function Sparkline({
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
}) {
  const gradientId = useId();
  const stroke = color ?? TONE_VAR[tone];
  if (!Array.isArray(data) || data.length < 2) {
    return /* @__PURE__ */ jsx("svg", { width, height, className, "aria-hidden": true, ...props });
  }
  const dataMin = Math.min(...data);
  const lo = min ?? (dataMin >= 0 ? 0 : dataMin);
  const hi = max ?? Math.max(...data);
  const span = hi - lo || 1;
  const stepX = width / (data.length - 1);
  const pad = strokeWidth;
  const usableH = height - pad * 2;
  const points = data.map((v, i) => {
    const x = i * stepX;
    const y = pad + usableH - (v - lo) / span * usableH;
    return [x, y];
  });
  const line = monotonePath(points.map(([x, y]) => ({ x, y })));
  const areaPath = `${line} L${width} ${height} L0 ${height} Z`;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      preserveAspectRatio: "none",
      className: cn("overflow-visible", className),
      role: label ? "img" : void 0,
      "aria-label": label,
      ...props,
      children: [
        area && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: stroke, stopOpacity: 0.08 }),
            /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: stroke, stopOpacity: 0 })
          ] }) }),
          /* @__PURE__ */ jsx("path", { d: areaPath, fill: `url(#${gradientId})`, stroke: "none" })
        ] }),
        /* @__PURE__ */ jsx(
          "path",
          {
            d: line,
            fill: "none",
            stroke,
            strokeWidth,
            strokeLinecap: "round",
            strokeLinejoin: "round",
            vectorEffect: "non-scaling-stroke"
          }
        )
      ]
    }
  );
}
function SparklineTip({ readout, className, data, width = 100, height = 28, strokeWidth = 1.25, min, max, tone = "accent", color, ...rest }) {
  const [active, setActive] = useState(null);
  const ok = Array.isArray(data) && data.length >= 2;
  const lo = ok ? min ?? (Math.min(...data) >= 0 ? 0 : Math.min(...data)) : 0;
  const hi = ok ? max ?? Math.max(...data) : 1;
  const span = hi - lo || 1;
  const pad = strokeWidth;
  const stroke = color ?? TONE_VAR[tone];
  const at = (i) => ({ left: `${i / (data.length - 1) * 100}%`, top: `${(pad + (height - pad * 2) - (data[i] - lo) / span * (height - pad * 2)) / height * 100}%` });
  const pick = (clientX, el) => {
    const r = el.getBoundingClientRect();
    return Math.min(data.length - 1, Math.max(0, Math.round((clientX - r.left) / (r.width || 1) * (data.length - 1))));
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("relative", className),
      "data-yunui": "sparkline-tip",
      tabIndex: ok ? 0 : void 0,
      onPointerMove: (e) => ok && setActive(pick(e.clientX, e.currentTarget)),
      onPointerLeave: () => setActive(null),
      onBlur: () => setActive(null),
      onKeyDown: (e) => {
        if (!ok) return;
        const cur = active ?? data.length;
        if (e.key === "ArrowLeft") setActive(Math.max(0, cur - 1));
        else if (e.key === "ArrowRight") setActive(Math.min(data.length - 1, cur + 1));
        else if (e.key === "Escape") setActive(null);
        else return;
        e.preventDefault();
      },
      style: { outline: "none" },
      children: [
        /* @__PURE__ */ jsx(Sparkline, { data, width, height, strokeWidth, min, max, tone, color, ...rest, className: "h-full w-full" }),
        ok && active != null && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": true,
              style: { position: "absolute", width: 8, height: 8, marginLeft: -4, marginTop: -4, borderRadius: 4, background: stroke, boxShadow: "0 0 0 2px var(--chart-surface, var(--bg-card, #fff))", pointerEvents: "none", ...at(active) }
            }
          ),
          /* @__PURE__ */ jsx("span", { className: "yunui-metric-tip", role: "presentation", style: { top: -30, left: `clamp(0px, ${at(active).left}, 100%)`, transform: "translateX(-50%)", minWidth: 0, padding: "3px 7px", whiteSpace: "nowrap", fontWeight: 600 }, children: readout(data[active], active) })
        ] })
      ]
    }
  );
}
var GroupContext = createContext(null);
function useMetricGroup() {
  return useContext(GroupContext);
}
function MetricChartGroup({ children, hoverX, onHoverXChange, zoom, onZoomChange }) {
  const [ownHover, setOwnHover] = useState(null);
  const [ownZoom, setOwnZoom] = useState(null);
  const value = useMemo(
    () => ({
      hoverX: onHoverXChange ? hoverX ?? null : ownHover,
      setHoverX: onHoverXChange ?? setOwnHover,
      zoom: onZoomChange ? zoom ?? null : ownZoom,
      setZoom: onZoomChange ?? setOwnZoom
    }),
    [hoverX, onHoverXChange, ownHover, zoom, onZoomChange, ownZoom]
  );
  return /* @__PURE__ */ jsx(GroupContext.Provider, { value, children });
}

export { MetricChartGroup, Sparkline, SparklineTip, monotonePath, useMetricGroup };
//# sourceMappingURL=chunk-AVXIR7ZQ.js.map
//# sourceMappingURL=chunk-AVXIR7ZQ.js.map