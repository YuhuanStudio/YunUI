"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsxs } from 'react/jsx-runtime';

function Badge({ className, variant = "default", icon, children, ...props }) {
  const variants = {
    default: "bg-hover text-soft",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    error: "bg-error-soft text-error",
    info: "bg-info-soft text-info",
    // Structural (shadcn-compatible) variants:
    secondary: "bg-hover text-soft",
    outline: "ring-1 ring-inset ring-border text-foreground",
    destructive: "bg-error-soft text-error"
  };
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: cn(
        "inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-1.5 text-2xs font-medium [&>svg]:size-3 [&>svg]:shrink-0",
        variants[variant],
        className
      ),
      ...props,
      children: [
        icon,
        children
      ]
    }
  );
}

export { Badge };
//# sourceMappingURL=chunk-KOVRVDTN.js.map
//# sourceMappingURL=chunk-KOVRVDTN.js.map