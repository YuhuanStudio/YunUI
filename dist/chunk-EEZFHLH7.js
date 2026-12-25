"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var Chip = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, pressed = false, asChild, children, ...props }, ref) => {
    const classes = cn(
      "inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors [&>svg]:size-3.5 [&>svg]:shrink-0",
      "focus-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      pressed ? "bg-primary text-primary-foreground" : "bg-hover text-muted-foreground hover:bg-selected hover:text-foreground",
      className
    );
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        ...props,
        ...ref ? { ref } : {},
        className: cn(classes, children.props.className),
        "aria-pressed": pressed
      });
    }
    return /* @__PURE__ */ jsx("button", { ref, type: "button", "aria-pressed": pressed, className: classes, ...props, children });
  }
); c.displayName = "Chip"; return c; })();

function StatusIndicator({
  status = "neutral",
  pulse = false,
  className,
  children,
  ...props
}) {
  const color = {
    online: "bg-(--success)",
    // Token, not `zinc-400`: every other state in this map is token-driven,
    // and a raw palette value would not follow a theme.
    offline: "bg-muted-foreground/60",
    busy: "bg-(--error)",
    away: "bg-(--warning)",
    neutral: "bg-muted-foreground"
  }[status];
  return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-center gap-1.5 text-sm", className), ...props, children: [
    /* @__PURE__ */ jsxs("span", { className: "relative flex h-2 w-2 shrink-0", children: [
      pulse && /* @__PURE__ */ jsx(
        "span",
        {
          "aria-hidden": "true",
          className: cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", color)
        }
      ),
      /* @__PURE__ */ jsx("span", { className: cn("relative inline-flex h-2 w-2 rounded-full", color) })
    ] }),
    children
  ] });
}

export { Chip, StatusIndicator };
//# sourceMappingURL=chunk-EEZFHLH7.js.map
//# sourceMappingURL=chunk-EEZFHLH7.js.map