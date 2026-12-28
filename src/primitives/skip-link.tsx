"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";
import { withEnglish } from "../adapters/default-messages";

export interface SkipLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
    /** The part of the page to go to, by its id: `#main-content`. */
    href: `#${string}`;
    /**
     * What the link says.
     * @defaultValue `useT("common.skipLink")`, else "Skip to main content"
     */
    children?: React.ReactNode;
}

/**
 * The first thing Tab reaches on a page: out of sight until it has the focus, then above everything. It moves the
 * focus to its target, also one that cannot take the focus by itself, and leaves the address alone, so that a
 * router that reads the hash is not disturbed. Put it before the header.
 */
export const SkipLink = React.forwardRef<HTMLAnchorElement, SkipLinkProps>(({ href, children, className, onClick, ...props }, ref) => {
    const t = withEnglish(useYunUI().useT("common.skipLink"), "common.skipLink");
    return (
        <a
            ref={ref}
            href={href}
            {...props}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented) return;
                const target = document.getElementById(href.slice(1));
                if (!target) return;
                event.preventDefault();
                if (!target.hasAttribute("tabindex")) {
                    // focusable for this visit only, and with no ring around half the page
                    const outline = target.style.outline;
                    target.setAttribute("tabindex", "-1");
                    target.style.outline = "none";
                    target.addEventListener("blur", () => {
                        target.removeAttribute("tabindex");
                        target.style.outline = outline;
                    }, { once: true });
                }
                target.focus({ preventScroll: true });
                target.scrollIntoView?.({ block: "start" });
            }}
            className={cn(
                "fixed start-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-[1000] inline-flex h-9 max-w-[calc(100vw-1.5rem)] items-center rounded-full border border-border bg-popover px-4 text-ui font-medium text-foreground no-underline shadow-raised focus-ring not-focus:sr-only",
                className,
            )}
        >
            <span className="truncate">{children ?? t("label")}</span>
        </a>
    );
});
SkipLink.displayName = "SkipLink";
