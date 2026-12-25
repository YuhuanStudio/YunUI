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
      "z-50 overflow-hidden rounded-lg bg-foreground px-3 py-1.5 text-xs text-background shadow-raised",
      "motion-pop",
      className
    ),
    ...props
  }
) })); c.displayName = TooltipPrimitive.Content.displayName; return c; })();


export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
//# sourceMappingURL=chunk-BNRDXEMR.js.map
//# sourceMappingURL=chunk-BNRDXEMR.js.map