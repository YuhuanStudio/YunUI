"use client";
import { niceMax, linearTicks, compact } from './chunk-47BHZ46V.js';
import { useWidth, ChartEmpty, GridLine, axisText, ChartTooltip, Swatch, tooltipSide, consumeKey } from './chunk-I2OWC2QF.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useId, useMemo } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var M = { top: 14, right: 6, bottom: 22 };
function ColumnChart({ data, ariaLabel, height = 150, formatValue = (v) => compact(v), unit, color = "var(--chart-1)", markers, emptyLabel = "No data", className }) {
  const ref = useRef(null);
  const width = useWidth(ref, 480);
  const [active, setActive] = useState(null);
  const uid = useId().replace(/:/g, "");
  const max = useMemo(() => data.reduce((m, d2) => Math.max(m, d2.value), 0), [data]);
  const top = niceMax(max * 1.04 || 1);
  const ticks = linearTicks(0, top, Math.max(2, Math.min(4, Math.floor((height - 36) / 34))));
  const labels = ticks.map((t) => compact(t));
  const left = Math.max(26, Math.ceil(Math.max(...labels.map((l) => l.length)) * 6.4) + 12);
  const plotW = Math.max(40, width - left - M.right);
  const plotH = Math.max(40, height - M.top - M.bottom);
  const per = Math.max(1, Math.ceil(data.length / Math.max(1, Math.floor(plotW / 3))));
  const shown = useMemo(() => {
    if (per === 1) return data;
    const bins = [];
    for (let start = 0; start < data.length; start += per) {
      let peak = start;
      for (let i = start + 1; i < Math.min(start + per, data.length); i++) if (data[i].value > data[peak].value) peak = i;
      bins.push({ ...data[start], value: data[peak].value, peak });
    }
    return bins;
  }, [data, per]);
  const at = (i) => Math.floor(i / per);
  const n = Math.max(1, shown.length);
  const band = plotW / n;
  const bw = Math.max(2, Math.min(24, band - 3));
  const y = (v) => plotH - v / top * plotH;
  const maxLabel = Math.max(1, ...data.map((d2) => d2.label.length));
  const k = Math.max(1, Math.ceil((maxLabel * 6.4 + 10) / band));
  const maxIdx = max > 0 ? data.findIndex((d2) => d2.value === max) : -1;
  const column = (p, i) => {
    const h = Math.max(p.value > 0 ? 1 : 0, p.value / top * plotH);
    const x = band * i + (band - bw) / 2;
    const r = Math.min(4, bw / 2, h);
    const path = h > 0 ? `M${x},${plotH} V${plotH - h + r} Q${x},${plotH - h} ${x + r},${plotH - h} H${x + bw - r} Q${x + bw},${plotH - h} ${x + bw},${plotH - h + r} V${plotH} Z` : "";
    return /* @__PURE__ */ jsxs("g", { children: [
      path && /* @__PURE__ */ jsx("path", { d: path, fill: color }),
      i % k === 0 && /* @__PURE__ */ jsx("text", { ...axisText, x: band * i + band / 2, y: plotH + 15, textAnchor: "middle", children: p.label })
    ] }, p.id);
  };
  const columns = useMemo(() => shown.map(column), [shown, top, plotH, band, bw, k, color]);
  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.min(n - 1, Math.max(0, Math.floor((e.clientX - rect.left) / rect.width * n)));
    const bin = shown[i];
    setActive(data.length ? bin?.peak ?? i : null);
  };
  const onKey = (e) => {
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
    } else return;
    e.preventDefault();
  };
  const d = active != null ? data[active] : void 0;
  const cx = (i) => left + band * at(i) + band / 2;
  const edge = (i) => cx(i) > width - 40 ? "end" : "middle";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref,
      className: cn("yunui-metric rounded-md focus-ring", className),
      "data-yunui": "column-chart",
      role: "group",
      "aria-label": ariaLabel,
      tabIndex: 0,
      onKeyDown: onKey,
      onBlur: () => setActive(null),
      style: { height },
      children: [
        data.length === 0 ? /* @__PURE__ */ jsx(ChartEmpty, { children: emptyLabel }) : /* @__PURE__ */ jsx("svg", { width, height, role: "img", "aria-label": ariaLabel, style: { display: "block", overflow: "visible" }, children: /* @__PURE__ */ jsxs("g", { transform: `translate(${left},${M.top})`, children: [
          ticks.map((t, i) => /* @__PURE__ */ jsxs("g", { children: [
            /* @__PURE__ */ jsx(GridLine, { x2: plotW, y: y(t), base: i === 0 }),
            /* @__PURE__ */ jsx("text", { ...axisText, x: -8, y: y(t), textAnchor: "end", dominantBaseline: "middle", children: labels[i] })
          ] }, t)),
          /* @__PURE__ */ jsx("g", { className: "yunui-column-bar", opacity: active == null ? 1 : 0.55, children: columns }),
          active != null && data[active] && column(shown[at(active)], at(active)),
          maxIdx >= 0 && max > 0 && !markers?.some((m) => m.id === data[maxIdx].id) && /* @__PURE__ */ jsx("text", { ...axisText, x: band * at(maxIdx) + band / 2, y: y(max) - 5, textAnchor: edge(maxIdx), fontWeight: 600, fill: "var(--color-foreground)", children: formatValue(max) }),
          markers?.map((m) => {
            const i = data.findIndex((p) => p.id === m.id);
            if (i < 0) return null;
            return /* @__PURE__ */ jsxs("g", { "data-marker": m.id, children: [
              /* @__PURE__ */ jsx("line", { x1: band * at(i) + band / 2, x2: band * at(i) + band / 2, y1: -4, y2: plotH, stroke: "var(--chart-marker)", shapeRendering: "crispEdges" }),
              /* @__PURE__ */ jsx("text", { ...axisText, x: band * at(i) + band / 2 + (edge(i) === "end" ? -4 : 4), y: -3, textAnchor: edge(i) === "end" ? "end" : "start", children: m.label })
            ] }, m.id);
          }),
          /* @__PURE__ */ jsx("rect", { x: 0, y: 0, width: plotW, height: plotH, fill: "transparent", onPointerMove: onMove, onPointerLeave: () => setActive(null), "data-testid": "column-overlay" })
        ] }) }),
        d && active != null && /* @__PURE__ */ jsx(
          ChartTooltip,
          {
            "data-yunui": "column-tooltip",
            style: { top: 0, ...tooltipSide(cx(active), width, 10) },
            head: d.title ?? d.label,
            rows: [{ key: "v", mark: /* @__PURE__ */ jsx(Swatch, { shape: "square", color }), label: unit, value: formatValue(d.value) }]
          }
        ),
        /* @__PURE__ */ jsx("p", { id: `${uid}-d`, className: "yunui-metric-sr", "aria-live": "polite", children: d ? `${d.title ?? d.label}: ${formatValue(d.value)}${unit ? ` ${unit}` : ""}` : "" })
      ]
    }
  );
}

export { ColumnChart };
//# sourceMappingURL=chunk-MKEVGPIV.js.map
//# sourceMappingURL=chunk-MKEVGPIV.js.map