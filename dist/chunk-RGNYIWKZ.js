"use client";
import { useSlidingPill } from './chunk-22WRFMMH.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { jsxs, jsx } from 'react/jsx-runtime';

var Tabs = TabsPrimitive.Root;
var tabsListClass = (indicator, className) => cn(
  // max-w-full: inline-flex sizes to content, so without it a long tab
  // strip grows past its parent and drags the page sideways on narrow
  // screens instead of engaging its own overflow-x-auto.
  // `safe`: a strip too long to fit starts at its first tab, so none is cut off out of reach.
  "inline-flex h-9 max-w-full items-center [justify-content:safe_center] rounded-full bg-(--tray-track,var(--bg-elevated)) p-1 flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain",
  indicator && "relative",
  className
);
var tabsTriggerClass = (className) => cn(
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
);
function TabsPill({ ref }) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      ref,
      "aria-hidden": true,
      "data-yunui": "tabs-indicator",
      className: "pointer-events-none absolute left-0 top-0 h-(--pill-h) w-(--pill-w) translate-x-(--pill-x) translate-y-(--pill-y) rounded-full bg-(--tray-selected,var(--bg-card)) opacity-(--pill-o,0) ring-1 ring-(--tray-selected-ring,var(--border-subtle)) data-[ready=true]:transition-[translate,width,height] data-[ready=true]:duration-(--dur-slow) data-[ready=true]:ease-(--ease-standard) motion-reduce:transition-none!"
    }
  );
}
var TabsList = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, indicator = false, children, ...props }, forwarded) => {
    const { containerRef, pillRef } = useSlidingPill('[data-state="active"]', [indicator], "data-state");
    const setRef = React.useCallback(
      (node) => {
        containerRef.current = node;
        if (typeof forwarded === "function") forwarded(node);
        else if (forwarded) forwarded.current = node;
      },
      [forwarded, containerRef]
    );
    return /* @__PURE__ */ jsxs(
      TabsPrimitive.List,
      {
        ref: setRef,
        className: tabsListClass(indicator, className),
        ...props,
        children: [
          indicator && /* @__PURE__ */ jsx(TabsPill, { ref: pillRef }),
          children
        ]
      }
    );
  }
); yunuiPart.displayName = TabsPrimitive.List.displayName; return yunuiPart; })();

var TabsTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  TabsPrimitive.Trigger,
  {
    ref,
    className: tabsTriggerClass(className),
    ...props
  }
)); yunuiPart.displayName = TabsPrimitive.Trigger.displayName; return yunuiPart; })();

var TabsContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  TabsPrimitive.Content,
  {
    ref,
    className: cn("mt-4 focus-visible:outline-none", className),
    ...props
  }
)); yunuiPart.displayName = TabsPrimitive.Content.displayName; return yunuiPart; })();


export { Tabs, TabsContent, TabsList, TabsPill, TabsTrigger, tabsListClass, tabsTriggerClass };
//# sourceMappingURL=chunk-RGNYIWKZ.js.map
//# sourceMappingURL=chunk-RGNYIWKZ.js.map