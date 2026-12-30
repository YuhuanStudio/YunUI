"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { HoverTip } from "./hover-tip";
import type { ToolbarFitElement } from "../lib/toolbar-fit";
import { useKeptRef } from "../lib/lazy-overlay";
import { ToolbarPriority } from "../lib/toolbar-priority";
import { useIsomorphicLayoutEffect } from "../lib/motion-env";


export interface ToolbarItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Leading icon, drawn at 16px. */
    icon?: React.ReactNode;
    /** Accessible name; shown as text when `showLabel`, otherwise as a tooltip. */
    label: string;
    /** Render the label as text next to the icon (a segment) instead of icon-only. */
    showLabel?: boolean;
    /** Toggle / current state — the held hover surface, plus `aria-pressed`. */
    pressed?: boolean;
    /**
     * The one primary action of a toolbar (Start, Sign up): a solid foreground
     * pill, the same treatment as the Navbar's call to action.
     */
    emphasis?: boolean;
    /** Tooltip side for icon-only items. */
    tooltipSide?: "top" | "bottom" | "left" | "right";
    /**
     * The words may be cut with "…" when the toolbar has no room; icon and state stay, and the whole text is the title.
     */
    truncate?: boolean;
    /**
     * Lets the item give way when the toolbar has no room, lowest number first: it drops to its icon (if it has one and
     * shows words), then moves into a "More" menu at the end. Items without it never leave the bar.
     */
    priority?: number;
}

/**
 * The control that lives inside a `Toolbar`: a 28px full-round item (36 for fingers) — icon-only
 * with a tooltip, or icon + label as a segment. Every item in a bar shares the
 * same height, radius and states, so mixed bars (tools, modes, a primary
 * action) read as one object.
 */
export const ToolbarItem = React.forwardRef<HTMLButtonElement, ToolbarItemProps>(
    ({ icon, label, showLabel = false, pressed, emphasis = false, tooltipSide = "top", truncate = false, priority: asked, className, type, children, ...props }, ref) => {
        const inherited = React.useContext(ToolbarPriority);
        const priority = asked ?? inherited;
        const fits = truncate || priority !== undefined;
        const own = React.useRef<ToolbarFitElement | null>(null);
        const setRef = useKeptRef(own, ref as React.Ref<ToolbarFitElement>);
        // what the "More" menu will show of it
        useIsomorphicLayoutEffect(() => {
            if (fits && own.current) own.current.yunuiToolbarItem = { label, icon, pressed, disabled: props.disabled };
        });
        const words = showLabel || !!children;
        const button = (
            <button
                ref={fits ? setRef : ref}
                data-toolbar-fit={fits ? label : undefined}
                data-toolbar-priority={priority}
                data-toolbar-truncate={truncate && words ? "" : undefined}
                data-toolbar-icon={fits && icon && showLabel ? "" : undefined}
                title={truncate && words ? label : undefined}
                type={type ?? "button"}
                aria-label={showLabel ? undefined : label}
                aria-pressed={pressed}
                className={cn(
                    "inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-medium whitespace-nowrap pointer-coarse:h-9 transition-colors duration-(--dur-fast) ease-(--ease-standard)",
                    "disabled:pointer-events-none disabled:opacity-50 focus-ring-inset",
                    showLabel || children ? "px-2.5" : "w-7 pointer-coarse:w-9",
                    fits && "data-[fit=more]:hidden",
                    truncate && words && "min-w-0 shrink",
                    priority !== undefined && showLabel && icon && "data-[fit=icon]:w-7 data-[fit=icon]:gap-0 data-[fit=icon]:px-0 pointer-coarse:data-[fit=icon]:w-9 [&[data-fit=icon]>[data-toolbar-label]]:sr-only",
                    emphasis
                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                        : pressed
                          ? "bg-selected text-foreground"
                          : "text-muted-foreground hover:bg-hover hover:text-foreground",
                    "[&_svg]:size-3.5 [&_svg]:shrink-0",
                    className,
                )}
                {...props}
            >
                {icon}
                {showLabel && <span data-toolbar-label={fits ? "" : undefined} className={truncate ? "min-w-0 truncate" : undefined}>{label}</span>}
                {truncate && typeof children === "string" ? <span className="min-w-0 truncate">{children}</span> : children}
            </button>
        );
        return showLabel || children ? button : <HoverTip content={label} side={tooltipSide}>{button}</HoverTip>;
    },
);
ToolbarItem.displayName = "ToolbarItem";
