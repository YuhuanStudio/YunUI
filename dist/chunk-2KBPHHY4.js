"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import { jsxs, jsx } from 'react/jsx-runtime';

var ScrollArea = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(
  ScrollAreaPrimitive.Root,
  {
    ref,
    className: cn("relative overflow-hidden", className),
    ...props,
    children: [
      /* @__PURE__ */ jsx(ScrollAreaPrimitive.Viewport, { className: "h-full w-full rounded-[inherit]", children }),
      /* @__PURE__ */ jsx(ScrollBar, {}),
      /* @__PURE__ */ jsx(ScrollAreaPrimitive.Corner, {})
    ]
  }
)); c.displayName = ScrollAreaPrimitive.Root.displayName; return c; })();

var ScrollBar = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, orientation = "vertical", ...props }, ref) => /* @__PURE__ */ jsx(
  ScrollAreaPrimitive.ScrollAreaScrollbar,
  {
    ref,
    orientation,
    className: cn(
      "flex touch-none select-none transition-colors",
      orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent p-[1px]",
      orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent p-[1px]",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(ScrollAreaPrimitive.ScrollAreaThumb, { className: "relative flex-1 rounded-full bg-border" })
  }
)); c.displayName = ScrollAreaPrimitive.ScrollAreaScrollbar.displayName; return c; })();


export { ScrollArea, ScrollBar };
//# sourceMappingURL=chunk-2KBPHHY4.js.map
//# sourceMappingURL=chunk-2KBPHHY4.js.map