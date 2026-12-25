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
                "inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground/80",
                className
            )}
            {...props}
        >
            {children}
            {onRemove && (
                <button
                    type="button"
                    onClick={onRemove}
                    aria-label={removeLabel ?? "Remove"}
                    className="-mr-0.5 rounded-sm p-0.5 text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <X className="h-3 w-3" />
                </button>
            )}
        </span>
    );
}
