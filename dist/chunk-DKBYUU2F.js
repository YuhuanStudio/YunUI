"use client";
import { MotionNumber } from './chunk-CEFDZLYZ.js';
import { cn } from './chunk-HB7CGNBN.js';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var SEMANTIC_TONES = {
  warning: { card: "border-warning-soft bg-warning-soft", value: "text-warning" },
  success: { card: "border-success-soft bg-success-soft", value: "text-success" },
  info: { card: "border-info-soft bg-info-soft", value: "text-info" },
  error: { card: "border-error-soft bg-error-soft", value: "text-error" },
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
  const surface = compact ? "card p-4" : "stat-card p-5";
  const topRow = showTopRow ? /* @__PURE__ */ jsxs("div", { className: "yunui-stat-toprow flex items-start justify-between mb-4", children: [
    Icon ? /* @__PURE__ */ jsx("div", { className: "yunui-stat-icon w-10 h-10 rounded-xl bg-tile flex items-center justify-center", children: /* @__PURE__ */ jsx(Icon, { size: 20, strokeWidth: 1.5, className: "text-muted-foreground" }) }) : /* @__PURE__ */ jsx("span", {}),
    trend && /* @__PURE__ */ jsxs(
      "div",
      {
        className: cn(
          "flex items-center gap-1 text-xs font-medium",
          trend.neutral ? "text-muted-foreground" : trend.positive ? "text-success" : "text-error"
        ),
        children: [
          (trend.direction ?? (trend.positive ? "up" : "down")) === "up" ? /* @__PURE__ */ jsx(ArrowUpRight, { size: 14 }) : /* @__PURE__ */ jsx(ArrowDownRight, { size: 14 }),
          trend.label ?? `${Math.abs(trend.value).toFixed(1)}%`
        ]
      }
    )
  ] }) : null;
  const mutedInk = toneCfg ? "text-foreground/75" : "text-muted-foreground";
  const value = typeof rawValue === "string" || typeof rawValue === "number" ? /* @__PURE__ */ jsx(MotionNumber, { value: rawValue }) : rawValue;
  if (inline) {
    return /* @__PURE__ */ jsxs("div", { className: cn("card p-4", toneCfg?.card, className), children: [
      /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-2 text-sm", mutedInk), children: [
        Icon && /* @__PURE__ */ jsx(Icon, { size: 18 }),
        /* @__PURE__ */ jsx("span", { children: label })
      ] }),
      /* @__PURE__ */ jsx("div", { className: cn("yunui-stat-value text-2xl font-semibold mt-2", toneCfg?.value ?? "text-foreground"), children: value })
    ] });
  }
  if (valueFirst) {
    return /* @__PURE__ */ jsxs(
      "div",
      {
        className: cn(surface, "animate-enter", toneCfg?.card, className),
        style: delay ? { animationDelay: `${delay}ms` } : void 0,
        children: [
          topRow,
          /* @__PURE__ */ jsx("div", { className: cn("yunui-stat-value text-2xl font-semibold mb-1", toneCfg?.value), children: value }),
          /* @__PURE__ */ jsx("div", { className: cn("text-sm", mutedInk), children: label }),
          subtext && /* @__PURE__ */ jsx("div", { title: typeof subtext === "string" ? subtext : void 0, className: cn("yunui-stat-sub text-xs mt-1", toneCfg ? "text-foreground/75" : "text-muted-foreground"), children: subtext })
        ]
      }
    );
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn(surface, "animate-enter", toneCfg?.card, className),
      style: delay ? { animationDelay: `${delay}ms` } : void 0,
      children: [
        topRow,
        /* @__PURE__ */ jsx("div", { className: "text-label mb-1", children: label }),
        /* @__PURE__ */ jsx("div", { className: cn("yunui-stat-value text-2xl font-semibold tracking-tight", toneCfg?.value), children: value }),
        subtext && /* @__PURE__ */ jsx("div", { title: typeof subtext === "string" ? subtext : void 0, className: "yunui-stat-sub text-caption mt-1", children: subtext })
      ]
    }
  );
}

export { StatCard };
//# sourceMappingURL=chunk-DKBYUU2F.js.map
//# sourceMappingURL=chunk-DKBYUU2F.js.map