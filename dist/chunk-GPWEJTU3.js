"use client";
import { useYunUI } from './chunk-CR3LZQJ4.js';
import { cn } from './chunk-B6TUHL4I.js';
import { ChevronRight } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function LinkRow({ icon, title, description, href, external, className }) {
  const { Link } = useYunUI();
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null && /* @__PURE__ */ jsx("span", { className: "text-muted-foreground shrink-0", children: icon }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
      /* @__PURE__ */ jsx("div", { className: "text-sm font-medium truncate", children: title }),
      description && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground truncate", children: description })
    ] }),
    /* @__PURE__ */ jsx(ChevronRight, { size: 16, className: "text-muted-foreground shrink-0" })
  ] });
  const cls = cn(
    "flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-hover transition-colors",
    className
  );
  if (external) {
    return /* @__PURE__ */ jsx("a", { href, target: "_blank", rel: "noopener noreferrer", className: cls, children: inner });
  }
  return /* @__PURE__ */ jsx(Link, { href, className: cls, children: inner });
}

export { LinkRow };
//# sourceMappingURL=chunk-GPWEJTU3.js.map
//# sourceMappingURL=chunk-GPWEJTU3.js.map