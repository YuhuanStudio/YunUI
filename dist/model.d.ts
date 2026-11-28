import * as React from 'react';
import { ReactNode } from 'react';
export { M as ModelAvatar, a as ModelIcon, g as getDeveloperIdFromBaseModel, b as getModelIconPath } from './provider-icons-DQlaBJjD.js';

/** Click-to-copy mono ID badge (faithful port of Yunxin's IDBadge).
 *  Defaults to subtitle scale (`sm`: 11px, muted, tighter); pass `size="default"`
 *  for the larger 12px variant. */
declare function IDBadge({ text, truncate, size, }: {
    text: string;
    truncate?: boolean;
    size?: "default" | "sm";
}): React.JSX.Element;

type ModelEntitySize = "row" | "card" | "header";
interface ModelEntityProps {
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
/** A model's name, id and icon as one entity block (row, card or page header). */
declare function ModelEntity({ name, id, icon, fallbackIcon, eyebrow, badges, meta, size, as, truncate, className, }: ModelEntityProps): React.JSX.Element;

export { IDBadge, ModelEntity, type ModelEntityProps, type ModelEntitySize };
