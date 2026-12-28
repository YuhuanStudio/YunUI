"use client";
import { useKeptRef } from './chunk-KIVJMQSJ.js';
import { rovingIndex } from './chunk-7NZQUPSB.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var controls = (root) => Array.from(root?.querySelectorAll("button:not([disabled]), [role=button]:not([aria-disabled=true]), a[href]") ?? []);
var Toolbar = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ label, variant = "floating", surface = "bar", orientation = "horizontal", className, onKeyDown, onFocus, children, ...props }, ref) => {
    const inner = React.useRef(null);
    const setRef = useKeptRef(inner, ref);
    const stop = (current) => {
      const items = controls(inner.current);
      const keep = current && items.includes(current) ? current : items.find((el) => el.tabIndex === 0) ?? items[0];
      for (const el of items) el.tabIndex = el === keep ? 0 : -1;
    };
    React.useLayoutEffect(() => stop());
    const onKey = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      const items = controls(e.currentTarget);
      const at = items.indexOf(document.activeElement);
      const to = at < 0 ? null : rovingIndex(e.key, at, items.length, orientation);
      if (to === null) return;
      e.preventDefault();
      items[to]?.focus();
    };
    const capsules = surface === "capsules";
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
        "data-surface": capsules ? "capsules" : void 0,
        className: cn(
          "flex items-center gap-0.5",
          orientation === "vertical" && "flex-col",
          capsules && "pointer-events-none max-w-full gap-2",
          // 4px around 28px items: 36px, the height of a control. Fingers get 44.
          !capsules && variant === "floating" && "h-9 max-w-full rounded-full border border-border bg-popover px-[3px] pointer-coarse:h-11 shadow-raised",
          !capsules && variant === "floating" && orientation === "vertical" && "h-auto w-9 px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11",
          className
        ),
        ...props,
        children: capsules ? React.Children.toArray(children).map((child, at) => /* @__PURE__ */ jsx(
          "div",
          {
            "data-toolbar-capsule": "",
            className: cn(
              "pointer-events-auto flex h-9 min-w-0 items-center justify-center gap-0.5 whitespace-nowrap rounded-full border border-border bg-popover px-[3px] text-xs text-foreground shadow-raised empty:hidden pointer-coarse:h-11",
              // words on their own need room at the ends and give way first; controls bring their own
              "[&:has(button,a,[role=button],>*>*)]:shrink-0 [&:not(:has(button,a,[role=button]))]:px-3 [&>span]:min-w-0 [&>span]:truncate",
              orientation === "vertical" && "h-auto w-9 flex-col px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11"
            ),
            children: child
          },
          React.isValidElement(child) && child.key != null ? child.key : at
        )) : children
      }
    );
  }
); yunuiPart.displayName = "Toolbar"; return yunuiPart; })();


export { Toolbar };
//# sourceMappingURL=chunk-XNRACAXS.js.map
//# sourceMappingURL=chunk-XNRACAXS.js.map