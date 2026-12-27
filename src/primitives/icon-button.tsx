"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { onDarkClass } from "./parts";
import { useHoverTip } from "./hover-tip";

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** The icon to render inside the button. */
    icon: React.ReactNode;
    /** Accessible label, also shown as the hover tooltip. */
    label: string;
    /**
     * Toggle state for buttons that open a panel or switch something on. Sets
     * `aria-pressed` and holds the hover surface so the active tool reads at a glance.
     */
    pressed?: boolean;
    /**
     * `md` (default) is 36 px. `lg` is 44 px, the size a finger needs. `sm` is 28 px, for toolbars, cards and docs navigation. `xs` is an 11 px glyph
     * box with a 24 px hit area (`hit-area`), for inline close buttons.
     * @defaultValue "md"
     */
    size?: "xs" | "sm" | "md" | "lg";
    /** `onDark` for a button on a photograph or a dark scrim, such as an `ImageLightbox` action. @defaultValue "default" */
    tone?: "default" | "onDark";
    /** Show the hover/focus tooltip with `label`. Pass `false` when the label is enough. @defaultValue true */
    tooltip?: boolean;
}

const iconButtonSizes: Record<NonNullable<IconButtonProps["size"]>, string> = {
    lg: "h-11 w-11 rounded-full [&_svg]:size-4",
    md: "h-9 w-9 rounded-full [&_svg]:size-4",
    sm: "h-7 w-7 rounded-full [&_svg]:size-3.5",
    xs: "h-[11px] w-[11px] rounded-sm hit-area",
};

/** Icon-only button with a built-in tooltip (uses `label` for both a11y and the tooltip text). */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
    ({ className, icon, label, pressed, size = "md", tone = "default", tooltip = true, onPointerEnter, onPointerMove, onPointerDown, onFocus, ...props }, ref) => {
        const { on, tip } = useHoverTip({ content: label });
        const button = (
            <button
                ref={ref}
                type={props.type ?? "button"}
                aria-label={label}
                aria-pressed={pressed}
                className={cn(
                    "inline-flex shrink-0 items-center justify-center p-0 text-muted-foreground transition-colors duration-(--dur-fast) hover:bg-hover hover:text-foreground focus-ring-inset disabled:pointer-events-none disabled:opacity-40",
                    iconButtonSizes[size],
                    pressed && "bg-selected text-foreground",
                    tone === "onDark" && onDarkClass,
                    className
                )}
                {...props}
                onPointerEnter={tooltip ? (event) => { onPointerEnter?.(event); on.onPointerEnter(event); } : onPointerEnter}
                onPointerMove={tooltip ? (event) => { onPointerMove?.(event); on.onPointerMove(event); } : onPointerMove}
                onPointerDown={tooltip ? (event) => { onPointerDown?.(event); on.onPointerDown(); } : onPointerDown}
                onFocus={tooltip ? (event) => { onFocus?.(event); on.onFocus(event); } : onFocus}
            >
                <span aria-hidden="true" className="flex">{icon}</span>
            </button>
        );
        // `tip` is nothing until the pointer or the focus asks; it stands before the button, which never moves
        return (
            <>
                {tip}
                {button}
            </>
        );
    }
);
IconButton.displayName = "IconButton";
