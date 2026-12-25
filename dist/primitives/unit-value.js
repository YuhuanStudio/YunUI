"use client";
import { jsxs } from 'react/jsx-runtime';
import { cn } from '../lib/cn.js';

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
//# sourceMappingURL=unit-value.js.map
//# sourceMappingURL=unit-value.js.map