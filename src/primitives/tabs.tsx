"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "../lib/cn";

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

/** Horizontal container holding the TabsTriggers. */
export const TabsList = React.forwardRef<React.ComponentRef<typeof TabsPrimitive.List>, TabsListProps>(
    ({ className, indicator = false, children, ...props }, forwarded) => {
        const innerRef = React.useRef<HTMLDivElement | null>(null);
        const [box, setBox] = React.useState<{ x: number; w: number; h: number; y: number } | null>(null);
        const [armed, setArmed] = React.useState(false);
        const setRef = React.useCallback(
            (node: HTMLDivElement | null) => {
                innerRef.current = node;
                if (typeof forwarded === "function") forwarded(node);
                else if (forwarded) (forwarded as React.MutableRefObject<HTMLDivElement | null>).current = node;
            },
            [forwarded]
        );
        React.useLayoutEffect(() => {
            if (!indicator) return;
            const list = innerRef.current;
            if (!list) return;
            const measure = () => {
                const el = list.querySelector<HTMLElement>('[data-state="active"]');
                setBox(el ? { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : null);
            };
            measure();
            const mo = new MutationObserver(measure);
            mo.observe(list, { attributes: true, attributeFilter: ["data-state"], subtree: true, childList: true });
            const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
            ro?.observe(list);
            return () => {
                mo.disconnect();
                ro?.disconnect();
            };
        }, [indicator]);
        React.useEffect(() => {
            if (box && !armed) {
                const id = requestAnimationFrame(() => setArmed(true));
                return () => cancelAnimationFrame(id);
            }
        }, [box, armed]);
        return (
            <TabsPrimitive.List
                ref={setRef}
                className={cn(
                    // max-w-full: inline-flex sizes to content, so without it a long tab
                    // strip grows past its parent and drags the page sideways on narrow
                    // screens instead of engaging its own overflow-x-auto.
                    // `safe`: a strip too long to fit starts at its first tab, so none is cut off out of reach.
                    "inline-flex h-9 max-w-full items-center [justify-content:safe_center] rounded-full bg-(--tray-track,var(--bg-elevated)) p-1 flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain",
                    indicator && "relative",
                    className
                )}
                {...props}
            >
                {indicator && box && (
                    <span
                        aria-hidden
                        data-yunui="tabs-indicator"
                        className={cn(
                            "pointer-events-none absolute left-0 top-0 rounded-full bg-(--tray-selected,var(--bg-card)) ring-1 ring-(--tray-selected-ring,var(--border-subtle))",
                            armed && "transition-[transform,width,height] duration-(--dur-slow) ease-(--ease-standard) motion-reduce:transition-none"
                        )}
                        style={{ width: box.w, height: box.h, transform: `translate(${box.x}px, ${box.y}px)` }}
                    />
                )}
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
        className={cn(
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
        )}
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
