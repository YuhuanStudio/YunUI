"use client";
import { IconAction, fieldBoxClass, FieldError } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { Minus, Plus } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var NumberInput = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, value: valueProp, defaultValue, onChange: onChangeProp, min, max, step = 1, error, disabled, labels, id, "aria-describedby": describedBy, ...props }, ref) => {
    const [own, setOwn] = React.useState(defaultValue);
    const uncontrolled = valueProp === void 0 && defaultValue !== void 0;
    const value = uncontrolled ? own : valueProp;
    const onChange = (next) => {
      if (uncontrolled) setOwn(next);
      onChangeProp?.(next);
    };
    const reactId = React.useId();
    const fieldId = id ?? reactId;
    const errorId = error ? `${fieldId}-error` : void 0;
    const describedByIds = [describedBy, errorId].filter(Boolean).join(" ") || void 0;
    const clamp = (n) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
    const base = typeof value === "number" && !Number.isNaN(value) ? value : 0;
    const bump = (delta) => onChange(clamp(base + delta));
    const atMin = min != null && base <= min;
    const atMax = max != null && base >= max;
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs(
        "div",
        {
          className: cn(
            fieldBoxClass({ invalid: !!error, disabled }),
            className
          ),
          children: [
            /* @__PURE__ */ jsx(IconAction, { label: labels?.decrement ?? "Decrease", onClick: () => bump(-step), disabled: disabled || atMin, className: "mx-1", children: /* @__PURE__ */ jsx(Minus, { "aria-hidden": true }) }),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref,
                id: fieldId,
                type: "number",
                inputMode: "numeric",
                value: typeof value === "number" ? value : "",
                onChange: (e) => onChange(e.target.value === "" ? base : clamp(Number(e.target.value))),
                min,
                max,
                step,
                disabled,
                "aria-invalid": error ? true : void 0,
                "aria-describedby": describedByIds,
                className: "yunui-number h-full w-full min-w-0 bg-transparent px-1 text-center text-base md:text-sm outline-none",
                ...props
              }
            ),
            /* @__PURE__ */ jsx(IconAction, { label: labels?.increment ?? "Increase", onClick: () => bump(step), disabled: disabled || atMax, className: "mx-1", children: /* @__PURE__ */ jsx(Plus, { "aria-hidden": true }) })
          ]
        }
      ),
      error && /* @__PURE__ */ jsx(FieldError, { id: errorId, children: error })
    ] });
  }
); yunuiPart.displayName = "NumberInput"; return yunuiPart; })();


export { NumberInput };
//# sourceMappingURL=chunk-O324CDMY.js.map
//# sourceMappingURL=chunk-O324CDMY.js.map