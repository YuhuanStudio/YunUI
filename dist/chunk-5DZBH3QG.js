"use client";
import { AuthShell } from './chunk-5NSEJWXG.js';
import { Button } from './chunk-BJKZORNJ.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { useEffect } from 'react';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';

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
  return /* @__PURE__ */ jsxs(
    AuthShell,
    {
      brand: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Image, { src: logoSrc, alt: "", width: 32, height: 32 }),
        /* @__PURE__ */ jsx("span", { className: "text-sm font-semibold", children: appName })
      ] }),
      icon: /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "flex text-error [&_svg]:size-5", children: icon }),
      title,
      subtitle,
      centered: true,
      children: [
        children,
        /* @__PURE__ */ jsx("p", { className: "mb-6 text-center text-sm text-muted-foreground", children: appeal }),
        /* @__PURE__ */ jsx(Button, { type: "button", onClick: onBack, loading, className: "w-full", children: backLabel })
      ]
    }
  );
}

export { AccountLockedCard };
//# sourceMappingURL=chunk-5DZBH3QG.js.map
//# sourceMappingURL=chunk-5DZBH3QG.js.map