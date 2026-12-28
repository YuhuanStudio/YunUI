"use client";
import { cn } from './chunk-QPQLRDFA.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function MetricBar({ icon, label, value, valueWidth, percentage, color, className }) {
  const shown = percentage > 0 ? Math.max(3, Math.min(100, percentage)) : 0;
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center gap-3", className), children: [
    icon !== false && icon,
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-1 gap-2", children: [
        /* @__PURE__ */ jsx("span", { title: typeof label === "string" ? label : void 0, className: "truncate text-ui font-medium", children: label }),
        value != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-end text-xs tabular-nums text-muted-foreground", style: valueWidth === void 0 ? void 0 : { minWidth: typeof valueWidth === "number" ? `${valueWidth}ch` : valueWidth }, children: value })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "isolate h-1.5 bg-selected rounded-full overflow-hidden", children: /* @__PURE__ */ jsx(
        "div",
        {
          role: "progressbar",
          "aria-label": typeof label === "string" ? label : void 0,
          "aria-valuenow": Math.max(0, Math.min(100, percentage)),
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          className: cn("yunui-bar-fill h-full w-full rounded-full transition-[translate] duration-(--dur-slow) ease-(--ease-standard) motion-reduce:transition-none translate-x-(--bar-back) rtl:-translate-x-(--bar-back)", !color && "bg-primary", !shown && "opacity-0"),
          style: { "--bar-back": `${shown - 100}%`, backgroundColor: color }
        }
      ) })
    ] })
  ] });
}

export { MetricBar };
//# sourceMappingURL=chunk-DVE4MECS.js.map
//# sourceMappingURL=chunk-DVE4MECS.js.map