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

const LABEL = {
    default: "bg-hover text-soft",
    secondary: "bg-hover text-soft",
    outline: "ring-1 ring-inset ring-border text-foreground",
} as const;

const STATUS = {
    success: "text-success",
    warning: "text-warning",
    error: "text-error",
    destructive: "text-error",
    info: "text-info",
} as const;

/**
 * A few words beside something else. `default` and `outline` are a label in a quiet capsule; the status variants are a
 * coloured dot (or the `icon` in its place) and words in ordinary ink, so a column of them reads as words first.
 */
export function Badge({ className, variant = "default", icon, children, ...props }: BadgeProps) {
    const status = variant in STATUS ? STATUS[variant as keyof typeof STATUS] : undefined;
    return (
        <span
            data-variant={variant}
            className={cn(
                "inline-flex h-5 shrink-0 items-center whitespace-nowrap font-medium [&_svg]:size-3 [&_svg]:shrink-0",
                status ? "gap-1.5 text-xs text-soft" : cn("gap-1 rounded-full px-2 text-2xs", LABEL[variant as keyof typeof LABEL]),
                className
            )}
            {...props}
        >
            {status ? <span aria-hidden="true" className={cn("inline-flex shrink-0", status)}>{icon || <span className="size-1.5 rounded-full bg-current" />}</span> : icon}
            {children}
        </span>
    );
}
