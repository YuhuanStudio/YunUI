"use client";

import * as React from "react";
import { askForLessMotion, useIsomorphicLayoutEffect } from "../lib/motion-env";
import { holdInside } from "../lib/theme-still";
import { englishUseT } from "./default-messages";

/**
 * Adapter layer — lets framework-coupled primitives (routing, images, i18n)
 * run in any host app. Consumers inject their framework's implementations via
 * <YunUIProvider>; without it, zero-dependency defaults are used.
 */

export interface YunUILinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  children?: React.ReactNode;
}

export interface YunUIImageProps {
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

export interface YunUIRouter {
  push: (href: string) => void;
  replace: (href: string) => void;
  back: () => void;
}

export type TranslateFn = (key: string, vars?: Record<string, unknown>) => string;
export type TranslateFactory = (namespace?: string) => TranslateFn;

export interface YunUIAdapters {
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
   * (`https://cdn.jsdelivr.net/npm/@yuhuanowo/yunui@0.2/icons`), so provider/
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

// ---- defaults -------------------------------------------------------------

const DefaultLink: React.FC<YunUILinkProps> = ({ href, children, ...rest }) => (
  <a href={href} {...rest}>
    {children}
  </a>
);

const DefaultImage: React.FC<YunUIImageProps> = ({
  src,
  alt,
  width,
  height,
  className,
  style,
  onError,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  unoptimized: _unoptimized,
}) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src={src}
    alt={alt}
    width={width}
    height={height}
    className={className}
    style={style}
    // mostly icons, and there may be hundreds in a list
    loading="lazy"
    decoding="async"
    onError={onError}
  />
);

function defaultUseRouter(): YunUIRouter {
  return {
    push: (href) => {
      if (typeof window !== "undefined") window.location.href = href;
    },
    replace: (href) => {
      if (typeof window !== "undefined") window.location.replace(href);
    },
    back: () => {
      if (typeof window !== "undefined") window.history.back();
    },
  };
}

export const DEFAULT_ADAPTERS: YunUIAdapters = {
  Link: DefaultLink,
  Image: DefaultImage,
  useRouter: defaultUseRouter,
  useT: englishUseT,
  // Bundled icons via jsDelivr — zero-setup default. Override to self-host/extend.
  // Pinned to the 0.2.x line (jsDelivr resolves @0.2 to the latest 0.2.x); bump
  // this when the major/minor moves (see CLAUDE.md versioning policy).
  iconBasePath: "https://cdn.jsdelivr.net/npm/@yuhuanowo/yunui@0.2/icons",
};

// ---- context --------------------------------------------------------------

export const YunUIContext = React.createContext<YunUIAdapters>(DEFAULT_ADAPTERS);

export interface YunUIProviderProps {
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

export function YunUIProvider({ adapters, reducedMotion = false, shadowRoots, children }: YunUIProviderProps) {
  // by what is in it: hosts write the array inline
  const kept = React.useRef<ShadowRoot[]>([]);
  const shadows = (shadowRoots ?? []).filter((root): root is ShadowRoot => Boolean(root));
  if (shadows.length !== kept.current.length || shadows.some((root, i) => root !== kept.current[i])) kept.current = shadows;
  const inside = kept.current;
  useIsomorphicLayoutEffect(() => (reducedMotion ? askForLessMotion(inside) : undefined), [reducedMotion, inside]);
  useIsomorphicLayoutEffect(() => (inside.length ? holdInside(inside) : undefined), [inside]);
  const { Link, Image, useRouter, useT, iconBasePath } = { ...DEFAULT_ADAPTERS, ...adapters };
  // By its parts: hosts write `adapters={{ … }}` inline, and a new object would redraw everything that reads this.
  const value = React.useMemo<YunUIAdapters>(
    () => ({ Link, Image, useRouter, useT, iconBasePath }),
    [Link, Image, useRouter, useT, iconBasePath]
  );
  return <YunUIContext.Provider value={value}>{children}</YunUIContext.Provider>;
}

export function useYunUI(): YunUIAdapters {
  return React.useContext(YunUIContext);
}
