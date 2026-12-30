"use client";
import { cn } from './chunk-QPQLRDFA.js';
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

var INK = { online: "text-(--success)", offline: "text-faint", busy: "text-(--error)", away: "text-(--warning)", neutral: "text-muted-foreground", info: "text-(--info)" };
var SHAPES = {
  dot: /* @__PURE__ */ jsx("circle", { cx: "4", cy: "4", r: "3.5", fill: "currentColor" }),
  ring: /* @__PURE__ */ jsx("circle", { cx: "4", cy: "4", r: "3", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }),
  paused: /* @__PURE__ */ jsx("path", { fill: "currentColor", d: "M1 0h2v8H1zM5 0h2v8H5z" }),
  dash: /* @__PURE__ */ jsx("rect", { y: "3", width: "8", height: "2", rx: "1", fill: "currentColor" })
};
function StatusIndicator({
  status = "neutral",
  pulse = false,
  shape,
  label,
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
    neutral: "bg-muted-foreground",
    info: "bg-(--info)"
  }[status];
  const size = shape ? "size-2" : "size-1.5";
  const drawn = (extra) => shape ? /* @__PURE__ */ jsx("svg", { "aria-hidden": "true", viewBox: "0 0 8 8", className: cn(size, INK[status], extra), children: SHAPES[shape] }) : /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: cn("inline-flex rounded-full", size, color, extra) });
  return /* @__PURE__ */ jsxs("span", { className: cn("inline-flex items-center gap-1.5 text-ui text-soft", className), ...props, children: [
    /* @__PURE__ */ jsxs("span", { "data-shape": shape, role: label ? "img" : void 0, "aria-label": label, title: label, className: cn("relative flex shrink-0", size), children: [
      pulse && drawn("absolute animate-ping opacity-75 motion-reduce:hidden"),
      drawn("relative")
    ] }),
    children
  ] });
}

export { Chip, StatusIndicator };
//# sourceMappingURL=chunk-VIJINFPK.js.map
//# sourceMappingURL=chunk-VIJINFPK.js.map