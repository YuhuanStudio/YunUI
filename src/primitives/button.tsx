"use client";

import * as React from "react";
import { SpinnerGlyph } from "./spinner";
import { cn } from "../lib/cn";
import { fromProps } from "../lib/shut-parts";
import { Reason, refuse } from "./disabled-reason";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /**
     * Visual style. Options: `primary`, `secondary`, `ghost`, `link`, `accent`, `outline`, `amber`, `red`/`destructive`, `destructive-solid`.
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
        | "destructive"
        | /** Solid red with a white label: for the one act that ends something (hang up, delete for good). */ "destructive-solid";
    /** Size: `xs` (11px text, compact line box), `sm`, `md` (default), `lg`, `icon` (square 36×36) or `icon-lg` (44×44, for a finger). */
    size?: "xs" | "sm" | "md" | "lg" | "icon" | "icon-lg";
    /** Show a spinner before the children and disable the button while busy. */
    loading?: boolean;
    /**
     * Why the button is off. With it the button is `aria-disabled` instead of `disabled`: it stays in the Tab order,
     * does nothing when pressed, and says why on hover, on focus, on a tap and to a screen reader. Leave it out (or
     * `undefined`) for a button that works.
     */
    disabledReason?: React.ReactNode;
    /** Render the single child element with the button styling instead of a <button> (e.g. wrap a <Link>). */
    asChild?: boolean;
}

// Map variant names to CSS classes. Out here, so a button makes no tables on each draw.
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
    "destructive-solid": "btn-destructive-solid",
};

const sizes = {
    xs: "btn-xs",
    sm: "btn-sm",
    md: "",
    lg: "btn-lg",
    icon: "w-9 h-9 shrink-0 p-0",
    "icon-lg": "w-11 h-11 shrink-0 p-0",
};

/** Primary action button with style variants, sizes, a loading spinner, and `asChild` slotting. */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = "default", size = "md", loading, disabled, disabledReason, asChild, children, ...props }, ref) => {
        fromProps.add(Button);
        const variantClass = variantMap[variant] || variantMap.default;

        const classes = cn("btn", variantClass, sizes[size], className);
        const id = React.useId();
        const off = !!disabledReason;
        const refusal = off && refuse(id, props);
        const why = off && <Reason id={id} reason={disabledReason} />;
        let button: React.ReactElement;

        // asChild: merge styling onto the provided child (e.g. a routing <Link>)
        // instead of rendering our own <button>.
        // The button's own props go with it, so an `onClick` or `aria-label` given to <Button asChild> is not lost.
        if (asChild && React.isValidElement<{ className?: string }>(children)) {
            button = React.cloneElement(children, {
                ...props,
                ...(ref ? { ref } : {}),
                ...(disabled || loading ? { "aria-disabled": true } : {}),
                ...refusal,
                className: cn(classes, children.props.className),
            } as React.HTMLAttributes<HTMLElement>);
        } else button = (
            // design-ok: no `type`, so it submits the form it stands in, as a plain button does
            <button
                ref={ref}
                disabled={!off && (disabled || loading)}
                aria-busy={loading || undefined}
                className={classes}
                {...props}
                {...refusal}
            >
                {loading && <SpinnerGlyph className={size === "xs" ? "size-3" : size === "sm" ? "size-3.5" : "size-4"} />}
                {children}
            </button>
        );

        // the button stays first, so it is the same element with a reason and without
        return (
            <>
                {button}
                {why}
            </>
        );
    }
);
Button.displayName = "Button";
