"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../lib/cn";

const Provided = React.createContext(false);

/** Wraps tooltips to share open/close timing; place once near the app root. */
export function TooltipProvider(props: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
    return <Provided.Provider value={true}><TooltipPrimitive.Provider {...props} /></Provided.Provider>;
}
/** Pairs a trigger with its content. Without a `TooltipProvider` above it brings its own, where Radix would throw. */
export function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
    const root = <TooltipPrimitive.Root {...props} />;
    return React.useContext(Provided) ? root : <TooltipPrimitive.Provider delayDuration={300}>{root}</TooltipPrimitive.Provider>;
}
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
                "z-[120] max-w-[min(20rem,calc(100vw-1rem))] overflow-hidden break-words rounded-xl bg-foreground px-2 py-1 text-xs text-background shadow-raised",
                "motion-pop",
                className
            )}
            {...props}
        />
    </TooltipPrimitive.Portal>
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;
