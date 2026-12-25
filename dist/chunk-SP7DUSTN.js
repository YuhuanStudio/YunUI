"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsx } from 'react/jsx-runtime';

function Badge({ className, variant = "default", ...props }) {
  const variants = {
    default: "bg-muted text-foreground/80",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    error: "bg-error-soft text-error",
    info: "bg-info-soft text-info",
    // Structural (shadcn-compatible) variants:
    secondary: "bg-secondary text-secondary-foreground",
    outline: "border border-border text-foreground",
    destructive: "bg-error-soft text-error"
  };
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium",
        variants[variant],
        className
      ),
      ...props
    }
  );
}

export { Badge };
//# sourceMappingURL=chunk-SP7DUSTN.js.map
//# sourceMappingURL=chunk-SP7DUSTN.js.map