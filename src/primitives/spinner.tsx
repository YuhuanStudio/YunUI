"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../lib/cn";

interface SpinnerProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Size: `sm` (16px), `md` (24px, default), or `lg` (32px). */
    size?: "sm" | "md" | "lg";
}

const spinnerSizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
};

/** Animated loading spinner with an accessible "Loading…" label. */
export function Spinner({ size = "md", className, ...props }: SpinnerProps) {
    return (
        <div role="status" className={cn("inline-flex", className)} {...props}>
            <Loader2 className={cn("animate-spin text-muted-foreground", spinnerSizes[size])} />
            <span className="sr-only">Loading...</span>
        </div>
    );
}
