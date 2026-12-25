"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function MetricBar({ icon, label, value, percentage, color, className }) {
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-3", className), children: [
    icon === false ? null : icon != null ? icon : /* @__PURE__ */ jsx("div", { className: cn("size-2 shrink-0 rounded-full", !color && "bg-primary"), style: { backgroundColor: color } }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-1 gap-2", children: [
        /* @__PURE__ */ jsx("span", { title: typeof label === "string" ? label : void 0, className: "truncate text-ui font-medium", children: label }),
        value != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: value })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "h-1.5 bg-selected rounded-full overflow-hidden", children: /* @__PURE__ */ jsx(
        "div",
        {
          role: "progressbar",
          "aria-label": typeof label === "string" ? label : void 0,
          "aria-valuenow": Math.max(0, Math.min(100, percentage)),
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          className: cn("yunui-bar-fill h-full rounded-full transition-[width] duration-(--dur-slow) ease-(--ease-standard)", !color && "bg-primary"),
          style: { width: `${percentage > 0 ? Math.max(3, Math.min(100, percentage)) : 0}%`, backgroundColor: color }
        }
      ) })
    ] })
  ] });
}

export { MetricBar };
//# sourceMappingURL=chunk-BY5TVYYH.js.map
//# sourceMappingURL=chunk-BY5TVYYH.js.map