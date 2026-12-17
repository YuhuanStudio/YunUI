"use client";

import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

export interface IconTileProps extends HTMLAttributes<HTMLSpanElement> {
    /** `md` is a 36 px tile for a section header; `sm` a 28 px tile for a table or list row. @defaultValue "md" */
    size?: "sm" | "md";
    /** `rounded` is a soft square, `circle` a round tile. @defaultValue "rounded" */
    shape?: "rounded" | "circle";
    /** Draw a hairline border around the tile. @defaultValue false */
    bordered?: boolean;
}

/**
 * A small tile that carries one glyph (an icon, a provider mark, an initial): the leading slot of a
 * section header, a table entity cell or a list row. Decorative by default (`aria-hidden`); pass
 * `aria-label` and `role="img"` when the glyph alone carries meaning.
 */
export function IconTile({ size = "md", shape = "rounded", bordered = false, className, children, ...rest }: IconTileProps) {
    const labelled = rest["aria-label"] != null;
    return (
        <span
            data-yunui="icon-tile"
            aria-hidden={labelled ? undefined : true}
            className={cn(
                "inline-flex shrink-0 items-center justify-center text-muted-foreground",
                size === "sm" ? "size-7" : "size-9",
                shape === "circle" ? "rounded-full bg-muted" : "rounded-lg bg-(--bg-elevated)",
                bordered && "border border-border",
                className,
            )}
            {...rest}
        >
            {children}
        </span>
    );
}
