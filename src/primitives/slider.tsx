"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "../lib/cn";
import { trackClass } from "./chart-parts";

/** Range slider with a track, filled range, and draggable thumb. */
export const Slider = React.forwardRef<
    React.ComponentRef<typeof SliderPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
        /**
         * Accessible name for the thumb. Radix gives it `role="slider"`, and a
         * slider with no name is announced as an unlabelled one — the value
         * without any idea what it sets.
         */
        label?: string;
        /**
         * `sm` is a thin track with a 12px thumb, for tight surfaces (a media
         * scrubber in a card, a widget). The thumb keeps a 28px touch target.
         */
        size?: "default" | "sm";
    }
>(({ className, label, size = "default", ...props }, ref) => {
    const sm = size === "sm";
    return (
        <SliderPrimitive.Root
            ref={ref}
            data-size={size}
            // the horizontal padding is half the thumb: it stays inside the Root box at
            // both extremes instead of clipping past the track ends — very visible in
            // narrow containers like the chat settings drawer.
            className={cn("relative flex w-full touch-none select-none items-center data-[disabled]:opacity-50", sm ? "px-1.5 py-1" : "px-2.5", className)}
            {...props}
        >
            <SliderPrimitive.Track className={cn("relative w-full grow overflow-hidden rounded-full", trackClass, sm ? "h-1" : "h-1.5")}>
                <SliderPrimitive.Range className="absolute h-full bg-[var(--fill-ink,var(--text-primary))]" />
            </SliderPrimitive.Track>
            {/* One thumb per value: a range drew its second value with no handle to move it. */}
            {(props.value ?? props.defaultValue ?? [0]).map((_, index, all) => <SliderPrimitive.Thumb
                key={index}
                aria-label={all.length > 1 && label ? `${label} (${index + 1}/${all.length})` : label}
                className={cn(
                    "relative block rounded-full bg-background shadow transition-colors data-[disabled]:pointer-events-none focus-ring",
                    sm ? "size-3 border-[1.5px] border-[color:var(--fill-ink,var(--text-primary))] before:absolute before:-inset-2 before:content-['']" : "h-5 w-5 border-2 border-[color:var(--fill-ink,var(--text-primary))] before:absolute before:-inset-1 before:content-['']",
                )}
            />)}
        </SliderPrimitive.Root>
    );
});
Slider.displayName = SliderPrimitive.Root.displayName;
