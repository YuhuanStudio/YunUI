/**
 * No transitions until the change in hand has been styled and painted, on the page and in every shadow root given to
 * `YunUIProvider`. A theme set on `<html>` or on the host of such a root needs no call; one that is set anywhere else
 * does: call this just before. `roots` adds shadow roots no provider knows.
 */
declare function holdTransitions(roots?: readonly ShadowRoot[]): void;

/**
 * Runtime theming for YunUI's token system.
 *
 * The design tokens (styles/tokens.css) are driven by data-* attributes on a
 * root element. Switching a role's palette is a single attribute change — no
 * rebuild, instant, and it cascades to every component/utility that consumes the
 * semantic tokens (e.g. the `bg-brand-solid-strong` / `text-accent-on-background-*`
 * utilities). Light/dark itself is still owned by your theme manager (e.g.
 * next-themes via the `.dark` class); this layer governs brand/accent/neutral
 * palette + solid/surface style.
 *
 *   import { applyTheme, useYunUITheme, YUNUI_PALETTES } from "@yuhuanowo/yunui";
 *   applyTheme({ brand: "emerald", accent: "violet" });   // imperative
 *   const [theme, setTheme] = useYunUITheme({ brand: "blue" }); // React, persisted
 */
type YunUIPalette = "gray" | "sand" | "slate" | "mint" | "rose" | "dusk" | "red" | "orange" | "amber" | "yellow" | "lime" | "moss" | "green" | "emerald" | "teal" | "aqua" | "cyan" | "blue" | "indigo" | "violet" | "plum" | "magenta" | "fuchsia" | "pink";
/** @deprecated Has no effect: it sets `data-solid`, which no stylesheet reads. */
type YunUISolid = "color" | "contrast" | "inverse";
/** @deprecated Has no effect: it sets `data-surface`, which no stylesheet reads. */
type YunUISurface = "filled" | "translucent";
/** Color scheme — usually managed by your theme manager, exposed here for completeness. */
type YunUIColorScheme = "light" | "dark";
interface YunUITheme {
    /** Primary brand palette. */
    brand?: YunUIPalette;
    /** Secondary accent palette. */
    accent?: YunUIPalette;
    /** Neutral/gray palette (typically gray, sand, or slate). */
    neutral?: YunUIPalette;
    /** @deprecated Has no effect: no stylesheet reads it. */
    solid?: YunUISolid;
    /** @deprecated Has no effect: no stylesheet reads it. */
    surface?: YunUISurface;
    theme?: YunUIColorScheme;
    /**
     * Opt the legacy monochrome accent into the brand palette: `"brand"` makes
     * accent-driven components follow `brand`; `"mono"` (default) keeps the
     * original monochrome accent. Pairs with the `data-accent-source` CSS hook.
     */
    accentSource?: YunUIAccentSource;
}
/** Source for the accent color: the brand palette, or the default monochrome. */
type YunUIAccentSource = "brand" | "mono";
/** All palettes available to the brand/accent/neutral roles (for building pickers). */
declare const YUNUI_PALETTES: YunUIPalette[];
/**
 * Curated multi-color theme presets — beautiful {brand, accent, neutral}
 * combinations. Apply one with `applyTheme(YUNUI_THEME_PRESETS.aurora)` or feed
 * them into a theme picker. Each pairs a brand with a complementary accent and a
 * neutral tuned to the same temperature.
 */
interface YunUIThemePreset {
    /** Display name. */
    label: string;
    brand: YunUIPalette;
    accent: YunUIPalette;
    neutral: YunUIPalette;
}
declare const YUNUI_THEME_PRESETS: {
    aurora: {
        label: string;
        brand: "blue";
        accent: "violet";
        neutral: "slate";
    };
    sunset: {
        label: string;
        brand: "orange";
        accent: "pink";
        neutral: "sand";
    };
    forest: {
        label: string;
        brand: "green";
        accent: "lime";
        neutral: "gray";
    };
    ocean: {
        label: string;
        brand: "cyan";
        accent: "teal";
        neutral: "slate";
    };
    grape: {
        label: string;
        brand: "violet";
        accent: "magenta";
        neutral: "dusk";
    };
    ember: {
        label: string;
        brand: "red";
        accent: "amber";
        neutral: "sand";
    };
    lagoon: {
        label: string;
        brand: "teal";
        accent: "emerald";
        neutral: "mint";
    };
    blossom: {
        label: string;
        brand: "pink";
        accent: "fuchsia";
        neutral: "rose";
    };
    royal: {
        label: string;
        brand: "indigo";
        accent: "blue";
        neutral: "slate";
    };
    citrus: {
        label: string;
        brand: "lime";
        accent: "yellow";
        neutral: "sand";
    };
    orchid: {
        label: string;
        brand: "plum";
        accent: "violet";
        neutral: "dusk";
    };
    mono: {
        label: string;
        brand: "gray";
        accent: "gray";
        neutral: "gray";
    };
};
/** Preset keys, e.g. for iterating in a picker. */
type YunUIThemePresetName = keyof typeof YUNUI_THEME_PRESETS;
/**
 * Apply theme attributes to an element (defaults to <html>). Only the keys you
 * pass are written; pass `null` for a key to clear it. Safe to call on the
 * server (no-ops when there is no document and no explicit element).
 */
declare function applyTheme(theme: Partial<Record<keyof YunUITheme, string | null>>, el?: HTMLElement | null): void;
/** Read the current theme attributes back off an element (defaults to <html>). */
declare function readTheme(el?: HTMLElement | null): YunUITheme;
/**
 * React hook for runtime theming. Returns the current theme and a setter that
 * merges a patch, applies it to <html>, and persists to localStorage. On mount
 * it hydrates from localStorage (falling back to `defaults`) and applies it.
 */
declare function useYunUITheme(defaults?: YunUITheme): [YunUITheme, (patch: YunUITheme) => void];

export { YUNUI_PALETTES, YUNUI_THEME_PRESETS, type YunUIAccentSource, type YunUIColorScheme, type YunUIPalette, type YunUISolid, type YunUISurface, type YunUITheme, type YunUIThemePreset, type YunUIThemePresetName, applyTheme, holdTransitions, readTheme, useYunUITheme };
