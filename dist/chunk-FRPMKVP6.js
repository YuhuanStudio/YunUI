"use client";
import { cn } from './chunk-C6SLNSSK.js';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var Chip = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, pressed = false, asChild, children, ...props }, ref) => {
    const classes = cn(
      "inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors [&>svg]:size-3.5 [&>svg]:shrink-0",
      "focus-ring-inset",
      "disabled:cursor-not-allowed disabled:opacity-50",
      pressed ? "bg-primary text-primary-foreground" : "bg-hover text-muted-foreground hover:bg-selected hover:text-foreground",
      className
    );
    if (asChild && React.isValidElement(children)) {
      return React.cloneElement(children, {
        ...props,
        ...ref ? { ref } : {},
        className: cn(classes, children.props.className),
        // a link is not pressed: it is the current one
        ..."href" in children.props ? { "aria-current": pressed ? "true" : void 0 } : { "aria-pressed": pressed }
      });
    }
    return /* @__PURE__ */ jsx("button", { ref, type: "button", "aria-pressed": pressed, className: classes, ...props, children });
  }
); yunuiPart.displayName = "Chip"; return yunuiPart; })();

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
    offline: "bg-faint",
    busy: "bg-(--error)",
    away: "bg-(--warning)",
    neutral: "bg-muted-foreground"
  }[status];
  return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-center gap-1.5 text-ui text-soft", className), ...props, children: [
    /* @__PURE__ */ jsxs("span", { className: "relative flex size-1.5 shrink-0", children: [
      pulse && /* @__PURE__ */ jsx(
        "span",
        {
          "aria-hidden": "true",
          className: cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", color)
        }
      ),
      /* @__PURE__ */ jsx("span", { className: cn("relative inline-flex size-1.5 rounded-full", color) })
    ] }),
    children
  ] });
}

export { Chip, StatusIndicator };
//# sourceMappingURL=chunk-FRPMKVP6.js.map
//# sourceMappingURL=chunk-FRPMKVP6.js.map