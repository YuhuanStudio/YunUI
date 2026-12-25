"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../lib/cn";

interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** Show a remove (×) button and call this when it's pressed. */
    onRemove?: () => void;
    /** Accessible label for the remove button (English default). */
    removeLabel?: string;
}

/** A small label, optionally removable. Use `Badge` for non-interactive status text. */
export function Tag({ className, children, onRemove, removeLabel, ...props }: TagProps) {
    return (
        <span
            className={cn(
                "inline-flex h-6 max-w-full items-center gap-1 rounded-full bg-hover px-2.5 text-xs font-medium text-soft",
                className
            )}
            {...props}
        >
            {typeof children === "string" ? <span className="min-w-0 truncate" title={children}>{children}</span> : children}
            {onRemove && (
                <button
                    type="button"
                    onClick={onRemove}
                    aria-label={removeLabel ?? "Remove"}
                    className="hit-area -mr-1 shrink-0 rounded-full p-0.5 text-muted-foreground hover:bg-selected hover:text-foreground focus-ring"
                >
                    <X className="h-3 w-3" />
                </button>
            )}
        </span>
    );
}
