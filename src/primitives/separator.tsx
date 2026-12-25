"use client";

import * as React from "react";
import { cn } from "../lib/cn";

interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
    orientation?: "horizontal" | "vertical";
    /** Purely decorative — no semantic role announced to assistive tech. */
    decorative?: boolean;
}

/** A thin divider line. Horizontal by default; set `orientation="vertical"` inside a flex row. */
export function Separator({
    className,
    orientation = "horizontal",
    decorative = false,
    ...props
}: SeparatorProps) {
    return (
        <div
            role={decorative ? "none" : "separator"}
            aria-orientation={!decorative && orientation === "vertical" ? "vertical" : undefined}
            className={cn(
                "shrink-0 bg-border",
                orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
                className
            )}
            {...props}
        />
    );
}
