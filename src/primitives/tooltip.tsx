"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../lib/cn";

/** Wraps tooltips to share open/close timing; place once near the app root. */
export const TooltipProvider = TooltipPrimitive.Provider;
/** Radix Tooltip root — pairs a trigger with its content. */
export const Tooltip = TooltipPrimitive.Root;
/** Element that shows the tooltip on hover/focus. */
export const TooltipTrigger = TooltipPrimitive.Trigger;

/** The floating tooltip bubble. */
export const TooltipContent = React.forwardRef<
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
                "z-[120] max-w-[min(20rem,calc(100vw-1rem))] overflow-hidden break-words rounded-lg bg-foreground px-2 py-1 text-xs text-background shadow-raised",
                "motion-pop",
                className
            )}
            {...props}
        />
    </TooltipPrimitive.Portal>
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;
