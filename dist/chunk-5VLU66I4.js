"use client";
import { MotionNumber } from './chunk-YPRWVEJZ.js';
import { cn } from './chunk-QPQLRDFA.js';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var TONES = {
  warning: "text-warning",
  success: "text-success",
  info: "text-info",
  error: "text-error",
  accent: "text-[color:var(--accent-ink,var(--accent))]",
  // Colour names from before the semantic ones.
  amber: "text-warning",
  emerald: "text-success",
  blue: "text-info",
  red: "text-error",
  purple: "text-[color:var(--accent-ink,var(--accent))]"
};
function StatCard({ icon: Icon, label, value: rawValue, subtext, trend, tone, delay = 0, compact = false, wrapSubtext, unit, className, style, inline: _inline, valueFirst: _valueFirst, ...props }) {
  const value = typeof rawValue === "string" || typeof rawValue === "number" ? /* @__PURE__ */ jsx(MotionNumber, { value: rawValue }) : rawValue;
  const up = (trend?.direction ?? (trend?.positive ? "up" : "down")) === "up";
  return /* @__PURE__ */ jsxs("div", { ...props, className: cn("stat-card min-w-0 animate-enter", compact ? "p-3" : "p-4", className), style: delay ? { animationDelay: `${delay}ms`, ...style } : style, children: [
    /* @__PURE__ */ jsxs("div", { className: "yunui-stat-toprow mb-1.5 flex min-w-0 items-center gap-1.5", children: [
      Icon && /* @__PURE__ */ jsx(Icon, { size: 14, "aria-hidden": true, className: "shrink-0 text-muted-foreground" }),
      /* @__PURE__ */ jsx("div", { className: "text-label min-w-0 break-words", children: label }),
      trend && /* @__PURE__ */ jsxs(
        "div",
        {
          className: cn(
            "ml-auto flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums",
            trend.neutral ? "text-muted-foreground" : trend.positive ? "text-success" : "text-error"
          ),
          children: [
            up ? /* @__PURE__ */ jsx(ArrowUpRight, { size: 14, "aria-hidden": true }) : /* @__PURE__ */ jsx(ArrowDownRight, { size: 14, "aria-hidden": true }),
            trend.label ?? `${Math.abs(trend.value).toFixed(1)}%`
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: cn("yunui-stat-value min-w-0 break-words text-2xl font-semibold tabular-nums tracking-tight", tone && TONES[tone]), children: [
      value,
      unit != null && unit !== false && /* @__PURE__ */ jsx("span", { className: "ms-1 text-sm font-normal tracking-normal text-muted-foreground", children: unit })
    ] }),
    (subtext || wrapSubtext === 2) && /* @__PURE__ */ jsx("div", { title: typeof subtext === "string" ? subtext : void 0, "data-wrap": wrapSubtext || void 0, className: "yunui-stat-sub mt-1 break-words text-xs text-muted-foreground", children: subtext })
  ] });
}

export { StatCard };
//# sourceMappingURL=chunk-5VLU66I4.js.map
//# sourceMappingURL=chunk-5VLU66I4.js.map