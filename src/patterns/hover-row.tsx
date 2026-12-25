"use client";

import { type ButtonHTMLAttributes, type HTMLAttributes } from "react";
import { cn } from "../lib/cn";

// =====================================================
// HOVER ROW
// Ported in spirit from YunDesign's `YunHoverRow`: everything clickable has a hover fill; a
// list that does not respond reads as static text rather than as something to click.
// The box is the house row's: 32px, 13px text, 8px corner, the hover fill in 120 ms.
// =====================================================

const BASE =
    "block min-h-8 w-full rounded-xl px-2 py-1.5 text-left text-ui transition-colors duration-(--dur-fast) ease-out motion-reduce:transition-none hover:bg-hover";
const FOCUS = "focus-ring-inset";

export type HoverRowProps =
    | (HTMLAttributes<HTMLDivElement> & { onClick?: undefined })
    | (ButtonHTMLAttributes<HTMLButtonElement> & { onClick: NonNullable<ButtonHTMLAttributes<HTMLButtonElement>["onClick"]> });

/**
 * A list row with a hover fill. Pass `onClick` to render a real `button`; otherwise a plain `div`.
 *
 * @deprecated Use `ListItem`: a button by default, or `asChild` for a link or another element.
 */
export function HoverRow(props: HoverRowProps) {
    if (typeof props.onClick === "function") {
        const { className, type = "button", ...rest } = props as ButtonHTMLAttributes<HTMLButtonElement>;
        return <button type={type} data-yunui="hover-row" className={cn(BASE, FOCUS, "cursor-pointer", className)} {...rest} />;
    }
    const { className, ...rest } = props as HTMLAttributes<HTMLDivElement>;
    return <div data-yunui="hover-row" className={cn(BASE, className)} {...rest} />;
}
