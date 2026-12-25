"use client";
import { useYunUI } from './chunk-6ZJVHERB.js';
import { cn } from './chunk-B6TUHL4I.js';
import { ChevronLeft } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function ProseArticle({ children, prose = true, className, ...props }) {
  return /* @__PURE__ */ jsx("article", { className: cn("mx-auto max-w-3xl px-6 py-16", className), ...props, children: prose ? /* @__PURE__ */ jsx("div", { className: "prose prose-neutral dark:prose-invert max-w-none", children }) : children });
}
function BackLink({ href, children, className }) {
  const { Link } = useYunUI();
  return /* @__PURE__ */ jsxs(
    Link,
    {
      href,
      className: cn(
        "mb-6 inline-flex min-h-6 items-center gap-1 rounded-full text-ui text-muted-foreground transition-colors hover:text-foreground focus-ring",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(ChevronLeft, { size: 14, "aria-hidden": true }),
        children
      ]
    }
  );
}

export { BackLink, ProseArticle };
//# sourceMappingURL=chunk-WGBG4BOL.js.map
//# sourceMappingURL=chunk-WGBG4BOL.js.map