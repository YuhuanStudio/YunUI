"use client";

import { type ButtonHTMLAttributes, type HTMLAttributes } from "react";
import { cn } from "../lib/cn";

// =====================================================
// HOVER ROW
// Ported in spirit from YunDesign's `YunHoverRow`: everything clickable has a hover fill; a
// list that does not respond reads as static text rather than as something to click.
// 6px x 4px padding, 6px radius, `--accent-subtle` fill in 120 ms.
// =====================================================

const BASE =
    "block w-full rounded-md px-1.5 py-1 text-left transition-colors duration-(--dur-fast) ease-out motion-reduce:transition-none hover:bg-accent-subtle";
const FOCUS =
    "outline-none focus-visible:ring-2 focus-visible:ring-(--border-strong) focus-visible:ring-offset-0";

export type HoverRowProps =
    | (HTMLAttributes<HTMLDivElement> & { onClick?: undefined })
    | (ButtonHTMLAttributes<HTMLButtonElement> & { onClick: NonNullable<ButtonHTMLAttributes<HTMLButtonElement>["onClick"]> });

/** A list row with a hover fill. Pass `onClick` to render a real `button`; otherwise a plain `div`. */
export function HoverRow(props: HoverRowProps) {
    if (typeof props.onClick === "function") {
        const { className, type = "button", ...rest } = props as ButtonHTMLAttributes<HTMLButtonElement>;
        return <button type={type} data-yunui="hover-row" className={cn(BASE, FOCUS, "cursor-pointer", className)} {...rest} />;
    }
    const { className, ...rest } = props as HTMLAttributes<HTMLDivElement>;
    return <div data-yunui="hover-row" className={cn(BASE, className)} {...rest} />;
}
