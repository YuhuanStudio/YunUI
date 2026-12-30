import * as React from 'react';
import { ReactNode } from 'react';
export { M as ModelAvatar, a as ModelIcon, g as getDeveloperIdFromBaseModel, b as getModelDeveloperId, c as getModelIconPath, d as getProviderName } from './provider-icons-BoYtYmEM.js';

/** An id as what it is, text one copies: quiet mono words, pressable as a whole; the copy glyph comes with the
 *  pointer or the keyboard, in room kept for it. A long id is cut in the middle, so that its end stays.
 *  `size` is `sm` (11px, default) or `default` (12px). */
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
/** A model's name, id and icon as one entity block (row, card or page header). */
declare function ModelEntity({ name, id, icon, fallbackIcon, eyebrow, badges, meta, size, layout, as, truncate, className, }: ModelEntityProps): React.JSX.Element;

/** Whether a capability key has a known icon/color in the design system. */
declare function isKnownCapability(capability: string): boolean;
/** Just the colored capability glyph — e.g. the inline icons shown after a model
 *  name. Renders nothing for an unknown capability. */
declare function CapabilityIcon({ capability, size, className, }: {
    capability: string;
    size?: number;
    className?: string;
}): React.JSX.Element | null;

export { CapabilityIcon, IDBadge, ModelEntity, type ModelEntityProps, type ModelEntitySize, isKnownCapability };
