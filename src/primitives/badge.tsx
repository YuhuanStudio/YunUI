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
}

/** Small inline pill for status/labels, with semantic + structural variants. */
export function Badge({ className, variant = "default", ...props }: BadgeProps) {
    // Token-driven semantic tints (see .bg-*-soft / .text-* helpers in yunui.css)
    // so a Badge, an Alert and a status dot all read the same red/green/amber.
    const variants = {
        default: "bg-muted text-foreground/80",
        success: "bg-success-soft text-success",
        warning: "bg-warning-soft text-warning",
        error: "bg-error-soft text-error",
        info: "bg-info-soft text-info",
        // Structural (shadcn-compatible) variants:
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border border-border text-foreground",
        destructive: "bg-error-soft text-error",
    };

    return (
        <span
            className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium",
                variants[variant],
                className
            )}
            {...props}
        />
    );
}
