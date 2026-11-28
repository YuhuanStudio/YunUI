import * as React from 'react';
import { ReactNode } from 'react';
export { M as ModelAvatar, a as ModelIcon, g as getDeveloperIdFromBaseModel, b as getModelDeveloperId, c as getModelIconPath, d as getProviderName } from './provider-icons-bgBTnami.js';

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

interface ModelCardProps {
    /** Model display name. */
    name: string;
    /** Avatar slot — host renders the provider/model icon. */
    icon?: ReactNode;
    /** Primary id + aliases, shown as mono badges. */
    ids?: string[];
    /** Short description (falls back to a "No description" label). */
    description?: ReactNode;
    /** Capability keys (e.g. "vision", "thinking") → coloured icons (first 4 shown). */
    capabilities?: string[];
    /** Developer/maker shown in the footer, with an optional icon. */
    developer?: {
        label: string;
        iconUrl?: string;
    };
    /** e.g. "128K" or "1024×1024". */
    context?: string;
    /** Optional tier chip (e.g. "pro"); a `"free"` tier is hidden. */
    tier?: string;
    /** Formatted price node, e.g. "$0.50/M". */
    price?: ReactNode;
    /** Mark the model as unofficial (shows a warning badge). */
    nonofficial?: boolean;
    /** Mark the model as suspended (shows a paused badge). */
    suspended?: boolean;
    /** Localized strings for the unofficial/suspended badges and the empty-description fallback. */
    labels?: {
        nonofficial?: string;
        suspended?: string;
        noDescription?: string;
    };
    /** Makes the whole card a clickable button (keyboard-activatable). */
    onClick?: () => void;
    className?: string;
}
/** Card summarizing an AI model: icon, name, capability chips, id badges, description, and a developer/context/tier/price footer. */
declare function ModelCard({ name, icon, ids, description, capabilities, developer, context, tier, price, nonofficial, suspended, labels, onClick, className, }: ModelCardProps): React.JSX.Element;

/** Whether a capability key has a known icon/color in the design system. */
declare function isKnownCapability(capability: string): boolean;
/** Just the colored capability glyph — e.g. the inline icons shown after a model
 *  name. Renders nothing for an unknown capability. */
declare function CapabilityIcon({ capability, size, className, }: {
    capability: string;
    size?: number;
    className?: string;
}): React.JSX.Element | null;

export { CapabilityIcon, IDBadge, ModelCard, type ModelCardProps, ModelEntity, type ModelEntityProps, type ModelEntitySize, isKnownCapability };
