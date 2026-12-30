"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { refuse } from "./disabled-reason";

export interface ChoiceCardProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
    /** Whether this option is the current choice (sets `aria-pressed`). */
    selected?: boolean;
    /** Preview shown edge-to-edge at the top — an image, a swatch, a sample. */
    media?: React.ReactNode;
    /** Option name. */
    title: React.ReactNode;
    /** Optional secondary line (credit, note, size…). */
    description?: React.ReactNode;
    /**
     * A link or button of its own ("Download it") at the foot of the card. It stands outside the choosing button, so it
     * does not choose the card, and comes right after it in the Tab order. With this prop given (also as `null` or
     * `false`) the card is a wrapper round the button: `className` styles the wrapper, every other prop and the ref the
     * button. Keep the prop given while the action comes and goes, so the button is not made again.
     */
    action?: React.ReactNode;
    /**
     * Why it cannot be chosen. The card is greyed and shows this under the description, stays in the Tab order
     * (`aria-disabled`), reads it out, and a press does nothing. The `action` still works.
     */
    disabledReason?: React.ReactNode;
}

/**
 * A selectable card for visual choices — a background, a theme, a font — where
 * the option is best judged by its preview. It is a real button: Space/Enter
 * select it, and the selected card takes the full-strength foreground outline
 * (the same language as SegmentedSelect and `.btn-primary`).
 */
export const ChoiceCard = React.forwardRef<HTMLButtonElement, ChoiceCardProps>(
    ({ selected = false, media, title, description, action, disabledReason, className, type, ...props }, ref) => {
        const why = `${React.useId()}why`;
        const off = !!disabledReason;
        const wrapped = action !== undefined;
        const frame = cn(
            "card group flex h-full w-full flex-col overflow-hidden p-0",
            // a card that cannot be chosen does not answer the pointer
            off && "hover:border-[color:var(--border-subtle)] hover:shadow-none",
            selected && "border-[color:var(--brand-ink,var(--text-primary))] hover:border-[color:var(--brand-ink,var(--text-primary))]",
        );
        const button = (
            <button
                ref={ref}
                type={type ?? "button"}
                aria-pressed={selected}
                className={cn(
                    // a column from the top: a button centres what is in it when a row makes it taller
                    "flex w-full flex-col items-stretch justify-start text-left",
                    wrapped ? "flex-1 rounded-[inherit] focus-ring-inset" : cn(frame, !off && "card-interactive", "focus-ring"),
                    off && "cursor-not-allowed",
                    !wrapped && className,
                )}
                {...props}
                {...(off ? refuse(why, props) : undefined)}
            >
                {media != null && (
                    <span className={cn("block shrink-0 overflow-hidden bg-muted [&>img]:block [&>img]:w-full", off && "opacity-40 grayscale")}>{media}</span>
                )}
                <span className="block px-3 py-2">
                    <span className={cn("line-clamp-2 text-sm font-medium", off ? "text-muted-foreground" : "text-foreground")}>{title}</span>
                    {description != null && (
                        <span className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{description}</span>
                    )}
                    {/* read as the button's description, so not a second time as part of its name */}
                    {off && <span id={why} aria-hidden className="mt-1 block text-xs text-soft">{disabledReason}</span>}
                </span>
            </button>
        );
        if (!wrapped) return button;
        return (
            <div data-yunui="choice-card" className={cn(frame, !off && "cursor-pointer hover:border-border hover:shadow-sm", className)}>
                {button}
                {action != null && action !== false && <div className="flex cursor-auto flex-wrap items-center gap-2 px-3 pb-2.5">{action}</div>}
            </div>
        );
    },
);
ChoiceCard.displayName = "ChoiceCard";
