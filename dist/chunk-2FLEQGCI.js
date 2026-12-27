"use client";
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { X } from 'lucide-react';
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
function BadgeImpl({ className, variant = "default", icon, size = "sm", onRemove, removeLabel, children, ...props }) {
  const status = variant in STATUS ? STATUS[variant] : void 0;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      "data-variant": variant,
      className: cn(
        "inline-flex items-center font-medium",
        size === "sm" ? "h-5 shrink-0 whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0" : "h-6 max-w-full",
        status ? "gap-1.5 text-xs text-soft" : cn("gap-1 rounded-full", size === "sm" ? "px-2 text-2xs" : "px-2.5 text-xs", LABEL[variant]),
        className
      ),
      ...props,
      children: [
        !status ? icon : icon ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex shrink-0", status), children: icon }) : /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("size-1.5 shrink-0 rounded-full bg-current", status) }),
        typeof children === "string" && (size === "md" || onRemove) ? /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", title: children, children }) : children,
        onRemove && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onRemove,
            "aria-label": removeLabel ?? "Remove",
            className: "hit-area -mr-1 shrink-0 rounded-full p-0.5 text-muted-foreground hover:bg-selected hover:text-foreground focus-ring",
            children: /* @__PURE__ */ jsx(X, { "aria-hidden": true, className: "h-3 w-3" })
          }
        )
      ]
    }
  );
}
var Badge = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.memo(BadgeImpl); yunuiPart.displayName = "Badge"; return yunuiPart; })();


export { Badge };
//# sourceMappingURL=chunk-2FLEQGCI.js.map
//# sourceMappingURL=chunk-2FLEQGCI.js.map