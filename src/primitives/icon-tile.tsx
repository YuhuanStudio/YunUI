"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface IconTileProps extends HTMLAttributes<HTMLSpanElement> {
    /** Any icon: a `BRAND_ICONS` mark, a lucide glyph, an `<img>`, an initial. */
    children?: ReactNode;
    /** Tile edge in px, or a step: `md` (36 px, a section header) or `sm` (28 px, a table or list row). @defaultValue 36 */
    size?: number | "sm" | "md";
    /** `rounded` is a soft square, `circle` a round tile. @defaultValue "rounded" */
    shape?: "rounded" | "circle";
    /** Draw a hairline border around the tile. @defaultValue false */
    bordered?: boolean;
    /** Accessible name; omit when the tile sits next to a visible label. */
    label?: string;
}

const STEPS = { sm: 28, md: 36 } as const;

/** Radius steps match ProviderIcon / ModelIcon's rounded tiles. */
const radius = (size: number) => (size <= 14 ? "rounded-sm" : size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 48 ? "rounded-xl" : "rounded-2xl");

/**
 * YunUI's icon tile: a quiet square (or circle) that holds one glyph, brand mark or initial,
 * sized so the icon sits at about half the tile. The leading slot of a section header, a table
 * entity cell or a list row. Pass `label` when the glyph alone carries meaning.
 */
export function IconTile({ children, size = 36, shape = "rounded", bordered = false, className, label, style, ...rest }: IconTileProps) {
    const px = typeof size === "number" ? size : STEPS[size];
    return (
        <span
            data-yunui="icon-tile"
            role={label ? "img" : undefined}
            aria-label={label}
            className={cn(
                "inline-flex shrink-0 items-center justify-center bg-tile text-muted-foreground",
                shape === "circle" ? "rounded-full" : radius(px),
                bordered && "border border-border",
                className,
            )}
            {...rest}
            style={{ width: px, height: px, ["--yunui-tile-icon" as string]: `${Math.round(px * 0.5)}px`, ...style }}
        >
            <span className="flex items-center justify-center [&>svg]:size-(--yunui-tile-icon) [&>img]:size-(--yunui-tile-icon)">{children}</span>
        </span>
    );
}
