"use client";
import { useScrollableTabStop } from './chunk-LELREKYN.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import { jsxs, jsx } from 'react/jsx-runtime';

var ScrollArea = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => {
  const viewport = React.useRef(null);
  const tabIndex = useScrollableTabStop(viewport, "both");
  return /* @__PURE__ */ jsxs(
    ScrollAreaPrimitive.Root,
    {
      ref,
      className: cn("relative overflow-hidden", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx(ScrollAreaPrimitive.Viewport, { ref: viewport, tabIndex, className: "h-full w-full rounded-[inherit] focus-ring-inset", children }),
        /* @__PURE__ */ jsx(ScrollBar, {}),
        /* @__PURE__ */ jsx(ScrollAreaPrimitive.Corner, {})
      ]
    }
  );
}); yunuiPart.displayName = ScrollAreaPrimitive.Root.displayName; return yunuiPart; })();

var ScrollBar = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, orientation = "vertical", ...props }, ref) => /* @__PURE__ */ jsx(
  ScrollAreaPrimitive.ScrollAreaScrollbar,
  {
    ref,
    orientation,
    className: cn(
      "flex touch-none select-none transition-colors",
      orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent p-[1px]",
      orientation === "horizontal" && // design-ok: clear space around the thumb
      "h-2.5 flex-col border-t border-t-transparent p-[1px]",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(ScrollAreaPrimitive.ScrollAreaThumb, { className: "relative flex-1 rounded-full bg-border" })
  }
)); yunuiPart.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName; return yunuiPart; })();


export { ScrollArea, ScrollBar };
//# sourceMappingURL=chunk-D2GBCENS.js.map
//# sourceMappingURL=chunk-D2GBCENS.js.map