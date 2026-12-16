"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface EmptyValueProps extends Omit<HTMLAttributes<HTMLSpanElement>, "title"> {
    /** The short reason shown in place of the number ("No cold prefill yet"). Never a bare dash. */
    label: ReactNode;
    /** Longer explanation, available as the tooltip and to assistive tech. Defaults to `label` when it is a string. */
    why?: string;
}

/**
 * A value that has nothing to show yet, and says why. Use it in a stat, table cell or readout instead of "-":
 * `label` is the reason in a few words, `why` the full sentence (tooltip + accessible description). Muted,
 * normal weight, so it never reads as data.
 */
export function EmptyValue({ label, why, className, ...rest }: EmptyValueProps) {
    const description = why ?? (typeof label === "string" ? label : undefined);
    return (
        <span
            data-yunui="empty-value"
            title={description}
            className={cn("text-sm font-normal text-muted-foreground", className)}
            {...rest}
        >
            {label}
        </span>
    );
}
