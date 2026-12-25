"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
    /**
     * `xs` (default) is the 12px label; `sm` is 13px, for denser forms
     * where the label sits directly above a full-height input and 12px reads as
     * an afterthought.
     * @defaultValue "xs"
     */
    size?: "xs" | "sm";
}

/** Muted form-field label. */
export function Label({ className, size = "xs", ...props }: LabelProps) {
    return (
        <label
            className={cn(
                "mb-1.5 block font-medium text-muted-foreground",
                size === "xs" ? "text-xs" : "text-ui",
                className
            )}
            {...props}
        />
    );
}
