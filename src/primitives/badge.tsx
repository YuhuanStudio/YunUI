"use client";

import * as React from "react";
import { X } from "lucide-react";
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
    /** `sm` (default) is 20px; `md` is 24px, gives way in a narrow row and cuts its text. */
    size?: "sm" | "md";
    /** Show a remove (×) button and call this when it is pressed. */
    onRemove?: () => void;
    /** Accessible name of the remove button. @defaultValue "Remove" */
    removeLabel?: string;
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
function BadgeImpl({ className, variant = "default", icon, size = "sm", onRemove, removeLabel, children, ...props }: BadgeProps) {
    const status = variant in STATUS ? STATUS[variant as keyof typeof STATUS] : undefined;
    return (
        <span
            data-variant={variant}
            className={cn(
                "inline-flex items-center font-medium",
                size === "sm" ? "h-5 shrink-0 whitespace-nowrap [&_svg]:size-3 [&_svg]:shrink-0" : "h-6 max-w-full",
                status ? "gap-1.5 text-xs text-soft" : cn("gap-1 rounded-full", size === "sm" ? "px-2 text-2xs" : "px-2.5 text-xs", LABEL[variant as keyof typeof LABEL]),
                className
            )}
            {...props}
        >
            {/* the dot is one element; a glyph in its place gets the box that holds it at its size */}
            {!status ? icon : icon
                ? <span aria-hidden="true" className={cn("inline-flex shrink-0", status)}>{icon}</span>
                : <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full bg-current", status)} />}
            {typeof children === "string" && (size === "md" || onRemove) ? <span className="min-w-0 truncate" title={children}>{children}</span> : children}
            {onRemove && (
                <button
                    type="button"
                    onClick={onRemove}
                    aria-label={removeLabel ?? "Remove"}
                    className="hit-area -mr-1 shrink-0 rounded-full p-0.5 text-muted-foreground hover:bg-selected hover:text-foreground focus-ring"
                >
                    <X aria-hidden className="h-3 w-3" />
                </button>
            )}
        </span>
    );
}

// It draws from its props alone: given the same plain words again, React leaves it where it is.
/** A few words beside something else; see the variants. */
export const Badge = React.memo(BadgeImpl);
Badge.displayName = "Badge";
