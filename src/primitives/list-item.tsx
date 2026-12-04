"use client";

import * as React from "react";
import { cn } from "../lib/cn";

export interface ListItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** Render the single child element with the row styling instead of a <button> (e.g. a routing link). */
    asChild?: boolean;
}

/**
 * A full-width, left-aligned selectable row on the `.dropdown-item` style, for result lists
 * (search hits, pick lists). Put it inside an `<li>` in a `divide-y` list.
 */
export const ListItem = React.forwardRef<HTMLButtonElement, ListItemProps>(
    ({ className, asChild, children, ...props }, ref) => {
        const classes = cn("dropdown-item w-full justify-start text-left hover:bg-muted", className);

        // asChild: merge the row styling onto the provided child (e.g. a link).
        if (asChild && React.isValidElement<{ className?: string }>(children)) {
            return React.cloneElement(children, {
                className: cn(classes, children.props.className),
            });
        }

        return (
            <button ref={ref} type="button" className={classes} {...props}>
                {children}
            </button>
        );
    }
);
ListItem.displayName = "ListItem";
