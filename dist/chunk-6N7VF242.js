"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs, jsx } from 'react/jsx-runtime';

var LABEL = {
  default: "bg-hover text-soft",
  secondary: "bg-hover text-soft",
  outline: "ring-1 ring-inset ring-border text-foreground"
};
var STATUS = {
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
  destructive: "text-error",
  info: "text-info"
};
function Badge({ className, variant = "default", icon, children, ...props }) {
  const status = variant in STATUS ? STATUS[variant] : void 0;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      "data-variant": variant,
      className: cn(
        "inline-flex h-5 shrink-0 items-center whitespace-nowrap text-2xs font-medium [&_svg]:size-3 [&_svg]:shrink-0",
        status ? "gap-1.5 text-soft" : cn("gap-1 rounded-full px-2", LABEL[variant]),
        className
      ),
      ...props,
      children: [
        status ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex shrink-0", status), children: icon || /* @__PURE__ */ jsx("span", { className: "size-1.5 rounded-full bg-current" }) }) : icon,
        children
      ]
    }
  );
}

export { Badge };
//# sourceMappingURL=chunk-6N7VF242.js.map
//# sourceMappingURL=chunk-6N7VF242.js.map