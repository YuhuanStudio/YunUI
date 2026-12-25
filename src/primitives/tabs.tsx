"use client";

import * as React from "react";
// The types are Radix's; the parts are the library's own, with the markup, keys and focus of Radix's Tabs.
import type * as TabsPrimitive from "@radix-ui/react-tabs";
import { useDirection } from "@radix-ui/react-direction";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../lib/cn";
import { useKeptRef } from "../lib/lazy-overlay";
import { rovingIndex } from "../lib/roving";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { useSlidingPill } from "../lib/use-sliding-pill";

type State = {
    value: string;
    choose: (value: string) => void;
    orientation: "horizontal" | "vertical";
    direction: "ltr" | "rtl";
    automatic: boolean;
    baseId: string;
};
const TabsContext = React.createContext<State | null>(null);
function useTabs(part: string) {
    const tabs = React.useContext(TabsContext);
    if (!tabs) throw new Error(`\`${part}\` must be used within \`Tabs\``);
    return tabs;
}
/** What the list keeps for its tabs: which one Tab goes back to. */
const ListContext = React.createContext<{ stop: string | null; setStop: (value: string) => void; leave: () => void; loop: boolean } | null>(null);

/** Manages the active tab. Compose with TabsList/TabsTrigger/TabsContent. */
export const Tabs = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>>(function Tabs(
    { value: valueProp, defaultValue, onValueChange, orientation = "horizontal", dir, activationMode = "automatic", asChild, ...props },
    ref,
) {
    const direction = useDirection(dir);
    const [own, setOwn] = React.useState(defaultValue ?? "");
    const value = valueProp ?? own;
    const latest = React.useRef(value);
    latest.current = value;
    const baseId = `radix-${React.useId()}`;
    const choose = (next: string) => {
        if (next === latest.current) return;
        if (valueProp === undefined) {
            latest.current = next;
            setOwn(next);
        }
        onValueChange?.(next);
    };
    const Comp = asChild ? Slot : "div";
    return (
        <TabsContext.Provider value={{ value, choose, orientation, direction, automatic: activationMode !== "manual", baseId }}>
            <Comp dir={direction} data-orientation={orientation} {...props} ref={ref} />
        </TabsContext.Provider>
    );
});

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
    ({ className, indicator = false, children, loop = true, asChild, style, onFocus, onBlur, onMouseDown, ...props }, forwarded) => {
        const tabs = useTabs("TabsList");
        const { containerRef, pillRef } = useSlidingPill<HTMLDivElement, HTMLSpanElement>('[data-state="active"]', [indicator], "data-state");
        const setRef = useKeptRef(containerRef, forwarded);
        const [stop, setStop] = React.useState<string | null>(null);
        const [leaving, setLeaving] = React.useState(false);
        const byMouse = React.useRef(false);
        const Comp = asChild ? Slot : "div";
        return (
            <ListContext.Provider value={{ stop, setStop, leave: () => setLeaving(true), loop }}>
                <Comp
                    ref={setRef}
                    role="tablist"
                    aria-orientation={tabs.orientation}
                    className={tabsListClass(indicator, className)}
                    data-orientation={tabs.orientation}
                    {...props}
                    tabIndex={leaving ? -1 : 0}
                    style={{ outline: "none", ...style }}
                    onMouseDown={(event: React.MouseEvent<HTMLDivElement>) => {
                        onMouseDown?.(event);
                        byMouse.current = true;
                        event.currentTarget.ownerDocument.addEventListener("mouseup", () => { byMouse.current = false; }, { once: true });
                    }}
                    onFocus={(event: React.FocusEvent<HTMLDivElement>) => {
                        onFocus?.(event);
                        // Tab onto the list goes on to its one stop: the chosen tab, else the last focused, else the first
                        if (event.target !== event.currentTarget || byMouse.current || leaving || event.defaultPrevented) return;
                        const items = enabledTabs(event.currentTarget);
                        (items.find((item) => item.getAttribute("aria-selected") === "true") ?? items.find((item) => item.id === `${tabs.baseId}-trigger-${stop}`) ?? items[0])?.focus();
                    }}
                    onBlur={(event: React.FocusEvent<HTMLDivElement>) => {
                        onBlur?.(event);
                        setLeaving(false);
                    }}
                >
                    {indicator && !asChild && <TabsPill ref={pillRef} />}
                    {children}
                </Comp>
            </ListContext.Provider>
        );
    }
);
TabsList.displayName = "TabsList";

