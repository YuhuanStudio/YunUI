"use client";

import * as React from "react";
import { cn } from "../lib/cn";

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Pressed (selected) state of a filter chip. Rendered as `aria-pressed`. @defaultValue false */
    pressed?: boolean;
    /** Render the single child element with the chip styling instead of a <button> (e.g. wrap a trigger). */
    asChild?: boolean;
}

/**
 * Interactive pill for filters and toggles. Unlike `Badge` (a static status label) it is a
 * button with a pressed state; it reuses Badge's `text-xs` size and colour tokens.
 */
export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
    ({ className, pressed = false, asChild, children, ...props }, ref) => {
        const classes = cn(
            "inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors [&>svg]:size-3.5 [&>svg]:shrink-0",
            "focus-ring-inset",
            "disabled:cursor-not-allowed disabled:opacity-50",
            pressed ? "bg-primary text-primary-foreground" : "bg-hover text-muted-foreground hover:bg-selected hover:text-foreground",
            className
        );

        // asChild: merge the chip styling and aria-pressed onto the provided child (e.g. a popover trigger).
        if (asChild && React.isValidElement<{ className?: string }>(children)) {
            return React.cloneElement(children, {
                ...props,
                ...(ref ? { ref } : {}),
                className: cn(classes, children.props.className),
                // a link is not pressed: it is the current one
                ...("href" in (children.props as object) ? { "aria-current": pressed ? "true" : undefined } : { "aria-pressed": pressed }),
            } as React.HTMLAttributes<HTMLElement>);
        }

        return (
            <button ref={ref} type="button" aria-pressed={pressed} className={classes} {...props}>
                {children}
            </button>
        );
    }
);
Chip.displayName = "Chip";

interface StatusIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
    status?: "online" | "offline" | "busy" | "away" | "neutral";
    /** Add a pulsing halo to signal "live". */
    pulse?: boolean;
}

/** A small colored status dot with an optional label (e.g. provider online/offline). */
export function StatusIndicator({
    status = "neutral",
    pulse = false,
    className,
    children,
    ...props
}: StatusIndicatorProps) {
    const color = {
        online: "bg-(--success)",
        // Token, not `zinc-400`: every other state in this map is token-driven,
        // and a raw palette value would not follow a theme.
        offline: "bg-faint",
        busy: "bg-(--error)",
        away: "bg-(--warning)",
        neutral: "bg-muted-foreground",
    }[status];
    return (
        <span className={cn("inline-flex items-center gap-1.5 text-ui text-soft", className)} {...props}>
            <span className="relative flex size-1.5 shrink-0">
                {pulse && (
                    <span
                        aria-hidden="true"
                        className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", color)}
                    />
                )}
                <span className={cn("relative inline-flex size-1.5 rounded-full", color)} />
            </span>
            {children}
        </span>
    );
}
