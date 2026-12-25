"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function SuggestionList({ items, onPick, idBase, className }) {
  return /* @__PURE__ */ jsx("div", { className: cn("flex flex-col", className), children: items.map((text, index) => /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      disabled: !onPick,
      onClick: () => onPick?.(text, index),
      className: "-mx-1.5 flex min-h-8 items-center gap-2 rounded-md border-b border-border px-1.5 py-1.5 text-left text-[12.5px] text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50",
      children: [
        /* @__PURE__ */ jsxs("svg", { width: "11", height: "11", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", className: "shrink-0 text-muted-foreground", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx("path", { d: "M9 10l-5 5 5 5" }),
          /* @__PURE__ */ jsx("path", { d: "M20 4v7a4 4 0 0 1-4 4H4" })
        ] }),
        text
      ]
    },
    `${idBase}-${index}`
  )) });
}

export { SuggestionList };
//# sourceMappingURL=chunk-CXWTHFFV.js.map
//# sourceMappingURL=chunk-CXWTHFFV.js.map