"use client";
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function PageTurn({ previous, next, labels, className, ...props }) {
  const { Link } = useYunUI();
  if (!previous && !next) return null;
  const side = (link, forward) => {
    const Glyph = forward ? ChevronRight : ChevronLeft;
    const word = forward ? labels?.next ?? "Next" : labels?.previous ?? "Previous";
    return /* @__PURE__ */ jsxs(
      Link,
      {
        href: link.href,
        rel: forward ? "next" : "prev",
        className: cn("flex min-h-11 min-w-0 flex-col gap-0.5 rounded-xl px-2 py-1.5 no-underline transition-colors duration-(--dur-fast) hover:bg-hover focus-ring-inset", forward ? "items-end text-end @min-[24rem]:col-start-2" : "items-start text-start"),
        children: [
          /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1 text-xs text-muted-foreground", children: [
            !forward && /* @__PURE__ */ jsx(Glyph, { "aria-hidden": true, className: "size-3 shrink-0 rtl:rotate-180" }),
            word,
            forward && /* @__PURE__ */ jsx(Glyph, { "aria-hidden": true, className: "size-3 shrink-0 rtl:rotate-180" })
          ] }),
          /* @__PURE__ */ jsx("span", { className: "line-clamp-2 max-w-full break-words text-sm font-medium text-foreground", children: link.title })
        ]
      }
    );
  };
  return /* @__PURE__ */ jsx("nav", { ...props, "aria-label": labels?.nav ?? "Previous and next page", "data-yunui": "page-turn", className: cn("@container w-full min-w-0", className), children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-2 @min-[24rem]:grid-cols-2 @min-[24rem]:gap-4", children: [
    previous && side(previous, false),
    next && side(next, true)
  ] }) });
}

export { PageTurn };
//# sourceMappingURL=chunk-AGSZWCAD.js.map
//# sourceMappingURL=chunk-AGSZWCAD.js.map