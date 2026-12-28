"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { rovingIndex } from "../lib/roving";
import { useKeptRef } from "../lib/lazy-overlay";

const controls = (root: HTMLElement | null) =>
    Array.from(root?.querySelectorAll<HTMLElement>("button:not([disabled]), [role=button]:not([aria-disabled=true]), a[href]") ?? []);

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
}

/**
 * A row (or column) of related controls — usually `IconButton`s — with the
 * WAI-ARIA toolbar pattern: one Tab stop, arrow keys move between controls,
 * Home/End jump to the ends.
 */
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
    ({ label, variant = "floating", surface = "bar", orientation = "horizontal", className, onKeyDown, onFocus, children, ...props }, ref) => {
        const inner = React.useRef<HTMLDivElement | null>(null);
        const setRef = useKeptRef(inner, ref);
        // One Tab stop: the control last focused (else the first) stays in the tab order, the rest leave it.
        const stop = (current?: HTMLElement) => {
            const items = controls(inner.current);
            const keep = current && items.includes(current) ? current : (items.find((el) => el.tabIndex === 0) ?? items[0]);
            for (const el of items) el.tabIndex = el === keep ? 0 : -1;
        };
        React.useLayoutEffect(() => stop());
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
                                  orientation === "vertical" && "h-auto w-9 flex-col px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11",
                              )}
                          >
                              {child}
                          </div>
                      ))
                    : children}
            </div>
        );
    },
);
Toolbar.displayName = "Toolbar";
