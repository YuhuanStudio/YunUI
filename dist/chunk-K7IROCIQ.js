"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var Toolbar = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ label, variant = "floating", orientation = "horizontal", className, onKeyDown, children, ...props }, ref) => {
    const onKey = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      const next = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
      const prev = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
      if (![next, prev, "Home", "End"].includes(e.key)) return;
      const items = Array.from(
        e.currentTarget.querySelectorAll("button:not([disabled]), [role=button]:not([aria-disabled=true]), a[href]")
      );
      const at = items.indexOf(document.activeElement);
      if (at < 0) return;
      e.preventDefault();
      const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (at + (e.key === next ? 1 : -1) + items.length) % items.length;
      items[to]?.focus();
    };
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref,
        role: "toolbar",
        "aria-label": label,
        "aria-orientation": orientation,
        onKeyDown: onKey,
        className: cn(
          "flex items-center gap-0.5",
          orientation === "vertical" && "flex-col",
          // 4px + 36px items + 4px = 44px: the house control height for floating bars
          variant === "floating" && "h-11 rounded-full border border-border bg-background/80 px-1 shadow-raised backdrop-blur-xl",
          variant === "floating" && orientation === "vertical" && "h-auto w-11 px-0 py-1",
          className
        ),
        ...props,
        children
      }
    );
  }
); c.displayName = "Toolbar"; return c; })();


export { Toolbar };
//# sourceMappingURL=chunk-K7IROCIQ.js.map
//# sourceMappingURL=chunk-K7IROCIQ.js.map