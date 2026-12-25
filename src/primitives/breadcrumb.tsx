// =====================================================
// BREADCRUMB
// Accessible breadcrumb trail. Links route through the YunUI adapter.
// =====================================================

"use client";

import * as React from "react";
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "../lib/cn";
import { useYunUI } from "../adapters/context";

/** Breadcrumb root: a `<nav>` landmark labelling the trail for screen readers. */
export const Breadcrumb = React.forwardRef<
    HTMLElement,
    React.ComponentPropsWithoutRef<"nav"> & {
        /** Accessible name for the navigation landmark. @defaultValue "Breadcrumb" */
        "aria-label"?: string;
    }
>(({ "aria-label": ariaLabel = "Breadcrumb", ...props }, ref) => (
    <nav ref={ref} aria-label={ariaLabel} {...props} />
));
Breadcrumb.displayName = "Breadcrumb";

/** Ordered list (`<ol>`) holding the breadcrumb items. */
export const BreadcrumbList = React.forwardRef<
    HTMLOListElement,
    React.ComponentPropsWithoutRef<"ol">
>(({ className, ...props }, ref) => (
    <ol
        ref={ref}
        className={cn(
            "flex flex-wrap items-center gap-1.5 text-ui text-muted-foreground",
            className
        )}
        {...props}
    />
));
BreadcrumbList.displayName = "BreadcrumbList";

/** A single breadcrumb item (`<li>`); wrap a link, page, or separator. */
export const BreadcrumbItem = React.forwardRef<
    HTMLLIElement,
    React.ComponentPropsWithoutRef<"li">
>(({ className, ...props }, ref) => (
    <li
        ref={ref}
        className={cn("inline-flex min-w-0 items-center gap-1.5 break-words", className)}
        {...props}
    />
));
BreadcrumbItem.displayName = "BreadcrumbItem";

/**
 * A navigable breadcrumb link. Routes through the host app's `Link` adapter
 * (`useYunUI().Link`) so it integrates with the consumer's router; falls back
 * to a plain `<a>` when no provider is present.
 */
export function BreadcrumbLink({
    className,
    href,
    ...props
}: {
    /** Destination URL. */
    href: string;
    children?: React.ReactNode;
    className?: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
    const { Link } = useYunUI();
    return (
        <Link
            href={href}
            className={cn("inline-block min-w-0 rounded-md py-0.5 transition-colors hover:text-foreground focus-ring", className)}
            {...props}
        />
    );
}
BreadcrumbLink.displayName = "BreadcrumbLink";

/**
 * The current page in the trail. Non-interactive and marked
 * `aria-current="page"` for assistive tech.
 */
export const BreadcrumbPage = React.forwardRef<
    HTMLSpanElement,
    React.ComponentPropsWithoutRef<"span">
>(({ className, ...props }, ref) => (
    <span
        ref={ref}
        aria-current="page"
        className={cn("min-w-0 break-words font-medium text-foreground", className)}
        {...props}
    />
));
BreadcrumbPage.displayName = "BreadcrumbPage";

/**
 * Visual separator between items (a chevron by default). Hidden from the
 * accessibility tree since it carries no information for screen readers.
 */
export const BreadcrumbSeparator = ({
    children,
    className,
    ...props
}: React.ComponentPropsWithoutRef<"li">) => (
    <li
        role="presentation"
        aria-hidden="true"
        className={cn("[&>svg]:size-3.5 text-muted-foreground", className)}
        {...props}
    >
        {children ?? <ChevronRight />}
    </li>
);
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";

/**
 * Ellipsis placeholder for collapsed middle items in a long trail.
 */
export const BreadcrumbEllipsis = ({
    className,
    label = "More",
    ...props
}: React.ComponentPropsWithoutRef<"span"> & {
    /** What a screen reader hears for the collapsed items. @defaultValue "More" */
    label?: string;
}) => (
    <span
        role="presentation"
        className={cn("flex size-6 items-center justify-center", className)}
        {...props}
    >
        <MoreHorizontal size={14} aria-hidden />
        <span className="sr-only">{label}</span>
    </span>
);
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";
