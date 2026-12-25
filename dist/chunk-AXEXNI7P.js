"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsxs, jsx } from 'react/jsx-runtime';

function PageLayout({
  children,
  navbar,
  footer,
  hideFooter = false,
  transparentBg = false,
  mainClassName,
  mainId = "main-content",
  className
}) {
  return /* @__PURE__ */ jsxs("div", { className: cn("min-h-dvh flex flex-col relative", !transparentBg && "bg-background", className), children: [
    navbar,
    /* @__PURE__ */ jsx("main", { id: mainId, className: cn("flex-1 pt-28", mainClassName), children }),
    !hideFooter && footer
  ] });
}

export { PageLayout };
//# sourceMappingURL=chunk-AXEXNI7P.js.map
//# sourceMappingURL=chunk-AXEXNI7P.js.map