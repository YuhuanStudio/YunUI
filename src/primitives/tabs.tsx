"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "../lib/cn";
import { useSlidingPill } from "../lib/use-sliding-pill";

/** Radix Tabs root — manages the active tab. Compose with TabsList/TabsTrigger/TabsContent. */
export const Tabs = TabsPrimitive.Root;

type TabsListProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
    /**
     * Draw a raised indicator behind the active trigger that slides to the next one (0.15 s
     * ease-out, none on first paint, instant under reduced motion). The active trigger then
     * needs no fill of its own. Reads `--tray-selected` / `--tray-selected-ring` when defined.
     */
    indicator?: boolean;
};

// The looks of the list, the tab and the sliding indicator, shared with `Segmented`'s own light tray.
/** @internal */
export const tabsListClass = (indicator: boolean, className?: string) =>
    cn(
        // max-w-full: inline-flex sizes to content, so without it a long tab
        // strip grows past its parent and drags the page sideways on narrow
        // screens instead of engaging its own overflow-x-auto.
        // `safe`: a strip too long to fit starts at its first tab, so none is cut off out of reach.
        "inline-flex h-9 max-w-full items-center [justify-content:safe_center] rounded-full bg-(--tray-track,var(--bg-elevated)) p-1 flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain",
        indicator && "relative",
        className
    );

/** @internal */
export const tabsTriggerClass = (className?: string) =>
    cn(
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

/** @internal */
export function TabsPill({ ref }: { ref: React.Ref<HTMLSpanElement> }) {
    return (
        <span
            ref={ref}
            aria-hidden
            data-yunui="tabs-indicator"
            className="pointer-events-none absolute left-0 top-0 h-(--pill-h) w-(--pill-w) translate-x-(--pill-x) translate-y-(--pill-y) rounded-full bg-(--tray-selected,var(--bg-card)) opacity-(--pill-o,0) ring-1 ring-(--tray-selected-ring,var(--border-subtle)) data-[ready=true]:transition-[translate,width,height] data-[ready=true]:duration-(--dur-slow) data-[ready=true]:ease-(--ease-standard) motion-reduce:transition-none!"
        />
    );
}

/** Horizontal container holding the TabsTriggers. */
export const TabsList = React.forwardRef<React.ComponentRef<typeof TabsPrimitive.List>, TabsListProps>(
    ({ className, indicator = false, children, ...props }, forwarded) => {
        const { containerRef, pillRef } = useSlidingPill<HTMLDivElement, HTMLSpanElement>('[data-state="active"]', [indicator], "data-state");
        const setRef = React.useCallback(
            (node: HTMLDivElement | null) => {
                containerRef.current = node;
                if (typeof forwarded === "function") forwarded(node);
                else if (forwarded) (forwarded as React.MutableRefObject<HTMLDivElement | null>).current = node;
            },
            [forwarded, containerRef]
        );
        return (
            <TabsPrimitive.List
                ref={setRef}
                className={tabsListClass(indicator, className)}
                {...props}
            >
                {indicator && <TabsPill ref={pillRef} />}
                {children}
            </TabsPrimitive.List>
        );
    }
);
TabsList.displayName = TabsPrimitive.List.displayName;

/** Clickable tab that activates its matching TabsContent. */
export const TabsTrigger = React.forwardRef<
    React.ComponentRef<typeof TabsPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
    <TabsPrimitive.Trigger
        ref={ref}
        className={tabsTriggerClass(className)}
        {...props}
    />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

/** Panel shown when its matching TabsTrigger is active. */
export const TabsContent = React.forwardRef<
    React.ComponentRef<typeof TabsPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
    <TabsPrimitive.Content
        ref={ref}
        className={cn("mt-4 focus-visible:outline-none", className)}
        {...props}
    />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
