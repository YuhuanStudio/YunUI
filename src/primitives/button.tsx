"use client";

import * as React from "react";
import { SpinnerGlyph } from "./spinner";
import { cn } from "../lib/cn";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /**
     * Visual style. Options: `primary`, `secondary`, `ghost`, `link`, `accent`, `outline`, `amber`, `red`/`destructive`.
     * @defaultValue "default"
     */
    variant?:
        | /** @deprecated alias of `primary` */ "default"
        | "primary"
        | "secondary"
        | "ghost"
        | /** Text action: no fill, no padding, underline on hover. */ "link"
        | "accent"
        | /** Solid fill from the runtime-themeable brand token (data-brand). */ "brand"
        | "outline"
        | "amber"
        | /** @deprecated alias of `destructive` */ "red"
        | "destructive";
    /** Size: `xs` (11px text, compact line box), `sm`, `md` (default), `lg`, `icon` (square 36×36) or `icon-lg` (44×44, for a finger). */
    size?: "xs" | "sm" | "md" | "lg" | "icon" | "icon-lg";
    /** Show a spinner before the children and disable the button while busy. */
    loading?: boolean;
    /** Render the single child element with the button styling instead of a <button> (e.g. wrap a <Link>). */
    asChild?: boolean;
}

/** Primary action button with style variants, sizes, a loading spinner, and `asChild` slotting. */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "default", size = "md", loading, disabled, asChild, children, ...props }, ref) => {
        // Map variant names to CSS classes
        const variantMap: Record<string, string> = {
            default: "btn-primary",
            primary: "btn-primary",
            secondary: "btn-secondary",
            ghost: "btn-ghost",
            link: "btn-link hit-area",
            accent: "btn-accent",
            brand: "btn-brand",
            outline: "btn-outline",
            amber: "btn-amber",
            red: "btn-red",
            destructive: "btn-red",
        };

        const variantClass = variantMap[variant] || variantMap.default;

        const sizes = {
            xs: "btn-xs",
            sm: "btn-sm",
            md: "",
            lg: "btn-lg",
            icon: "w-9 h-9 p-0",
            "icon-lg": "w-11 h-11 p-0",
        };

        const classes = cn("btn", variantClass, sizes[size], className);

        // asChild: merge styling onto the provided child (e.g. a routing <Link>)
        // instead of rendering our own <button>.
        // The button's own props go with it, so an `onClick` or `aria-label` given to <Button asChild> is not lost.
        if (asChild && React.isValidElement<{ className?: string }>(children)) {
            return React.cloneElement(children, {
                ...props,
                ...(ref ? { ref } : {}),
                ...(disabled || loading ? { "aria-disabled": true } : {}),
                className: cn(classes, children.props.className),
            } as React.HTMLAttributes<HTMLElement>);
        }

        return (
            // design-ok: no `type`, so it submits the form it stands in, as a plain button does
            <button
                ref={ref}
                disabled={disabled || loading}
                aria-busy={loading || undefined}
                className={classes}
                {...props}
            >
                {loading && <SpinnerGlyph className={size === "xs" ? "size-3" : size === "sm" ? "size-3.5" : "size-4"} />}
                {children}
            </button>
        );
    }
);
Button.displayName = "Button";
