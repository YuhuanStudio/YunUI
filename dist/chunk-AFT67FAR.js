"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var TONE_VAR = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
function Gauge({
  value,
  size = 72,
  thickness = 6,
  tone = "accent",
  color,
  label,
  ariaLabel,
  counterClockwise = false,
  className
}) {
  const pct = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const stroke = color ?? TONE_VAR[tone];
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const dash = pct / 100 * c;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("relative inline-flex items-center justify-center", className),
      style: { width: size, height: size },
      role: "progressbar",
      "aria-label": typeof label === "string" ? label : ariaLabel,
      "aria-valuenow": Math.round(pct),
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      children: [
        /* @__PURE__ */ jsxs("svg", { width: size, height: size, className: "-rotate-90", children: [
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: size / 2,
              cy: size / 2,
              r,
              fill: "none",
              stroke: "var(--color-border)",
              strokeWidth: thickness
            }
          ),
          /* @__PURE__ */ jsx(
            "circle",
            {
              cx: size / 2,
              cy: size / 2,
              r,
              fill: "none",
              stroke,
              strokeWidth: thickness,
              strokeLinecap: "round",
              strokeDasharray: `${dash} ${c}`,
              className: "transition-[stroke-dasharray] duration-(--dur-slow) ease-out",
              transform: counterClockwise ? `scale(1,-1) translate(0,${-size})` : void 0
            }
          )
        ] }),
        label !== null && /* @__PURE__ */ jsx("span", { className: "absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums", children: label ?? `${Math.round(pct)}%` })
      ]
    }
  );
}

export { Gauge };
//# sourceMappingURL=chunk-AFT67FAR.js.map
//# sourceMappingURL=chunk-AFT67FAR.js.map