"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { rovingIndex } from "../lib/roving";
import { useKeptRef } from "../lib/lazy-overlay";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";
import { onDemand } from "../lib/on-demand";
import { watchSizes } from "../lib/quiet-resize";
import { fitToolbar } from "../lib/toolbar-fit";
import { MoreHorizontal } from "lucide-react";
import { IconAction } from "./parts";

const loadMore = onDemand(() => import("./toolbar-more"));
type MoreMenu = typeof import("./toolbar-more").ToolbarMoreMenu;

const controls = (root: HTMLElement | null) =>
    Array.from(root?.querySelectorAll<HTMLElement>("button:not([disabled]), [role=button]:not([aria-disabled=true]), a[href]") ?? [])
        // what has no room is out of the arrow keys' way too
        .filter((el) => !el.closest("[data-fit=more], [data-toolbar-more]:not([data-shown])"));

export interface ToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Accessible name for the group of controls (required: a toolbar is a landmark-like group). */
    label: string;
    /**
     * `floating` (default) is the Navbar surface — popover surface,
     * border, full-round pill — for controls that sit over media or a
     * canvas. `inline` drops the surface for toolbars inside a card or header.
     */
    variant?: "floating" | "inline";
    /**
     * `capsules` gives each child a surface of its own, all of one height, for a bar that floats over scrolling
     * content; the space between them lets presses through. `variant` then has no say. Wrap several controls in a
     * fragment or an element to keep them on one capsule.
     * @defaultValue "bar"
     */
    surface?: "bar" | "capsules";
    /** Layout direction. Arrow keys follow it. */
    orientation?: "horizontal" | "vertical";
    /** Name of the menu that holds the items with a `priority` that found no room. @defaultValue "More" */
    moreLabel?: string;
}

/**
 * A row (or column) of related controls — usually `IconButton`s — with the
 * WAI-ARIA toolbar pattern: one Tab stop, arrow keys move between controls,
 * Home/End jump to the ends.
 */
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
    ({ label, variant = "floating", surface = "bar", orientation = "horizontal", moreLabel = "More", className, onKeyDown, onFocus, children, ...props }, ref) => {
        const inner = React.useRef<HTMLDivElement | null>(null);
        const setRef = useKeptRef(inner, ref);
        // One Tab stop: the control last focused (else the first) stays in the tab order, the rest leave it.
        const stop = (current?: HTMLElement) => {
            const items = controls(inner.current);
            const keep = current && items.includes(current) ? current : (items.find((el) => el.tabIndex === 0) ?? items[0]);
            for (const el of items) el.tabIndex = el === keep ? 0 : -1;
        };
        // Items that may give way ask for the bar to be measured; a bar without them does none of this.
        const [fits, setFits] = React.useState(false);
        const [More, setMore] = React.useState<MoreMenu | null>(null);
        const fit = React.useRef(() => {});
        fit.current = () => {
            const root = inner.current;
            if (!root || orientation === "vertical") return;
            fitToolbar(root);
            stop();
            if (!More && root.querySelector("[data-toolbar-more][data-shown]")) void loadMore().then((found) => found && setMore(() => found.ToolbarMoreMenu));
        };
        useIsomorphicLayoutEffect(() => {
            const has = !!inner.current?.querySelector("[data-toolbar-fit]");
            if (has !== fits) setFits(has);
            if (has) fit.current();
            else stop();
        });
        React.useEffect(() => {
            const root = inner.current;
            if (!fits || !root || typeof ResizeObserver === "undefined") return;
            const parent = root.parentElement;
            // the bar, its place, and what shares that place: any of them can change the room
            const seen = [root, ...(parent ? [parent, ...Array.from(parent.children).filter((each) => each !== root)] : [])];
            void document.fonts?.ready.then(() => inner.current && fit.current());
            return watchSizes(seen, () => fit.current());
        }, [fits]);
        const moreButton = fits && orientation === "horizontal" && (More
            ? <More bar={inner} label={moreLabel} side="bottom" />
            : <IconAction size="md" label={moreLabel} className="pointer-coarse:size-9"><MoreHorizontal /></IconAction>);
        const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
            onKeyDown?.(e);
            if (e.defaultPrevented) return;
            const items = controls(e.currentTarget);
            const at = items.indexOf(document.activeElement as HTMLElement);
            const to = at < 0 ? null : rovingIndex(e.key, at, items.length, orientation);
            if (to === null) return;
            e.preventDefault();
            items[to]?.focus();
        };
        const capsules = surface === "capsules";
        return (
            <div
                ref={setRef}
                onFocus={(e) => {
                    onFocus?.(e);
                    stop(e.target);
                }}
                role="toolbar"
                aria-label={label}
                aria-orientation={orientation}
                onKeyDown={onKey}
                data-surface={capsules ? "capsules" : undefined}
                className={cn(
                    "flex items-center gap-0.5",
                    orientation === "vertical" && "flex-col",
                    capsules && "pointer-events-none max-w-full gap-2",
                    // never wider than its place, also in the picture a server draws, before anything is measured
                    "[&:has([data-toolbar-fit])]:min-w-0 [&:has([data-toolbar-fit]):not([data-fitted])]:overflow-x-clip",
                    // 4px around 28px items: 36px, the height of a control. Fingers get 44.
                    !capsules && variant === "floating" && "h-9 max-w-full rounded-full border border-border bg-popover px-[3px] pointer-coarse:h-11 shadow-raised",
                    !capsules && variant === "floating" && orientation === "vertical" && "h-auto w-9 px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11",
                    className,
                )}
                {...props}
            >
                {capsules
                    ? React.Children.toArray(children).map((child, at) => (
                          <div
                              key={React.isValidElement(child) && child.key != null ? child.key : at}
                              data-toolbar-capsule=""
                              className={cn(
                                  "pointer-events-auto flex h-9 min-w-0 items-center justify-center gap-0.5 whitespace-nowrap rounded-full border border-border bg-popover px-[3px] text-xs text-foreground shadow-raised empty:hidden pointer-coarse:h-11",
                                  // words on their own need room at the ends and give way first; controls bring their own
                                  "[&:has(button,a,[role=button],>*>*)]:shrink-0 [&:not(:has(button,a,[role=button]))]:px-3 [&>span]:min-w-0 [&>span]:truncate",
                                  "data-[fit=more]:hidden [&:has([data-toolbar-truncate])]:shrink!",
                                  orientation === "vertical" && "h-auto w-9 flex-col px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11",
                              )}
                          >
                              {child}
                          </div>
                      ))
                    : children}
                {moreButton && (
                    <div
                        data-toolbar-more=""
                        className={cn(
                            "hidden shrink-0 items-center justify-center data-shown:flex",
                            capsules && "pointer-events-auto h-9 rounded-full border border-border bg-popover px-[3px] shadow-raised pointer-coarse:h-11",
                        )}
                    >
                        {moreButton}
                    </div>
                )}
            </div>
        );
    },
);
Toolbar.displayName = "Toolbar";
