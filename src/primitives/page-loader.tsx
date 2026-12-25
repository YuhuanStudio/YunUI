"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { Spinner } from "./spinner";

interface PageLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Primary loading message shown under the spinner. */
    title?: string;
    /** Secondary, lighter message under the title. */
    subtitle?: string;
}

/** Full-viewport centered loading screen with a spinner and optional title/subtitle. */
export function PageLoader({ title, subtitle, className, ...props }: PageLoaderProps) {
    return (
        <div
            className={cn("flex items-center justify-center min-h-dvh w-full", className)}
            {...props}
        >
            <div className="flex flex-col items-center gap-4">
                <Spinner size="lg" />
                {(title || subtitle) && (
                    <div className="flex flex-col items-center gap-1">
                        {title && (
                            <p className="text-muted-foreground text-sm font-medium">{title}</p>
                        )}
                        {subtitle && (
                            <p className="text-muted-foreground text-xs">{subtitle}</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
