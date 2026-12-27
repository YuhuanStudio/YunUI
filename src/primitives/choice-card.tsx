"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface ChoiceCardProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
    /** Whether this option is the current choice (sets `aria-pressed`). */
    selected?: boolean;
    /** Preview shown edge-to-edge at the top — an image, a swatch, a sample. */
    media?: React.ReactNode;
    /** Option name. */
    title: React.ReactNode;
    /** Optional secondary line (credit, note, size…). */
    description?: React.ReactNode;
}

/**
 * A selectable card for visual choices — a background, a theme, a font — where
 * the option is best judged by its preview. It is a real button: Space/Enter
 * select it, and the selected card takes the full-strength foreground outline
 * (the same language as SegmentedSelect and `.btn-primary`).
 */
export const ChoiceCard = React.forwardRef<HTMLButtonElement, ChoiceCardProps>(
    ({ selected = false, media, title, description, className, type, ...props }, ref) => (
        <button
            ref={ref}
            type={type ?? "button"}
            aria-pressed={selected}
            className={cn(
                // a column from the top: a button centres what is in it when a row makes it taller
                "card card-interactive group flex h-full w-full flex-col items-stretch justify-start overflow-hidden p-0 text-left",
                "focus-ring",
                selected && "border-[color:var(--brand-ink,var(--text-primary))]",
                className,
            )}
            {...props}
        >
            {media != null && (
                <span className="block shrink-0 overflow-hidden bg-muted [&>img]:block [&>img]:w-full">{media}</span>
            )}
            <span className="block px-3 py-2">
                <span className="line-clamp-2 text-sm font-medium text-foreground">{title}</span>
                {description != null && (
                    <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{description}</span>
                )}
            </span>
        </button>
    ),
);
ChoiceCard.displayName = "ChoiceCard";
