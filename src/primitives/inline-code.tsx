"use client";

import * as React from "react";
import { cn } from "../lib/cn";

/** Inline `<code>` styling for code spans in prose or chat. Use `Kbd` for keys. */
export function InlineCode({ className, ...props }: React.HTMLAttributes<HTMLElement>) {
    return (
        <code
            className={cn(
                "rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em] break-words text-soft",
                className
            )}
            {...props}
        />
    );
}
