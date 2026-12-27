"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../lib/cn";

/** The bubble itself, under a Radix root. Apart from `tooltip.tsx`: a hover tip needs it and nothing else of there. */
export const TooltipBubble = React.forwardRef<
    React.ComponentRef<typeof TooltipPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, collisionPadding = 8, ...props }, ref) => (
    <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
            ref={ref}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className={cn(
                // Above every overlay (the palette is z-100): a tooltip belongs to whatever is being pointed at.
                "z-[120] max-w-[min(20rem,calc(100vw-1rem))] overflow-hidden break-words rounded-xl bg-foreground px-2 py-1 text-xs text-background shadow-raised",
                "motion-pop",
                className
            )}
            {...props}
        />
    </TooltipPrimitive.Portal>
));
TooltipBubble.displayName = TooltipPrimitive.Content.displayName;
