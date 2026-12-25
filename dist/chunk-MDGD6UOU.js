"use client";
import { AnimatedNumber } from './chunk-OYK6HHY2.js';
import { Sparkline } from './chunk-OF2PMZEL.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var STATE_TONE = {
  live: "accent",
  held: "neutral",
  idle: "accent"
};
function MetricHero({
  value,
  unit,
  label,
  state = "idle",
  decimals = 0,
  history,
  min,
  max,
  animate = false,
  labels,
  className
}) {
  const hasValue = value != null && Number.isFinite(value);
  const stateText = state === "live" ? labels?.live ?? "Live" : state === "held" ? labels?.held ?? "Held" : null;
  const spoken = `${label}: ${hasValue ? Number(value.toFixed(decimals)) : "\u2014"}${typeof unit === "string" ? ` ${unit}` : ""}${stateText ? `, ${stateText}` : ""}`;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "group",
      "aria-label": label,
      "data-state": state,
      className: cn("flex items-end justify-between gap-4", className),
      children: [
        /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-x-2 text-xs font-medium text-muted-foreground", children: [
            /* @__PURE__ */ jsx("span", { children: label }),
            stateText && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 whitespace-nowrap", children: [
              /* @__PURE__ */ jsx(
                "span",
                {
                  "aria-hidden": true,
                  className: "size-1.5 rounded-full",
                  style: {
                    backgroundColor: state === "live" ? "var(--success)" : "var(--color-muted-foreground)"
                  }
                }
              ),
              stateText
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "mt-1 flex items-baseline gap-1.5", children: [
            /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: cn("text-3xl leading-none tabular-nums", hasValue ? "font-semibold text-foreground" : "font-normal text-muted-foreground"), children: hasValue ? /* @__PURE__ */ jsx(AnimatedNumber, { value, decimals, immediate: animate ? void 0 : true }) : "\u2014" }),
            unit != null && /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "text-ui font-medium text-muted-foreground", children: unit })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: spoken })
        ] }),
        history && history.length >= 2 && /* @__PURE__ */ jsx(
          Sparkline,
          {
            data: history,
            min,
            max,
            tone: STATE_TONE[state],
            width: 120,
            height: 36,
            area: true,
            className: "shrink-0"
          }
        )
      ]
    }
  );
}

export { MetricHero };
//# sourceMappingURL=chunk-MDGD6UOU.js.map
//# sourceMappingURL=chunk-MDGD6UOU.js.map