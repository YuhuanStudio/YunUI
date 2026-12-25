"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { jsx } from 'react/jsx-runtime';

var TooltipProvider = TooltipPrimitive.Provider;
var Tooltip = TooltipPrimitive.Root;
var TooltipTrigger = TooltipPrimitive.Trigger;
var TooltipContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, sideOffset = 4, collisionPadding = 8, ...props }, ref) => /* @__PURE__ */ jsx(TooltipPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  TooltipPrimitive.Content,
  {
    ref,
    sideOffset,
    collisionPadding,
    className: cn(
      // Above every overlay (the palette is z-100): a tooltip belongs to whatever is being pointed at.
      "z-[120] max-w-[min(20rem,calc(100vw-1rem))] overflow-hidden break-words rounded-xl bg-foreground px-2 py-1 text-xs text-background shadow-raised",
      "motion-pop",
      className
    ),
    ...props
  }
) })); c.displayName = TooltipPrimitive.Content.displayName; return c; })();


export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
//# sourceMappingURL=chunk-REREP2I7.js.map
//# sourceMappingURL=chunk-REREP2I7.js.map