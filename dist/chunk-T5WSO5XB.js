"use client";
import { niceMax, linearTicks, compact } from './chunk-533GA6DL.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useRef, useState, useId, useLayoutEffect, useMemo } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var M = { top: 14, right: 6, bottom: 22 };
function ColumnChart({ data, ariaLabel, height = 150, formatValue = (v) => compact(v), unit, color = "var(--chart-1)", markers, className }) {
  const ref = useRef(null);
  const [width, setWidth] = useState(480);
  const [active, setActive] = useState(null);
  const uid = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = Math.floor(el.getBoundingClientRect().width);
      if (w > 0) setWidth((c) => c === w ? c : w);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const max = useMemo(() => data.reduce((m, d2) => Math.max(m, d2.value), 0), [data]);
  const top = niceMax(max * 1.04 || 1);
  const ticks = linearTicks(0, top, Math.max(2, Math.min(4, Math.floor((height - 36) / 34))));
  const labels = ticks.map((t) => compact(t));
  const left = Math.max(26, Math.ceil(Math.max(...labels.map((l) => l.length)) * 6.4) + 12);
  const plotW = Math.max(40, width - left - M.right);
  const plotH = Math.max(40, height - M.top - M.bottom);
  const n = Math.max(1, data.length);
  const band = plotW / n;
  const bw = Math.max(2, Math.min(24, band - 3));
  const y = (v) => plotH - v / top * plotH;
  const maxLabel = Math.max(1, ...data.map((d2) => d2.label.length));
  const k = Math.max(1, Math.ceil((maxLabel * 6.4 + 10) / band));
  const maxIdx = max > 0 ? data.findIndex((d2) => d2.value === max) : -1;
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.min(n - 1, Math.max(0, Math.floor((e.clientX - rect.left) / rect.width * n)));
    setActive(data.length ? i : null);
  };
  const onKey = (e) => {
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
  const d = active != null ? data[active] : void 0;
  const cx = (i) => left + band * i + band / 2;
  const flip = active != null && cx(active) > width * 0.6;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref,
      className: cn("yunui-metric", className),
      "data-yunui": "column-chart",
      role: "group",
      "aria-label": ariaLabel,
      tabIndex: 0,
      onKeyDown: onKey,
      onBlur: () => setActive(null),
      style: { height, position: "relative", outline: "none" },
      children: [
        /* @__PURE__ */ jsx("svg", { width, height, role: "img", "aria-label": ariaLabel, style: { display: "block", overflow: "visible" }, children: /* @__PURE__ */ jsxs("g", { transform: `translate(${left},${M.top})`, children: [
          ticks.map((t, i) => /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx("line", { x1: 0, x2: plotW, y1: y(t), y2: y(t), stroke: i === 0 ? "var(--chart-axis)" : "var(--chart-grid)", shapeRendering: "crispEdges" }),
            /* @__PURE__ */ jsx("text", { x: -8, y: y(t), textAnchor: "end", dominantBaseline: "middle", fontSize: 11, fill: "var(--chart-ink)", style: { fontVariantNumeric: "tabular-nums" }, children: labels[i] })
          ] }, t)),
          data.map((p, i) => {
            const h = Math.max(p.value > 0 ? 1 : 0, p.value / top * plotH);
            const x = band * i + (band - bw) / 2;
            const r = Math.min(4, bw / 2, h);
            const path = h > 0 ? `M${x},${plotH} V${plotH - h + r} Q${x},${plotH - h} ${x + r},${plotH - h} H${x + bw - r} Q${x + bw},${plotH - h} ${x + bw},${plotH - h + r} V${plotH} Z` : "";
            return /* @__PURE__ */ jsxs("g", { className: "yunui-column-bar", opacity: active == null || active === i ? 1 : 0.55, children: [
              path && /* @__PURE__ */ jsx("path", { d: path, fill: color }),
              i % k === 0 && /* @__PURE__ */ jsx("text", { x: band * i + band / 2, y: plotH + 15, textAnchor: "middle", fontSize: 11, fill: "var(--chart-ink)", style: { fontVariantNumeric: "tabular-nums" }, children: p.label })
            ] }, p.id);
          }),
          maxIdx >= 0 && max > 0 && !markers?.some((m) => m.id === data[maxIdx].id) && /* @__PURE__ */ jsx("text", { x: band * maxIdx + band / 2, y: y(max) - 5, textAnchor: "middle", fontSize: 11, fontWeight: 600, fill: "var(--text-primary, currentColor)", children: formatValue(max) }),
          markers?.map((m) => {
            const i = data.findIndex((p) => p.id === m.id);
            if (i < 0) return null;
            return /* @__PURE__ */ jsxs("g", { "data-marker": m.id, children: [
              /* @__PURE__ */ jsx("line", { x1: band * i + band / 2, x2: band * i + band / 2, y1: -4, y2: plotH, stroke: "var(--chart-marker)", shapeRendering: "crispEdges" }),
              /* @__PURE__ */ jsx("text", { x: band * i + band / 2 + 4, y: -3, fontSize: 10, fill: "var(--chart-ink)", children: m.label })
            ] }, m.id);
          }),
          /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: plotW, height: plotH, fill: "transparent", onPointerMove: onMove, onPointerLeave: () => setActive(null), "data-testid": "column-overlay" })
        ] }) }),
        d && active != null && /* @__PURE__ */ jsxs("div", { className: "yunui-metric-tip", role: "presentation", style: { top: 0, [flip ? "right" : "left"]: flip ? width - cx(active) + 10 : cx(active) + 10 }, "data-yunui": "column-tooltip", children: [
          /* @__PURE__ */ jsx("div", { className: "yunui-metric-tip-head", children: d.title ?? d.label }),
          /* @__PURE__ */ jsxs("div", { className: "yunui-metric-tip-row", children: [
            /* @__PURE__ */ jsx("span", { className: "yunui-metric-key", style: { background: color, width: 8, height: 8, borderRadius: 2 }, "aria-hidden": true }),
            /* @__PURE__ */ jsx("span", { className: "yunui-metric-tip-value", children: formatValue(d.value) }),
            unit && /* @__PURE__ */ jsx("span", { className: "yunui-metric-tip-label", children: unit })
          ] })
        ] }),
        /* @__PURE__ */ jsx("p", { id: `${uid}-d`, className: "yunui-metric-sr", "aria-live": "polite", children: d ? `${d.title ?? d.label}: ${formatValue(d.value)}${unit ? ` ${unit}` : ""}` : "" })
      ]
    }
  );
}

export { ColumnChart };
//# sourceMappingURL=chunk-T5WSO5XB.js.map
//# sourceMappingURL=chunk-T5WSO5XB.js.map