"use client";

import * as React from "react";
import { cn } from "../lib/cn";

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
    /** Layout direction. Arrow keys follow it. */
    orientation?: "horizontal" | "vertical";
}

/**
 * A row (or column) of related controls — usually `IconButton`s — with the
 * WAI-ARIA toolbar pattern: one Tab stop, arrow keys move between controls,
 * Home/End jump to the ends.
 */
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
    ({ label, variant = "floating", orientation = "horizontal", className, onKeyDown, onFocus, children, ...props }, ref) => {
        const inner = React.useRef<HTMLDivElement | null>(null);
        const setRef = React.useCallback(
            (node: HTMLDivElement | null) => {
                inner.current = node;
                if (typeof ref === "function") ref(node);
                else if (ref) ref.current = node;
            },
            [ref],
        );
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
            const next = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
            const prev = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
            if (![next, prev, "Home", "End"].includes(e.key)) return;
            const items = controls(e.currentTarget);
            const at = items.indexOf(document.activeElement as HTMLElement);
            if (at < 0) return;
            e.preventDefault();
            const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (at + (e.key === next ? 1 : -1) + items.length) % items.length;
            items[to]?.focus();
        };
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
                className={cn(
                    "flex items-center gap-0.5",
                    orientation === "vertical" && "flex-col",
                    // 4px around 28px items: 36px, the height of a control. Fingers get 44.
                    variant === "floating" && "h-9 max-w-full rounded-full border border-border bg-popover px-[3px] pointer-coarse:h-11 shadow-raised",
                    variant === "floating" && orientation === "vertical" && "h-auto w-9 px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11",
                    className,
                )}
                {...props}
            >
                {children}
            </div>
        );
    },
);
Toolbar.displayName = "Toolbar";
