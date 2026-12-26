"use client";
import { useInRowList, listedRowClass, rowBoxClass } from './chunk-WMKBJIRC.js';
import { useYunUI } from './chunk-5BLBDAAO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { ChevronRight } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function LinkRow({ icon, title, description, href, external, className }) {
  const { Link } = useYunUI();
  const listed = useInRowList();
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    icon != null && /* @__PURE__ */ jsx("span", { className: "flex size-5 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-4", children: icon }),
    /* @__PURE__ */ jsxs("span", { className: "flex min-w-0 flex-1 flex-col", children: [
      /* @__PURE__ */ jsx("span", { title: typeof title === "string" ? title : void 0, className: "truncate text-ui font-medium text-foreground", children: title }),
      description && /* @__PURE__ */ jsx("span", { title: typeof description === "string" ? description : void 0, className: "truncate text-2xs text-muted-foreground", children: description })
    ] }),
    /* @__PURE__ */ jsx(ChevronRight, { size: 14, "aria-hidden": true, className: "shrink-0 text-muted-foreground" })
  ] });
  const cls = cn("flex min-h-11 items-center gap-2 py-2 transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset", listed ? cn(listedRowClass, "px-2") : cn(rowBoxClass, "px-3"), className);
  if (external) {
    return /* @__PURE__ */ jsx("a", { href, target: "_blank", rel: "noopener noreferrer", className: cls, children: inner });
  }
  return /* @__PURE__ */ jsx(Link, { href, className: cls, children: inner });
}

export { LinkRow };
//# sourceMappingURL=chunk-YCW2VQC7.js.map
//# sourceMappingURL=chunk-YCW2VQC7.js.map