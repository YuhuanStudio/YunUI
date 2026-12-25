"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface UnitValueProps extends HTMLAttributes<HTMLSpanElement> {
    /** The figure, already formatted by the host ("3.3", "1,204"). */
    value: ReactNode;
    /** The unit after it ("GB", "tok/s"); omitted when empty. */
    unit?: ReactNode;
}

/**
 * A figure with its unit: tabular digits, then the unit smaller and muted after one space, so a
 * column of "3.3 GB" / "512 MB" lines up on the number. Formatting (rounding, which unit) is the
 * host's; this only draws it.
 */
export function UnitValue({ value, unit, className, ...rest }: UnitValueProps) {
    return (
        <span data-yunui="unit-value" className={cn("whitespace-nowrap tabular-nums", className)} {...rest}>
            {value}
            {unit ? <span className="text-xs font-normal text-muted-foreground">{" "}{unit}</span> : null}
        </span>
    );
}
