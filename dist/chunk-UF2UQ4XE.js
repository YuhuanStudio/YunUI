"use client";
import { MotionNumber } from './chunk-J2Y5WQEP.js';
import { cn } from './chunk-B6TUHL4I.js';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

var SEMANTIC_TONES = {
  warning: { card: "surface-warning", value: "text-warning" },
  success: { card: "surface-success", value: "text-success" },
  info: { card: "surface-info", value: "text-info" },
  error: { card: "surface-error", value: "text-error" },
  // No `.text-accent` helper exists (unlike the four status tones), so the
  // value colour reads the token directly rather than a dead utility class.
  accent: { card: "border-accent-soft bg-accent-soft", value: "text-(--accent)" }
};
var TONES = {
  ...SEMANTIC_TONES,
  // Legacy colour-named aliases.
  amber: SEMANTIC_TONES.warning,
  emerald: SEMANTIC_TONES.success,
  blue: SEMANTIC_TONES.info,
  red: SEMANTIC_TONES.error,
  purple: SEMANTIC_TONES.accent
};
function StatCard({ icon: Icon, label, value: rawValue, subtext, trend, tone, delay = 0, inline = false, valueFirst = false, compact = false, className }) {
  const toneCfg = tone ? TONES[tone] : void 0;
  const showTopRow = Boolean(Icon || trend);
  const surface = cn("stat-card min-w-0 animate-enter", compact ? "p-3" : "p-4", toneCfg?.card, className);
  const enterStyle = delay ? { animationDelay: `${delay}ms` } : void 0;
  const trendMark = trend && /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(
        "flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums",
        trend.neutral ? "text-muted-foreground" : trend.positive ? "text-success" : "text-error"
      ),
      children: [
        (trend.direction ?? (trend.positive ? "up" : "down")) === "up" ? /* @__PURE__ */ jsx(ArrowUpRight, { size: 14, "aria-hidden": true }) : /* @__PURE__ */ jsx(ArrowDownRight, { size: 14, "aria-hidden": true }),
        trend.label ?? `${Math.abs(trend.value).toFixed(1)}%`
      ]
    }
  );
  const topRow = showTopRow ? /* @__PURE__ */ jsxs("div", { className: "yunui-stat-toprow mb-3 flex items-start justify-between gap-2", children: [
    Icon ? /* @__PURE__ */ jsx("div", { className: "yunui-stat-icon flex size-7 items-center justify-center rounded-lg bg-tile", children: /* @__PURE__ */ jsx(Icon, { size: 14, className: "text-muted-foreground" }) }) : /* @__PURE__ */ jsx("span", {}),
    trendMark
  ] }) : null;
  const ink = toneCfg ? "text-soft" : "text-muted-foreground";
  const value = typeof rawValue === "string" || typeof rawValue === "number" ? /* @__PURE__ */ jsx(MotionNumber, { value: rawValue }) : rawValue;
  const labelEl = /* @__PURE__ */ jsx("div", { className: cn("text-label min-w-0 break-words", toneCfg && "text-soft!"), children: label });
  const valueEl = /* @__PURE__ */ jsx("div", { className: cn("yunui-stat-value min-w-0 break-words text-2xl font-semibold tabular-nums tracking-tight", toneCfg?.value), children: value });
  const note = subtext && /* @__PURE__ */ jsx("div", { title: typeof subtext === "string" ? subtext : void 0, className: cn("yunui-stat-sub mt-1 text-xs", ink), children: subtext });
  if (inline) {
    return /* @__PURE__ */ jsxs("div", { className: surface, style: enterStyle, children: [
      /* @__PURE__ */ jsxs("div", { className: cn("mb-1 flex min-w-0 items-center gap-1.5", ink), children: [
        Icon && /* @__PURE__ */ jsx(Icon, { size: 14, "aria-hidden": true, className: "shrink-0" }),
        labelEl,
        trendMark && /* @__PURE__ */ jsx("div", { className: "ml-auto", children: trendMark })
      ] }),
      valueEl,
      note
    ] });
  }
  return /* @__PURE__ */ jsxs("div", { className: surface, style: enterStyle, children: [
    topRow,
    valueFirst ? /* @__PURE__ */ jsxs(Fragment, { children: [
      valueEl,
      /* @__PURE__ */ jsx("div", { className: "mt-1", children: labelEl })
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { className: "mb-1", children: labelEl }),
      valueEl
    ] }),
    note
  ] });
}

export { StatCard };
//# sourceMappingURL=chunk-UF2UQ4XE.js.map
//# sourceMappingURL=chunk-UF2UQ4XE.js.map