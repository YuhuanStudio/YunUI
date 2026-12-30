"use client";
import { englishUseT } from './chunk-V7WZLNLU.js';
import { useIsomorphicLayoutEffect, askForLessMotion } from './chunk-LDSQY7D7.js';
import { holdInside } from './chunk-YQZMSOMH.js';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var DefaultLink = ({ href, children, ...rest }) => /* @__PURE__ */ jsx("a", { href, ...rest, children });
var DefaultImage = ({
  src,
  alt,
  width,
  height,
  className,
  style,
  onError,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  unoptimized: _unoptimized
}) => (
  // eslint-disable-next-line @next/next/no-img-element
  /* @__PURE__ */ jsx(
    "img",
    {
      src,
      alt,
      width,
      height,
      className,
      style,
      loading: "lazy",
      decoding: "async",
      onError
    }
  )
);
function defaultUseRouter() {
  return {
    push: (href) => {
      if (typeof window !== "undefined") window.location.href = href;
    },
    replace: (href) => {
      if (typeof window !== "undefined") window.location.replace(href);
    },
    back: () => {
      if (typeof window !== "undefined") window.history.back();
    }
  };
}
var DEFAULT_ADAPTERS = {
  Link: DefaultLink,
  Image: DefaultImage,
  useRouter: defaultUseRouter,
  useT: englishUseT,
  // Bundled icons via jsDelivr — zero-setup default. Override to self-host/extend.
  // Pinned to the 0.3.x line (jsDelivr resolves @0.3 to the latest 0.3.x); bump
  // this when the major/minor moves (see CLAUDE.md versioning policy).
  iconBasePath: "https://cdn.jsdelivr.net/npm/@yuhuanowo/yunui@0.3/icons"
};
var YunUIContext = /* @__PURE__ */ React.createContext(DEFAULT_ADAPTERS);
function YunUIProvider({ adapters, reducedMotion = false, shadowRoots, children }) {
  const kept = React.useRef([]);
  const shadows = (shadowRoots ?? []).filter((root) => Boolean(root));
  if (shadows.length !== kept.current.length || shadows.some((root, i) => root !== kept.current[i])) kept.current = shadows;
  const inside = kept.current;
  useIsomorphicLayoutEffect(() => reducedMotion ? askForLessMotion(inside) : void 0, [reducedMotion, inside]);
  useIsomorphicLayoutEffect(() => inside.length ? holdInside(inside) : void 0, [inside]);
  const { Link, Image, useRouter, useT, iconBasePath } = { ...DEFAULT_ADAPTERS, ...adapters };
  const value = React.useMemo(
    () => ({ Link, Image, useRouter, useT, iconBasePath }),
    [Link, Image, useRouter, useT, iconBasePath]
  );
  return /* @__PURE__ */ jsx(YunUIContext.Provider, { value, children });
}
function useYunUI() {
  return React.useContext(YunUIContext);
}

export { DEFAULT_ADAPTERS, YunUIContext, YunUIProvider, useYunUI };
//# sourceMappingURL=chunk-SG7PLPQ5.js.map
//# sourceMappingURL=chunk-SG7PLPQ5.js.map