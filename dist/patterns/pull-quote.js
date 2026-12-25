"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import { Quote } from 'lucide-react';
import { cn } from '../lib/cn.js';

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
//# sourceMappingURL=pull-quote.js.map
//# sourceMappingURL=pull-quote.js.map