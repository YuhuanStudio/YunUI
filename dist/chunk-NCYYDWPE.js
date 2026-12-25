"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var Popover = PopoverPrimitive.Root;
var PopoverTrigger = PopoverPrimitive.Trigger;
var PopoverContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, align = "center", sideOffset = 4, ...props }, ref) => /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  PopoverPrimitive.Content,
  {
    ref,
    align,
    sideOffset,
    side: "bottom",
    className: cn(
      "z-50 origin-(--radix-popover-content-transform-origin) overflow-y-auto max-h-(--radix-popover-content-available-height) min-w-[240px] max-w-[98vw] rounded-2xl border border-border bg-popover p-2 text-sm text-popover-foreground shadow-lg shadow-black/5 focus-visible:outline-none motion-pop",
      className
    ),
    ...props
  }
) })); c.displayName = PopoverPrimitive.Content.displayName; return c; })();

var PopoverClose2 = PopoverPrimitive.PopoverClose;
var PopoverAnchor = PopoverPrimitive.Anchor;

export { Popover, PopoverAnchor, PopoverClose2 as PopoverClose, PopoverContent, PopoverTrigger };
//# sourceMappingURL=chunk-NCYYDWPE.js.map
//# sourceMappingURL=chunk-NCYYDWPE.js.map