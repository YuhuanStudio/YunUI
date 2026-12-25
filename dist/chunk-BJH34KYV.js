"use client";
import { Button } from './chunk-GP6DZ4YF.js';
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { useEffect } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

function AccountLockedCard({
  appName,
  logoSrc = "/favicon.ico",
  icon,
  title,
  subtitle,
  appeal,
  backLabel,
  onBack,
  onMount,
  loading = false,
  children
}) {
  const { Image } = useYunUI();
  useEffect(() => {
    onMount?.();
  }, []);
  return /* @__PURE__ */ jsx("div", { className: "min-h-dvh bg-background flex items-center justify-center px-6", children: /* @__PURE__ */ jsxs("div", { className: "w-full max-w-sm", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-2.5 mb-8", children: [
      /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: appName, width: 32, height: 32 }),
      /* @__PURE__ */ jsx("span", { className: "font-semibold text-sm", children: appName })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "p-6 bg-card border border-border rounded-2xl", children: [
      /* @__PURE__ */ jsx("div", { className: "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-error-soft", children: icon }),
      /* @__PURE__ */ jsx("h1", { className: "text-xl font-semibold mb-2 text-center", children: title }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-5 text-center", children: subtitle }),
      children,
      /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-6 text-center", children: appeal }),
      /* @__PURE__ */ jsx(
        Button,
        {
          type: "button",
          onClick: onBack,
          disabled: loading,
          className: "w-full",
          children: backLabel
        }
      )
    ] })
  ] }) });
}

export { AccountLockedCard };
//# sourceMappingURL=chunk-BJH34KYV.js.map
//# sourceMappingURL=chunk-BJH34KYV.js.map