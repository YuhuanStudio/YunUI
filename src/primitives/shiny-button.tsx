"use client";

import { ArrowRight as ArrowRightIcon } from "lucide-react";
import { ReactNode } from "react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";

/** The primary button with a trailing arrow and a sheen that crosses it on hover; renders a Link when `href` is set. */
export function ShinyButton({
    children,
    className,
    href,
    onClick,
    size = "md",
}: {
    children: ReactNode;
    className?: string;
    /** When set, renders as a routing Link to this destination instead of a button. */
    href?: string;
    onClick?: () => void;
    /** `lg` (44px) for a hero. @defaultValue "md" */
    size?: "md" | "lg";
}) {
    const { Link } = useYunUI();
    const ButtonContent = (
        <span
            className={cn(
                "btn btn-primary group relative overflow-hidden",
                size === "lg" && "btn-lg",
                className
            )}
        >
            <span className="relative z-10 flex items-center gap-1.5">
                {children}
                <ArrowRightIcon aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
            </span>
            {/* No `-z-10` here: the parent is `relative` with z-index auto, which is
                NOT a stacking context, so a negative-z child escapes to the root and
                paints behind the parent's opaque fill — the sheen was invisible. Plain
                `absolute` already sits above the background and below the `z-10` label. */}
            <span aria-hidden className="yunui-shine absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-background/25 to-transparent" />
        </span>
    );

    // Keyboard focus ring lives on the actual focusable element (the anchor /
    // button), not the inner styled div, so it shows for keyboard users.
    const focusCls =
        "inline-flex rounded-full focus-ring";

    if (href) {
        return <Link href={href} onClick={onClick} className={focusCls}>{ButtonContent}</Link>;
    }

    return <button type="button" onClick={onClick} className={focusCls}>{ButtonContent}</button>;
}
