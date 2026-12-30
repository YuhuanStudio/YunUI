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
    status?: "online" | "offline" | "busy" | "away" | "neutral" | "info";
    /** Add a pulsing halo to signal "live". */
    pulse?: boolean;
    /**
     * A form that says the state without its colour: a full `dot`, an empty `ring`, two bars for `paused` (it can
     * wait) or a `dash` (cancelled, nothing). All take the same 8px box. Without it, the small 6px dot.
     */
    shape?: "dot" | "ring" | "paused" | "dash";
    /** What the mark means: its tooltip and accessible name. A mark without one is decoration. */
    label?: string;
}

// the same colours as the dot, for what is drawn in ink
const INK = { online: "text-(--success)", offline: "text-faint", busy: "text-(--error)", away: "text-(--warning)", neutral: "text-muted-foreground", info: "text-(--info)" } as const;

// drawn on an 8px grid, so that their edges fall on pixels
const SHAPES = {
    dot: <circle cx="4" cy="4" r="3.5" fill="currentColor" />,
    ring: <circle cx="4" cy="4" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" />,
    paused: <path fill="currentColor" d="M1 0h2v8H1zM5 0h2v8H5z" />,
    dash: <rect y="3" width="8" height="2" rx="1" fill="currentColor" />,
};

/** A small colored status mark with optional words beside it (e.g. provider online/offline). */
export function StatusIndicator({
    status = "neutral",
    pulse = false,
    shape,
    label,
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
        info: "bg-(--info)",
    }[status];
    const size = shape ? "size-2" : "size-1.5";
    const drawn = (extra: string) =>
        shape ? (
            <svg aria-hidden="true" viewBox="0 0 8 8" className={cn(size, INK[status], extra)}>{SHAPES[shape]}</svg>
        ) : (
            <span aria-hidden="true" className={cn("inline-flex rounded-full", size, color, extra)} />
        );
    return (
        <span className={cn("inline-flex items-center gap-1.5 text-ui text-soft", className)} {...props}>
            <span data-shape={shape} role={label ? "img" : undefined} aria-label={label} title={label} className={cn("relative flex shrink-0", size)}>
                {pulse && drawn("absolute animate-ping opacity-75 motion-reduce:hidden")}
                {drawn("relative")}
            </span>
            {children}
        </span>
    );
}
