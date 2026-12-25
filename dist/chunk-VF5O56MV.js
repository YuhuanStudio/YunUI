"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var controls = (root) => Array.from(root?.querySelectorAll("button:not([disabled]), [role=button]:not([aria-disabled=true]), a[href]") ?? []);
var Toolbar = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ label, variant = "floating", orientation = "horizontal", className, onKeyDown, onFocus, children, ...props }, ref) => {
    const inner = React.useRef(null);
    const setRef = React.useCallback(
      (node) => {
        inner.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref]
    );
    const stop = (current) => {
      const items = controls(inner.current);
      const keep = current && items.includes(current) ? current : items.find((el) => el.tabIndex === 0) ?? items[0];
      for (const el of items) el.tabIndex = el === keep ? 0 : -1;
    };
    React.useLayoutEffect(() => stop());
    const onKey = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      const next = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
      const prev = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
      if (![next, prev, "Home", "End"].includes(e.key)) return;
      const items = controls(e.currentTarget);
      const at = items.indexOf(document.activeElement);
      if (at < 0) return;
      e.preventDefault();
      const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (at + (e.key === next ? 1 : -1) + items.length) % items.length;
      items[to]?.focus();
    };
    return /* @__PURE__ */ jsx(
      "div",
      {
        ref: setRef,
        onFocus: (e) => {
          onFocus?.(e);
          stop(e.target);
        },
        role: "toolbar",
        "aria-label": label,
        "aria-orientation": orientation,
        onKeyDown: onKey,
        className: cn(
          "flex items-center gap-0.5",
          orientation === "vertical" && "flex-col",
          // 4px around 28px items: 36px, the height of a control. Fingers get 44.
          variant === "floating" && "h-9 max-w-full rounded-full border border-border bg-popover px-[3px] pointer-coarse:h-11 shadow-raised",
          variant === "floating" && orientation === "vertical" && "h-auto w-9 px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11",
          className
        ),
        ...props,
        children
      }
    );
  }
); c.displayName = "Toolbar"; return c; })();


export { Toolbar };
//# sourceMappingURL=chunk-VF5O56MV.js.map
//# sourceMappingURL=chunk-VF5O56MV.js.map