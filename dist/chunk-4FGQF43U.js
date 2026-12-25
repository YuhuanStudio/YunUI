"use client";
import { TONE_VAR, TRACK_VAR } from './chunk-BDD6R3LG.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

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
      "aria-label": typeof label === "string" ? label : ariaLabel ?? "Progress",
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
              stroke: TRACK_VAR,
              strokeWidth: thickness
            }
          ),
          /* @__PURE__ */ jsx(
            "circle",
            {
              opacity: pct > 0 ? 1 : 0,
              cx: size / 2,
              cy: size / 2,
              r,
              fill: "none",
              stroke,
              strokeWidth: thickness,
              strokeLinecap: "round",
              strokeDasharray: `${dash} ${c}`,
              className: "transition-[stroke-dasharray] duration-(--dur-slow) ease-out motion-reduce:transition-none",
              transform: counterClockwise ? `scale(1,-1) translate(0,${-size})` : void 0
            }
          )
        ] }),
        label !== null && /* @__PURE__ */ jsx("span", { className: cn("absolute inset-0 flex items-center justify-center text-center font-semibold tabular-nums", size < 56 ? "text-2xs" : size < 72 ? "text-xs" : "text-sm"), children: label ?? `${Math.round(pct)}%` })
      ]
    }
  );
}

export { Gauge };
//# sourceMappingURL=chunk-4FGQF43U.js.map
//# sourceMappingURL=chunk-4FGQF43U.js.map