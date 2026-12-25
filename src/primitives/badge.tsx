"use client";

import * as React from "react";
import { cn } from "../lib/cn";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    /**
     * Semantic colors: `default` (neutral), `success`, `warning`, `error`, `info`.
     * Plus structural variants for shadcn-style call sites: `secondary`,
     * `outline`, and `destructive` (alias of `error`).
     */
    variant?:
        | "default"
        | "success"
        | "warning"
        | "error"
        | "info"
        | "secondary"
        | "outline"
        | "destructive";
    /** Glyph before the text, drawn at 12px. */
    icon?: React.ReactNode;
}

/** Small inline pill for status/labels, with semantic + structural variants. */
export function Badge({ className, variant = "default", icon, children, ...props }: BadgeProps) {
    // Token-driven semantic tints (see .bg-*-soft / .text-* helpers in yunui.css)
    // so a Badge, an Alert and a status dot all read the same red/green/amber.
    const variants = {
        default: "bg-hover text-soft",
        success: "bg-success-soft text-success",
        warning: "bg-warning-soft text-warning",
        error: "bg-error-soft text-error",
        info: "bg-info-soft text-info",
        // Structural (shadcn-compatible) variants:
        secondary: "bg-hover text-soft",
        outline: "ring-1 ring-inset ring-border text-foreground",
        destructive: "bg-error-soft text-error",
    };

    return (
        <span
            className={cn(
                "inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-1.5 text-2xs font-medium [&>svg]:size-3 [&>svg]:shrink-0",
                variants[variant],
                className
            )}
            {...props}
        >
            {icon}
            {children}
        </span>
    );
}
