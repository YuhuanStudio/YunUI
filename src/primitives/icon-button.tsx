"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** The icon to render inside the button. */
    icon: React.ReactNode;
    /** Accessible label, also shown as the hover tooltip. */
    label: string;
    /**
     * Toggle state for buttons that open a panel or switch something on. Sets
     * `aria-pressed` and holds the hover surface so the active tool reads at a glance.
     */
    pressed?: boolean;
    /**
     * `md` (default) is the padded 8 px button. `sm` is a 32 px box, for dense toolbars and
     * docs navigation. `xs` is an 11 px glyph box with a 24 px hit area (`hit-area`), for inline close buttons.
     * @defaultValue "md"
     */
    size?: "xs" | "sm" | "md";
    /** Show the hover/focus tooltip with `label`. Pass `false` when the label is enough. @defaultValue true */
    tooltip?: boolean;
}

const iconButtonSizes: Record<NonNullable<IconButtonProps["size"]>, string> = {
    md: "p-2",
    sm: "h-8 w-8 p-0 inline-flex items-center justify-center",
    xs: "h-[11px] w-[11px] p-0 inline-flex items-center justify-center hit-area",
};

/** Icon-only button with a built-in tooltip (uses `label` for both a11y and the tooltip text). */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
    ({ className, icon, label, pressed, size = "md", tooltip = true, ...props }, ref) => {
        const button = (
            <button
                ref={ref}
                type={props.type ?? "button"}
                aria-label={label}
                aria-pressed={pressed}
                className={cn(
                    iconButtonSizes[size],
                    "rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    pressed && "bg-muted text-foreground",
                    className
                )}
                {...props}
            >
                <span aria-hidden="true">{icon}</span>
            </button>
        );
        if (!tooltip) return button;
        return (
            <TooltipProvider delayDuration={300}>
                <Tooltip>
                    <TooltipTrigger asChild>{button}</TooltipTrigger>
                    <TooltipContent>{label}</TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    }
);
IconButton.displayName = "IconButton";
