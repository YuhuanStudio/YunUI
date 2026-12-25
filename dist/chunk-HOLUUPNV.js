"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { Minus, Plus, AlertCircle } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var NumberInput = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, value, onChange, min, max, step = 1, error, disabled, labels, id, "aria-describedby": describedBy, ...props }, ref) => {
    const reactId = React.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    const clamp = (n) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
    const base = typeof value === "number" && !Number.isNaN(value) ? value : 0;
    const bump = (delta) => onChange?.(clamp(base + delta));
    const atMin = min != null && base <= min;
    const atMax = max != null && base >= max;
    const stepBtn = "flex h-10 w-10 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: cn(
            "relative flex items-stretch rounded-xl border border-border bg-background transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
            error ? "border-(--error) focus:border-(--error)" : "border-border",
            disabled && "opacity-50",
            className
          ),
          children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => bump(-step),
                disabled: disabled || atMin,
                "aria-label": labels?.decrement ?? "Decrease",
                className: cn(stepBtn, "rounded-l-xl"),
                children: /* @__PURE__ */ jsx(Minus, { className: "w-4 h-4" })
              }
            ),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                id: fieldId,
                type: "number",
                inputMode: "numeric",
                value: typeof value === "number" ? value : "",
                onChange: (e) => onChange?.(e.target.value === "" ? base : clamp(Number(e.target.value))),
                min,
                max,
                step,
                disabled,
                "aria-invalid": error ? true : void 0,
                "aria-describedby": describedByIds,
                className: "yunui-number w-full min-w-0 bg-transparent px-1 text-center text-base md:text-sm outline-none",
                ...props
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => bump(step),
                disabled: disabled || atMax,
                "aria-label": labels?.increment ?? "Increase",
                className: cn(stepBtn, "rounded-r-xl"),
                children: /* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" })
              }
            )
          ]
        }
      ),
      error && /* @__PURE__ */ jsxs("p", { id: errorId, className: "mt-1.5 flex items-start gap-1 text-xs leading-4 text-error", children: [
        /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": "true", className: "mt-px size-3 shrink-0" }),
        error
      ] })
    ] });
  }
); c.displayName = "NumberInput"; return c; })();


export { NumberInput };
//# sourceMappingURL=chunk-HOLUUPNV.js.map
//# sourceMappingURL=chunk-HOLUUPNV.js.map