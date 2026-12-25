"use client";
import { StateMessage } from './chunk-WUQGJAHJ.js';
import { panelClass } from './chunk-RHJZMEB3.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useState, useLayoutEffect } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var TONE_VAR = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
var trackClass = "bg-selected";
var TRACK_VAR = "var(--color-selected)";
var axisText = { fontSize: 11, fill: "var(--chart-ink)", style: { fontVariantNumeric: "tabular-nums" } };
function GridLine({ x1 = 0, x2, y, base }) {
  return /* @__PURE__ */ jsx("line", { x1, x2, y1: y, y2: y, stroke: base ? "var(--chart-axis)" : "var(--chart-grid)", strokeWidth: 1, shapeRendering: "crispEdges" });
}
function useWidth(ref, fallback) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const next = Math.floor(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width || fallback;
}
function consumeKey(event) {
  event.preventDefault();
  event.stopPropagation();
}
function Swatch({ color, shape = "line", dashed, muted }) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      "aria-hidden": "true",
      "data-swatch": "",
      className: cn("inline-block shrink-0", shape === "line" ? cn("w-3 rounded-full", muted ? "h-0.5" : "h-[3px]") : "size-2 rounded-sm"),
      style: { background: dashed ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)` : color }
    }
  );
}
function tooltipSide(x, width, gap = 12) {
  return x > width / 2 ? { right: width - x + gap, maxWidth: Math.min(256, x - gap) } : { left: x + gap, maxWidth: Math.min(256, width - x - gap) };
}
function ChartTooltip({ head, rows, foot, className, ...props }) {
  return /* @__PURE__ */ jsxs("div", { role: "presentation", className: cn(panelClass, "pointer-events-none absolute w-max p-2 text-left text-xs", className), ...props, children: [
    head != null && /* @__PURE__ */ jsx("div", { className: "mb-1 truncate text-muted-foreground", children: head }),
    rows.map((row) => /* @__PURE__ */ jsxs("div", { "data-chart-tip-row": "", "data-focus": row.focus || void 0, className: "flex items-center gap-2", children: [
      row.mark,
      /* @__PURE__ */ jsx("span", { className: cn("min-w-0 flex-1 truncate", row.focus ? "text-foreground" : "text-muted-foreground"), children: row.label }),
      row.note != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-2xs text-muted-foreground tabular-nums", children: row.note }),
      /* @__PURE__ */ jsx("span", { className: "shrink-0 pl-1 text-right font-semibold tabular-nums", children: row.value })
    ] }, row.key)),
    foot != null && /* @__PURE__ */ jsx("div", { className: "mt-1 border-t border-hairline pt-1 text-soft", children: foot })
  ] });
}
function ChartLegend({ items, label, hint, onToggle, onPoint, className }) {
  return /* @__PURE__ */ jsx("div", { role: label ? "group" : void 0, "aria-label": label, className: cn("flex min-w-0 flex-wrap items-center text-xs", onToggle ? "-mx-1.5 gap-x-1" : "gap-x-4 gap-y-1", className), children: items.map((item) => {
    const content = /* @__PURE__ */ jsxs(Fragment, { children: [
      item.mark,
      item.label != null && /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: item.label }),
      item.value != null && /* @__PURE__ */ jsx("span", { className: "yunui-legend-value font-medium tabular-nums text-soft", children: item.value })
    ] });
    return onToggle ? (
      // not TextAction: a chart adds no transition of its own (its figure must stay still while data updates)
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          "aria-pressed": !item.off,
          title: hint,
          "data-off": item.off || void 0,
          className: cn("inline-flex h-6 max-w-full items-center gap-1.5 whitespace-nowrap rounded-md px-1.5 font-medium text-soft hover:bg-hover hover:text-foreground focus-ring", item.off && "opacity-50"),
          onClick: (e) => onToggle(item.key, e.shiftKey || e.altKey || e.metaKey),
          onPointerEnter: () => onPoint?.(item.key),
          onPointerLeave: () => onPoint?.(null),
          onFocus: () => onPoint?.(item.key),
          onBlur: () => onPoint?.(null),
          children: content
        },
        item.key
      )
    ) : /* @__PURE__ */ jsx("span", { className: "flex max-w-full items-center gap-1.5 text-muted-foreground", children: content }, item.key);
  }) });
}
function ChartEmpty({ children, className, ...props }) {
  return /* @__PURE__ */ jsx(StateMessage, { size: "panel", title: children, className: cn("h-full py-0", className), ...props });
}

export { ChartEmpty, ChartLegend, ChartTooltip, GridLine, Swatch, TONE_VAR, TRACK_VAR, axisText, consumeKey, tooltipSide, trackClass, useWidth };
//# sourceMappingURL=chunk-3MQJPDC4.js.map
//# sourceMappingURL=chunk-3MQJPDC4.js.map