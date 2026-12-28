import * as React from 'react';

/**
 * Resolve a model family to the developer id understood by ModelIcon.
 * Accepts any provider-qualified ids, display names, or owner fields so host
 * apps do not need to maintain parallel model-family regex tables. A model's own
 * name ("inkling-2" in "cerebras/inkling-2") counts before the path in front of it.
 */
declare function getModelDeveloperId(...identifiers: Array<string | null | undefined>): string;
/**
 * The developer a model card names: pass the `base_model` value(s) of a Hugging Face model card
 * (`"Tongyi-MAI/Z-Image-Turbo"`, `["yl4579/StyleTTS2-LJSpeech"]`) and get the developer id that
 * {@link getModelDeveloperId} understands, or "" when the owners are not recognised. Re-hosters
 * (mlx-community, unsloth ...) never count as the developer.
 */
declare function getDeveloperIdFromBaseModel(baseModel: string | readonly string[] | null | undefined): string;
/**
 * The icon file for a model, from its developer name and/or ids, wherever the library has one: the model-family
 * icons first (/icons/models/), then the brand tile of the developer (/icons/providers/, e.g. Cloudflare, Liquid AI,
 * BAAI). Returns null when the library has no art for that developer; the host then draws its own neutral tile.
 */
declare function getModelIconPath(developer: string | null | undefined, ...ids: Array<string | null | undefined>): string | null;
declare function getDeveloperIconPath(developer: string | null | undefined): string | null;
declare function getProviderIconOptions({ all }?: {
    /** Every brand there is a picture of (about 700), not only the common providers. @defaultValue false */
    all?: boolean;
}): {
    value: string;
    label: string;
}[];
declare function normalizeProviderId(id: string | null | undefined): string;
declare function getIconPath(providerId: string | null | undefined): string | null;
interface ProviderIconProps {
    /** Provider id; resolved to a built-in icon by name (e.g. "openai", "anthropic"). */
    provider: string;
    className?: string;
    /** Icon size in pixels. @defaultValue 20 */
    size?: number;
    /** Render as a rounded avatar tile with a subtle background. */
    rounded?: boolean;
    /** Custom icon URL that overrides the built-in lookup (falls back on load error). */
    iconUrl?: string | null;
}
/** Provider logo resolved by id (or a custom `iconUrl`), with a letter/SVG fallback for unknown providers. */
declare function ProviderIcon({ provider, className, size, rounded, iconUrl, }: ProviderIconProps): React.JSX.Element;
/** {@link ProviderIcon} preset that is always rounded with a background (avatar style). */
declare function ProviderAvatar({ provider, size, className, }: {
    /** Provider id (resolved by name). */
    provider: string;
    /** Icon size in pixels. @defaultValue 32 */
    size?: number;
    className?: string;
}): React.JSX.Element;
declare const ProviderNames: Record<string, string>;
declare function getProviderName(providerId: string | null | undefined): string;
interface ModelIconProps {
    /** Model's own icon URL or `/icons/models/` filename (highest priority). */
    iconUrl?: string | null;
    /** Developer/maker id, used to resolve a developer icon (second priority). */
    developer?: string | null;
    /** Provider id, used as the final fallback icon. */
    provider: string;
    className?: string;
    /** Icon size in pixels. @defaultValue 20 */
    size?: number;
    /** Render as a rounded avatar tile with a subtle background. */
    rounded?: boolean;
}
/**
 * ModelIcon component with priority system:
 * 1. Model's own icon_url (custom URL or path to /icons/models/)
 * 2. Developer's icon (its model-family art, else its brand tile)
 * 3. Provider's icon (fallback)
 *
 * Uses state to track failures so React re-renders and falls through
 * to the next priority level when an image can't be loaded.
 */
declare function ModelIcon({ iconUrl, developer, provider, className, size, rounded, }: ModelIconProps): React.JSX.Element;
/** {@link ModelIcon} preset that is always rounded with a background (avatar style). */
declare function ModelAvatar({ iconUrl, developer, provider, size, className, }: {
    /** Model's own icon URL or filename (highest priority). */
    iconUrl?: string | null;
    /** Developer id (second priority). */
    developer?: string | null;
    /** Provider id (fallback). */
    provider: string;
    /** Icon size in pixels. @defaultValue 32 */
    size?: number;
    className?: string;
}): React.JSX.Element;

export { ModelAvatar as M, ProviderAvatar as P, ModelIcon as a, getModelDeveloperId as b, getModelIconPath as c, getProviderName as d, ProviderIcon as e, ProviderNames as f, getDeveloperIdFromBaseModel as g, getDeveloperIconPath as h, getIconPath as i, getProviderIconOptions as j, normalizeProviderId as n };
