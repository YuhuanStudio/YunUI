"use client";
import { jsx } from 'react/jsx-runtime';
import * as React from 'react';

const DefaultLink = ({ href, children, ...rest }) => /* @__PURE__ */ jsx("a", { href, ...rest, children });
const DefaultImage = ({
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
const identityTranslate = (key) => key;
const defaultUseT = () => identityTranslate;
const DEFAULT_ADAPTERS = {
  Link: DefaultLink,
  Image: DefaultImage,
  useRouter: defaultUseRouter,
  useT: defaultUseT,
  // Bundled icons via jsDelivr — zero-setup default. Override to self-host/extend.
  // Pinned to the 0.2.x line (jsDelivr resolves @0.2 to the latest 0.2.x); bump
  // this when the major/minor moves (see CLAUDE.md versioning policy).
  iconBasePath: "https://cdn.jsdelivr.net/npm/@yuhuanowo/yunui@0.2/icons"
};
const YunUIContext = React.createContext(DEFAULT_ADAPTERS);
function YunUIProvider({ adapters, children }) {
  const value = React.useMemo(
    () => ({ ...DEFAULT_ADAPTERS, ...adapters }),
    [adapters]
  );
  return /* @__PURE__ */ jsx(YunUIContext.Provider, { value, children });
}
function useYunUI() {
  return React.useContext(YunUIContext);
}

export { DEFAULT_ADAPTERS, YunUIContext, YunUIProvider, useYunUI };
//# sourceMappingURL=context.js.map
//# sourceMappingURL=context.js.map