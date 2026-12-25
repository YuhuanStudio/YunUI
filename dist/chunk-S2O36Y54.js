"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { Quote } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function PullQuote({
  children,
  cite,
  showIcon = true,
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs("figure", { className: cn("mx-auto max-w-4xl text-center", className), ...props, children: [
    showIcon && /* @__PURE__ */ jsx(Quote, { "aria-hidden": true, className: "mx-auto mb-4 size-6 text-faint" }),
    /* @__PURE__ */ jsx("blockquote", { className: "m-0 break-words bg-linear-to-r from-foreground to-muted-foreground bg-clip-text text-2xl leading-snug font-semibold tracking-tight text-balance text-transparent md:text-3xl", children }),
    cite != null && /* @__PURE__ */ jsx("figcaption", { className: "text-caption mt-4", children: cite })
  ] });
}

export { PullQuote };
//# sourceMappingURL=chunk-S2O36Y54.js.map
//# sourceMappingURL=chunk-S2O36Y54.js.map