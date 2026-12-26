"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface ListItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Render the single child element with the row styling instead of a <button> (e.g. a routing link). */
    asChild?: boolean;
    /** The chosen row: the line at its left, and `aria-current`. */
    selected?: boolean;
}

/**
 * A full-width, left-aligned selectable row on the `.dropdown-item` style, for result lists
 * (search hits, pick lists). Put it inside an `<li>`; rows that can be pressed have no lines between them.
 */
export const ListItem = React.forwardRef<HTMLButtonElement, ListItemProps>(
    ({ className, asChild, selected, children, ...rest }, ref) => {
        const props = selected ? { "aria-current": true as const, ...rest } : rest;
        const classes = cn("dropdown-item min-h-8 w-full justify-start text-left disabled:pointer-events-none disabled:opacity-50 focus-ring-inset", selected && "active", className);

        // asChild: merge the row styling onto the provided child (e.g. a link).
        if (asChild && React.isValidElement<{ className?: string }>(children)) {
            return React.cloneElement(children, {
                ...props,
                ...(ref ? { ref } : {}),
                className: cn(classes, children.props.className),
            } as React.HTMLAttributes<HTMLElement>);
        }

        return (
            <button ref={ref} type="button" className={classes} {...props}>
                {/* a plain string is cut with an ellipsis; a row never wraps */}
                {typeof children === "string" ? <span className="min-w-0 truncate" title={children}>{children}</span> : children}
            </button>
        );
    }
);
ListItem.displayName = "ListItem";
