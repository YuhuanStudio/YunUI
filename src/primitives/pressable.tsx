"use client";

import * as React from "react";
import { cn } from "../lib/cn";

/**
 * An unstyled button for controls the app draws itself (a record you tap to play, a day dot, a
 * drag handle, a cell in a grid): keyboard and focus behaviour of a real <button>, a visible
 * focus ring, `type="button"` by default, and no look of its own. Reach for Button or IconButton
 * first; this is for when neither shape fits.
 */
export const Pressable = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
    ({ className, type = "button", ...props }, ref) => (
        <button
            ref={ref}
            type={type}
            className={cn("outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50", className)}
            {...props}
        />
    )
);
Pressable.displayName = "Pressable";
