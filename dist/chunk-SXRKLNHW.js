"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { jsxs, jsx } from 'react/jsx-runtime';

var Tabs = TabsPrimitive.Root;
var TabsList = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ className, indicator = false, children, ...props }, forwarded) => {
    const innerRef = React.useRef(null);
    const [box, setBox] = React.useState(null);
    const [armed, setArmed] = React.useState(false);
    const setRef = React.useCallback(
      (node) => {
        innerRef.current = node;
        if (typeof forwarded === "function") forwarded(node);
        else if (forwarded) forwarded.current = node;
      },
      [forwarded]
    );
    React.useLayoutEffect(() => {
      if (!indicator) return;
      const list = innerRef.current;
      if (!list) return;
      const measure = () => {
        const el = list.querySelector('[data-state="active"]');
        setBox(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null);
      };
      measure();
      const mo = new MutationObserver(measure);
      mo.observe(list, { attributes: true, attributeFilter: ["data-state"], subtree: true, childList: true });
      const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
      ro?.observe(list);
      return () => {
        mo.disconnect();
        ro?.disconnect();
      };
    }, [indicator]);
    React.useEffect(() => {
      if (box && !armed) {
        const id = requestAnimationFrame(() => setArmed(true));
        return () => cancelAnimationFrame(id);
      }
    }, [box, armed]);
    return /* @__PURE__ */ jsxs(
      TabsPrimitive.List,
      {
        ref: setRef,
        className: cn(
          // max-w-full: inline-flex sizes to content, so without it a long tab
          // strip grows past its parent and drags the page sideways on narrow
          // screens instead of engaging its own overflow-x-auto.
          // `safe`: a strip too long to fit starts at its first tab, so none is cut off out of reach.
          "inline-flex h-9 max-w-full items-center [justify-content:safe_center] rounded-full bg-(--tray-track,var(--bg-elevated)) p-1 flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain",
          indicator && "relative",
          className
        ),
        ...props,
        children: [
          indicator && box && /* @__PURE__ */ jsx(
            "span",
            {
              "aria-hidden": true,
              "data-yunui": "tabs-indicator",
              className: cn(
                "pointer-events-none absolute left-0 top-0 rounded-full bg-(--tray-selected,var(--bg-card)) ring-1 ring-(--tray-selected-ring,var(--border-subtle))",
                armed && "transition-[transform,width,height] duration-(--dur-slow) ease-(--ease-standard) motion-reduce:transition-none"
              ),
              style: { width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` }
            }
          ),
          children
        ]
      }
    );
  }
); c.displayName = TabsPrimitive.List.displayName; return c; })();

var TabsTrigger = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  TabsPrimitive.Trigger,
  {
    ref,
    className: cn(
      "inline-flex items-center justify-center gap-1.5 h-full whitespace-nowrap rounded-full px-3 text-ui font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
      "focus-ring",
      "disabled:pointer-events-none disabled:opacity-50",
      "data-[state=active]:bg-(--tray-selected,var(--bg-card)) data-[state=active]:shadow-xs",
      // Inactive tabs sit on bg-muted. The general muted-foreground token
      // is intentionally subtle and can fall just below WCAG AA on that
      // tinted surface, so tabs use a stronger foreground blend.
      "data-[state=inactive]:text-soft data-[state=inactive]:hover:text-foreground",
      "yunui-tab-trigger relative z-10",
      className
    ),
    ...props
  }
)); c.displayName = TabsPrimitive.Trigger.displayName; return c; })();

var TabsContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  TabsPrimitive.Content,
  {
    ref,
    className: cn("mt-4 focus-visible:outline-none", className),
    ...props
  }
)); c.displayName = TabsPrimitive.Content.displayName; return c; })();


export { Tabs, TabsContent, TabsList, TabsTrigger };
//# sourceMappingURL=chunk-SXRKLNHW.js.map
//# sourceMappingURL=chunk-SXRKLNHW.js.map