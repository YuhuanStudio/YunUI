"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "../lib/cn";
import { trackClass } from "./chart-parts";

/**
 * Horizontal progress bar; `value` is the percent complete (0–100). Set
 * `indeterminate` when the amount of work is unknown (waiting on a queue,
 * loading a model): the bar slides, the root drops `aria-valuenow` and gains
 * `aria-busy`. Under `prefers-reduced-motion` the slide stops and a static
 * half-strength bar is shown instead.
 */
export const Progress = React.forwardRef<
    React.ComponentRef<typeof ProgressPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> & {
        /** Percent complete, 0–100. Ignored while `indeterminate`. */
        value?: number;
        /** Unknown duration: animated sliding bar, no percentage announced. */
        indeterminate?: boolean;
        /**
         * Accessible name, e.g. "Upload progress". Radix gives the root
         * `role="progressbar"`, and a progressbar with no name is announced as
         * an unlabelled one — the percentage without any idea what it measures.
         */
        label?: string;
        /** Colour of the filled part, replacing the default ink (`bg-primary` for a proportion in the brand colour). */
        indicatorClassName?: string;
    }
>(({ className, value, indeterminate = false, label, indicatorClassName = "bg-[var(--fill-ink,var(--text-primary))]", ...props }, ref) => (
    <ProgressPrimitive.Root
        ref={ref}
        aria-label={label}
        aria-busy={indeterminate ? true : undefined}
        value={indeterminate ? null : value}
        className={cn("yunui-progress relative h-1 w-full overflow-hidden rounded-full", trackClass, className)}
        {...props}
    >
        {indeterminate ? (
            <ProgressPrimitive.Indicator
                className={cn("yunui-progress-bar yunui-progress-indeterminate h-full w-2/5 rounded-full", indicatorClassName)}
            />
        ) : (
            <ProgressPrimitive.Indicator
                className={cn("yunui-progress-bar h-full w-full flex-1 rounded-full transition-[width,transform] duration-(--dur-slow) ease-(--ease-standard)", indicatorClassName)}
                style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
            />
        )}
    </ProgressPrimitive.Root>
));
Progress.displayName = ProgressPrimitive.Root.displayName;
