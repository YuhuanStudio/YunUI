"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { onDarkClass } from "./parts";
import { useHoverTip } from "./hover-tip";
import { Reason, refuse } from "./disabled-reason";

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
    /**
     * `onDark` for a button on a photograph or a dark scrim, such as an `ImageLightbox` action. `destructive-solid` is a
     * red ground with a white sign, for the one act that ends something, as `Button`'s variant of that name.
     * @defaultValue "default"
     */
    tone?: "default" | "onDark" | "destructive-solid";
    /** Show the hover/focus tooltip with `label`. Pass `false` when the label is enough. @defaultValue true */
    tooltip?: boolean;
    /** A dot at the top corner for `true`, or a count ("9+" past nine). `false` and `0` show nothing. */
    badge?: boolean | number;
    /** What the badge means, to a screen reader. @defaultValue "New", or "3 new" for a count */
    badgeLabel?: string;
    /** Why the button is off. As on `Button`: `aria-disabled`, still focusable, and it says why. */
    disabledReason?: React.ReactNode;
}

const iconButtonSizes: Record<NonNullable<IconButtonProps["size"]>, string> = {
    lg: "h-11 w-11 rounded-full [&_svg]:size-4",
    md: "h-9 w-9 rounded-full [&_svg]:size-4",
    sm: "h-7 w-7 rounded-full [&_svg]:size-3.5",
    xs: "h-[11px] w-[11px] rounded-sm hit-area",
};

/** Icon-only button with a built-in tooltip (uses `label` for both a11y and the tooltip text). */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
    ({ className, icon, label, pressed, size = "md", tone = "default", tooltip = true, badge, badgeLabel, disabledReason, disabled, onPointerEnter, onPointerMove, onPointerDown, onFocus, ...props }, ref) => {
        const { on, tip } = useHoverTip({ content: label });
        const id = React.useId();
        const off = !!disabledReason;
        // with a reason, one bubble says the name and the reason
        const hover = tooltip && !off;
        const marked = !!badge;
        const described = [props["aria-describedby"], marked && `${id}badge`].filter(Boolean).join(" ") || undefined;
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
                    off && "cursor-not-allowed opacity-40 hover:bg-transparent hover:text-muted-foreground",
                    tone === "onDark" && onDarkClass,
                    // the ring stands outside: on the red it could not be seen
                    tone === "destructive-solid" && "bg-(--error-solid) text-(--on-error-solid) hover:bg-(--error-solid) hover:text-(--on-error-solid) hover:brightness-90 focus-visible:outline-offset-2",
                    className
                )}
                {...props}
                disabled={!off && disabled}
                aria-describedby={described}
                onPointerEnter={hover ? (event) => { onPointerEnter?.(event); on.onPointerEnter(event); } : onPointerEnter}
                onPointerMove={hover ? (event) => { onPointerMove?.(event); on.onPointerMove(event); } : onPointerMove}
                onPointerDown={hover ? (event) => { onPointerDown?.(event); on.onPointerDown(); } : onPointerDown}
                onFocus={hover ? (event) => { onFocus?.(event); on.onFocus(event); } : onFocus}
                {...(off ? refuse(`${id}why`, { ...props, "aria-describedby": described }) : undefined)}
            >
                <span aria-hidden="true" className={cn("flex", marked && "relative")}>
                    {icon}
                    {/* at the corner of the glyph, not of the button: at rest the button's own ground cannot be seen */}
                    {marked && (
                        <span
                            data-yunui="icon-button-badge"
                            className={cn(
                                "pointer-events-none absolute rounded-full bg-foreground text-background ring-2 ring-background",
                                typeof badge === "number" ? "-top-2 start-[60%] flex h-4 min-w-4 items-center justify-center px-1 text-2xs font-semibold leading-none tabular-nums" : "-end-0.5 -top-0.5 size-1.5",
                            )}
                        >
                            {typeof badge === "number" ? (badge > 9 ? "9+" : badge) : null}
                        </span>
                    )}
                </span>
            </button>
        );
        // `tip` is nothing until the pointer or the focus asks; it stands before the button, which never moves
        return (
            <>
                {tip}
                {button}
                {off && <Reason id={`${id}why`} reason={disabledReason} tip={<>{label}<br />{disabledReason}</>} />}
                {marked && <span id={`${id}badge`} hidden>{badgeLabel ?? (typeof badge === "number" ? `${badge} new` : "New")}</span>}
            </>
        );
    }
);
IconButton.displayName = "IconButton";
