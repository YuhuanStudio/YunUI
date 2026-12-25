"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
    /**
     * `xs` (default) is the compact 11px label; `sm` is 12px, for denser forms
     * where the label sits directly above a full-height input and 11px reads as
     * an afterthought.
     * @defaultValue "xs"
     */
    size?: "xs" | "sm";
}

/** Uppercase, muted form-field label. */
export function Label({ className, size = "xs", ...props }: LabelProps) {
    return (
        <label
            className={cn(
                "font-medium text-muted-foreground uppercase tracking-wider block mb-2",
                size === "xs" ? "text-[11px]" : "text-xs",
                className
            )}
            {...props}
        />
    );
}
