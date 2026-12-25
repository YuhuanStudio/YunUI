"use client";
import { useYunUI } from './chunk-CR3LZQJ4.js';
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
        "mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground",
        className
      ),
      children: [
        /* @__PURE__ */ jsx(ChevronLeft, { size: 16, "aria-hidden": true }),
        children
      ]
    }
  );
}

export { BackLink, ProseArticle };
//# sourceMappingURL=chunk-QTXCZFIA.js.map
//# sourceMappingURL=chunk-QTXCZFIA.js.map