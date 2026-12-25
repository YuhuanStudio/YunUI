"use client";

import * as React from "react";
import { cn } from "../lib/cn";

/** Calm shimmering placeholder block (one low-contrast sweep, linear 1.6 s) for loading states; size it via `className`. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn("skeleton rounded-lg", className)}
            {...props}
        />
    );
}
