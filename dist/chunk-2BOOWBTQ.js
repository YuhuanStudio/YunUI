"use client";
import { cn } from './chunk-HB7CGNBN.js';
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
    showIcon && /* @__PURE__ */ jsx(Quote, { "aria-hidden": true, className: "mx-auto mb-6 h-8 w-8 text-muted-foreground/30" }),
    /* @__PURE__ */ jsx("blockquote", { className: "bg-linear-to-r from-foreground to-muted-foreground/70 bg-clip-text text-2xl leading-snug font-semibold tracking-tight text-balance text-transparent md:text-3xl", children }),
    cite != null && /* @__PURE__ */ jsx("figcaption", { className: "text-caption mt-6", children: cite })
  ] });
}

export { PullQuote };
//# sourceMappingURL=chunk-2BOOWBTQ.js.map
//# sourceMappingURL=chunk-2BOOWBTQ.js.map