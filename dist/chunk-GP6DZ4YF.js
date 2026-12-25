"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var Button = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, variant = "default", size = "md", loading, disabled, asChild, children, ...props }, ref) => {
    const variantMap = {
      default: "btn-primary",
      primary: "btn-primary",
      secondary: "btn-secondary",
      ghost: "btn-ghost",
      link: "btn-link hit-area",
      accent: "btn-accent",
      brand: "btn-brand",
      outline: "btn-outline",
      amber: "btn-amber",
      red: "btn-red",
      destructive: "btn-red"
    };
    const variantClass = variantMap[variant] || variantMap.default;
    const sizes = {
      xs: "btn-xs",
      sm: "btn-sm",
      md: "",
      lg: "btn-lg",
      icon: "w-9 h-9 p-0"
    };
    const classes = cn("btn", variantClass, sizes[size], className);
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        className: cn(classes, children.props.className)
      });
    }
    return /* @__PURE__ */ jsxs(
      "button",
      {
        ref,
        disabled: disabled || loading,
        className: classes,
        ...props,
        children: [
          loading && /* @__PURE__ */ jsx(Loader2, { "aria-hidden": true, className: "size-4 animate-spin" }),
          children
        ]
      }
    );
  }
); c.displayName = "Button"; return c; })();


export { Button };
//# sourceMappingURL=chunk-GP6DZ4YF.js.map
//# sourceMappingURL=chunk-GP6DZ4YF.js.map