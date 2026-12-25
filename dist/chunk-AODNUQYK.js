"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs } from 'react/jsx-runtime';

function UnitValue({ value, unit, className, ...rest }) {
  return /* @__PURE__ */ jsxs("span", { "data-yunui": "unit-value", className: cn("tabular-nums", className), ...rest, children: [
    value,
    unit ? /* @__PURE__ */ jsxs("span", { className: "text-xs font-normal text-muted-foreground", children: [
      " ",
      unit
    ] }) : null
  ] });
}

export { UnitValue };
//# sourceMappingURL=chunk-AODNUQYK.js.map
//# sourceMappingURL=chunk-AODNUQYK.js.map