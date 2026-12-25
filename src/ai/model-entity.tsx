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
    /** Glyph inside the neutral tile when `icon` is absent. Defaults to a box glyph. */
    fallbackIcon?: ReactNode;
    /** Family / developer line above the name. Header size only. */
    eyebrow?: ReactNode;
    /** Capability glyphs / Badges shown inline after the name. */
    badges?: ReactNode;
    /** Right-aligned content (context length, price, actions). */
    meta?: ReactNode;
    /** row: 28px icon, text-sm name. card: 40px icon. header: 52px icon, large name. */
    size?: ModelEntitySize;
    /** Element used for the name. Use "h1" for a page header. */
    as?: "div" | "h1" | "h2" | "h3";
    /** Truncate the name and id to one line. Defaults to true for row/card, false for header. */
    truncate?: boolean;
    className?: string;
}

const ICON_BOX: Record<ModelEntitySize, string> = {
    row: "size-7 rounded-lg",
    card: "size-10 rounded-xl",
    header: "size-[52px] rounded-2xl",
};
const FALLBACK_GLYPH: Record<ModelEntitySize, number> = { row: 14, card: 18, header: 24 };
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
    as = "div",
    truncate,
    className,
}: ModelEntityProps) {
    const clip = truncate ?? size !== "header";
    const Name = as;
    const hasIcon = icon !== undefined && icon !== null && icon !== false;
    return (
        <div data-yunui="model-entity" data-size={size} className={cn("flex min-w-0 items-center gap-3", className)}>
            {/* Fixed box: the slot is the same size with an icon, without one, and while an icon loads. */}
            <span
                data-yunui="model-entity-icon"
                data-fallback={hasIcon ? undefined : ""}
                className={cn(
                    "inline-flex shrink-0 items-center justify-center overflow-hidden",
                    ICON_BOX[size],
                    !hasIcon && "bg-tile text-muted-foreground",
                )}
            >
                {hasIcon ? icon : (fallbackIcon ?? <Box size={FALLBACK_GLYPH[size]} aria-hidden="true" />)}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {size === "header" && eyebrow != null && eyebrow !== false && (
                    <div className="text-xs leading-4 text-muted-foreground truncate">{eyebrow}</div>
                )}
                <div className="flex min-w-0 items-center gap-1.5">
                    <Name title={clip && typeof name === "string" ? name : undefined} className={cn("m-0 min-w-0", NAME_CLASS[size], clip ? "truncate" : "break-words")}>{name}</Name>
                    {badges != null && badges !== false && <span className="inline-flex shrink-0 items-center gap-1">{badges}</span>}
                </div>
                {id && (
                    <div className="flex min-w-0">
                        <IDBadge text={id} truncate={clip} size={size === "header" ? "default" : "sm"} />
                    </div>
                )}
            </div>
            {meta != null && meta !== false && <div className="flex shrink-0 items-center gap-1">{meta}</div>}
        </div>
    );
}

export default ModelEntity;
