import * as React from 'react';

/**
 * Adapter layer — lets framework-coupled primitives (routing, images, i18n)
 * run in any host app. Consumers inject their framework's implementations via
 * <YunUIProvider>; without it, zero-dependency defaults are used.
 */
interface YunUILinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
    href: string;
    children?: React.ReactNode;
}
interface YunUIImageProps {
    src: string;
    alt: string;
    width?: number;
    height?: number;
    className?: string;
    style?: React.CSSProperties;
    /** Honored by next/image; ignored by the default <img>. */
    unoptimized?: boolean;
    /** Fired when the image fails to load (used for icon fallbacks). */
    onError?: () => void;
}
interface YunUIRouter {
    push: (href: string) => void;
    replace: (href: string) => void;
    back: () => void;
}
type TranslateFn = (key: string, vars?: Record<string, unknown>) => string;
type TranslateFactory = (namespace?: string) => TranslateFn;
interface YunUIAdapters {
    Link: React.ComponentType<YunUILinkProps>;
    Image: React.ComponentType<YunUIImageProps>;
    useRouter: () => YunUIRouter;
    useT: TranslateFactory;
    /**
     * Base URL/path under which the AI provider/model icon assets are served.
     * The library resolves icons to `<iconBasePath>/providers/*.png` and
     * `<iconBasePath>/models/*.png`.
     *
     * Defaults to the **bundled** icon set served via jsDelivr
     * (`https://cdn.jsdelivr.net/npm/@yuhuanowo/yunui@0.3/icons`), so provider/
     * model icons work with zero setup. To self-host — and to extend with your own
     * icons — copy the package's `icons/` (or this repo's `site/public/icons`)
     * into your app and point this at it (`/icons`, `/assets/icons`, a CDN, …).
     *
     * **Offline / local-first apps:** run `npx yunui icons public/icons` to copy
     * the bundled set next to your app, then pass `iconBasePath: "/icons"`. The
     * CDN default is kept for zero-setup use; nothing is fetched from it once a
     * base path is set.
     *
     * next/image consumers: either self-host, or allow `cdn.jsdelivr.net` in
     * `images.remotePatterns`.
     */
    iconBasePath: string;
}
declare const YunUIContext: React.Context<YunUIAdapters>;
interface YunUIProviderProps {
    /** Partial overrides; unspecified adapters fall back to defaults. */
    adapters?: Partial<YunUIAdapters>;
    /**
     * The app's own "less motion" setting. `true` stills YunUI's movement, made by scripts and by CSS, on the whole page;
     * otherwise the reader's system setting decides.
     */
    reducedMotion?: boolean;
    /**
     * The shadow roots that hold YunUI components, which the document's rules cannot reach: `reducedMotion` stills their
     * CSS too, and a change of theme (on `<html>` or on the root's host) starts no colour transitions in them.
     */
    shadowRoots?: readonly (ShadowRoot | null | undefined)[];
    children: React.ReactNode;
}
declare function YunUIProvider({ adapters, reducedMotion, shadowRoots, children }: YunUIProviderProps): React.JSX.Element;
declare function useYunUI(): YunUIAdapters;

/**
 * English for the strings components read through `useT`, by namespace, so a host without translations never shows a key.
 * Exported as `yunuiMessages`: what a host has to translate, to copy from and to test its own messages against.
 */
declare const ENGLISH: Readonly<Record<string, Readonly<Record<string, string>>>>;
/**
 * The keys of `yunuiMessages` a host's messages do not have, as `namespace.key`; empty when all are there. `messages` may
 * be nested (`{ common: { select: { search } } }`), flat (`{ "common.select.search": … }`) or a mix. A key that is
 * missing shows in English without a word, so call this in a test: `expect(missingMessages(zhTW)).toEqual([])`.
 */
declare function missingMessages(messages: object): string[];

export { type TranslateFactory, type TranslateFn, type YunUIAdapters, YunUIContext, type YunUIImageProps, type YunUILinkProps, YunUIProvider, type YunUIRouter, missingMessages, useYunUI, ENGLISH as yunuiMessages };