const enabledTabs = (list: Element) => Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]:not([data-disabled])')).filter((tab) => tab.closest('[role="tablist"]') === list);

/** Clickable tab that activates its matching TabsContent. */
export const TabsTrigger = React.forwardRef<
    React.ComponentRef<typeof TabsPrimitive.Trigger>,
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, value, disabled = false, asChild, onMouseDown, onKeyDown, onFocus, ...props }, ref) => {
    const tabs = useTabs("TabsTrigger");
    const list = React.useContext(ListContext);
    if (!list) throw new Error("`TabsTrigger` must be used within `TabsList`");
    const on = tabs.value === value;
    const Comp = asChild ? Slot : "button";
    return (
        <Comp
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls={`${tabs.baseId}-content-${value}`}
            data-state={on ? "active" : "inactive"}
            data-disabled={disabled ? "" : undefined}
            disabled={disabled}
            id={`${tabs.baseId}-trigger-${value}`}
            data-orientation={tabs.orientation}
            {...props}
            tabIndex={(list.stop ?? tabs.value) === value ? 0 : -1}
            ref={ref}
            className={tabsTriggerClass(className)}
            onMouseDown={(event: React.MouseEvent<HTMLButtonElement>) => {
                onMouseDown?.(event);
                if (event.defaultPrevented) return;
                if (disabled) return event.preventDefault();
                list.setStop(value);
                if (event.button === 0 && !event.ctrlKey) tabs.choose(value);
                else event.preventDefault();
            }}
            onFocus={(event: React.FocusEvent<HTMLButtonElement>) => {
                onFocus?.(event);
                if (event.defaultPrevented) return;
                list.setStop(value);
                if (tabs.automatic && !disabled) tabs.choose(value);
            }}
            onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
                onKeyDown?.(event);
                if (event.defaultPrevented) return;
                if (event.key === " " || event.key === "Enter") return tabs.choose(value);
                if (event.key === "Tab" && event.shiftKey) return list.leave();
                if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                let key = event.key === "PageUp" ? "Home" : event.key === "PageDown" ? "End" : event.key;
                if (tabs.direction === "rtl") key = key === "ArrowLeft" ? "ArrowRight" : key === "ArrowRight" ? "ArrowLeft" : key;
                const owner = event.currentTarget.closest('[role="tablist"]');
                if (!owner) return;
                const items = enabledTabs(owner);
                const at = items.indexOf(event.currentTarget);
                let to = rovingIndex(key, at, items.length, tabs.orientation);
                if (to === null) return;
                event.preventDefault();
                // without `loop` the ends hold
                if (!list.loop && key.startsWith("Arrow") && Math.abs(to - at) > 1) to = at;
                items[to]?.focus();
            }}
        />
    );
});
TabsTrigger.displayName = "TabsTrigger";

/** Panel shown when its matching TabsTrigger is active. */
export const TabsContent = React.forwardRef<
    React.ComponentRef<typeof TabsPrimitive.Content>,
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, value, forceMount, asChild, children, style, ...props }, ref) => {
    const tabs = useTabs("TabsContent");
    const on = tabs.value === value;
    const present = !!forceMount || on;
    // a panel chosen on the first draw does not play its entrance
    const node = React.useRef<HTMLDivElement>(null);
    const initial = React.useRef(on);
    useIsomorphicLayoutEffect(() => {
        const element = node.current;
        if (!initial.current || !element) return;
        element.style.animationDuration = "0s";
        const frame = requestAnimationFrame(() => { element.style.animationDuration = ""; });
        return () => cancelAnimationFrame(frame);
    }, []);
    const Comp = asChild ? Slot : "div";
    return (
        <Comp
            data-state={on ? "active" : "inactive"}
            data-orientation={tabs.orientation}
            role="tabpanel"
            aria-labelledby={`${tabs.baseId}-trigger-${value}`}
            hidden={!present}
            id={`${tabs.baseId}-content-${value}`}
            tabIndex={0}
            {...props}
            style={style}
            ref={useKeptRef(node, ref)}
            className={cn("mt-4 focus-visible:outline-none", className)}
        >
            {present ? children : null}
        </Comp>
    );
});
TabsContent.displayName = "TabsContent";
