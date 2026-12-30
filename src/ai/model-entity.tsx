"use client";

import { type ReactNode } from "react";
import { Box } from "lucide-react";
import { cn } from "../lib/cn";
import { IDBadge } from "./id-badge";

// =====================================================
// MODEL ENTITY
// The canonical "model name + id + icon" pattern. The icon slot has a fixed
// size from first paint (a missing or still-loading icon never shifts the
// text), the display name is the title, and the machine id is always a
// click-to-copy IDBadge under it — never the title itself.
// =====================================================

export type ModelEntitySize = "row" | "card" | "header";

export interface ModelEntityProps {
    /** Display name (the title). */
    name: ReactNode;
    /** Machine id, rendered as a click-to-copy mono IDBadge under the name. */
    id?: string;
    /** Caller-supplied icon (ModelIcon / ModelAvatar). When absent a neutral tile is rendered. */
    icon?: ReactNode;
    /** Glyph inside the neutral tile when `icon` is absent, drawn at the tile's size. Defaults to a box glyph. */
    fallbackIcon?: ReactNode;
    /** Family / developer line above the name. Header size only. */
    eyebrow?: ReactNode;
    /** Capability glyphs / Badges shown inline after the name. */
    badges?: ReactNode;
    /** Right-aligned content (context length, price, actions). */
    meta?: ReactNode;
    /**
     * `"inline"` is one line as tall as the icon, for dense tables: name, badges and the id side by side. The
     * eyebrow is left out.
     * @defaultValue "stacked"
     */
    layout?: "stacked" | "inline";
    /** row: 28px icon, text-sm name. card: 40px icon. header: 52px icon, large name. */
    size?: ModelEntitySize;
    /** Element used for the name. Use "h1" for a page header. */
    as?: "div" | "h1" | "h2" | "h3";
    /**
     * Truncate the name and id to one line. `"id"` lets the name wrap and cuts only the id (its whole text stays in its
     * title); on one line (`layout="inline"`) it is as `true`. Defaults to true for row/card, false for header.
     */
    truncate?: boolean | "id";
    className?: string;
}

const ICON_BOX: Record<ModelEntitySize, string> = {
    row: "size-7 rounded-lg",
    card: "size-10 rounded-xl",
    header: "size-[52px] rounded-2xl",
};
const FALLBACK_GLYPH: Record<ModelEntitySize, number> = { row: 14, card: 18, header: 24 };
const FALLBACK_SIZE: Record<ModelEntitySize, string> = { row: "[&>svg]:size-3.5 [&>img]:size-3.5", card: "[&>svg]:size-4.5 [&>img]:size-4.5", header: "[&>svg]:size-6 [&>img]:size-6" };
const INLINE_HEIGHT: Record<ModelEntitySize, string> = { row: "h-7", card: "h-10", header: "h-[52px]" };
const NAME_CLASS: Record<ModelEntitySize, string> = {
    row: "text-sm font-medium leading-5",
    card: "text-sm font-semibold leading-5",
    header: "heading-lg",
};

/** A model's name, id and icon as one entity block (row, card or page header). */
export function ModelEntity({
    name,
    id,
    icon,
    fallbackIcon,
    eyebrow,
    badges,
    meta,
    size = "row",
    layout = "stacked",
    as = "div",
    truncate,
    className,
}: ModelEntityProps) {
    const inline = layout === "inline";
    // one line has nowhere to wrap to
    const clip = inline || (truncate === "id" ? false : truncate ?? size !== "header");
    const clipId = clip || truncate === "id";
    const Name = as;
    const hasIcon = icon !== undefined && icon !== null && icon !== false;
    return (
        <div data-yunui="model-entity" data-size={size} data-layout={layout} className={cn("flex min-w-0 items-center gap-3", inline && cn(INLINE_HEIGHT[size], "gap-2 whitespace-nowrap"), className)}>
            {/* Fixed box: the slot is the same size with an icon, without one, and while an icon loads. */}
            <span
                data-yunui="model-entity-icon"
                data-fallback={hasIcon ? undefined : ""}
                className={cn(
                    "inline-flex shrink-0 items-center justify-center overflow-hidden",
                    ICON_BOX[size],
                    !hasIcon && cn("bg-tile text-soft", FALLBACK_SIZE[size]),
                )}
            >
                {hasIcon ? icon : (fallbackIcon ?? <Box size={FALLBACK_GLYPH[size]} aria-hidden="true" />)}
            </span>
            <div className={cn("flex min-w-0 flex-1", inline ? "-mx-1 items-center gap-1.5 overflow-hidden px-1" : "flex-col gap-0.5")}>
                {!inline && size === "header" && eyebrow != null && eyebrow !== false && (
                    <div className="text-xs leading-4 text-muted-foreground truncate">{eyebrow}</div>
                )}
                {/* on one line these are the outer row's own items: a long id gives way first, then the name */}
                <div className={inline ? "contents" : "flex min-w-0 items-center gap-1.5"}>
                    <Name title={clip && typeof name === "string" ? name : undefined} className={cn("m-0", inline && typeof name === "string" && name.length > 8 ? "min-w-[8ch]" : "min-w-0", NAME_CLASS[size], clip ? "truncate" : "break-words")}>{name}</Name>
                    {badges != null && badges !== false && <span className="inline-flex shrink-0 items-center gap-1">{badges}</span>}
                </div>
                {id && (
                    <div className={cn("flex min-w-0", // a short id is one piece in the badge, so it is told here to end in "…"
                        inline && "min-w-[6ch] shrink-[1000] [&>button]:min-w-0 [&>button]:shrink [&>button>span]:min-w-0 [&>button>span>span:first-child]:truncate")}>
                        <IDBadge text={id} truncate={clipId} size={size === "header" ? "default" : "sm"} />
                    </div>
                )}
            </div>
            {meta != null && meta !== false && <div className="flex shrink-0 items-center gap-1">{meta}</div>}
        </div>
    );
}

export default ModelEntity;
