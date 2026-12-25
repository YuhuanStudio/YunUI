"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function RankedList({ items, ariaLabel, empty, className }) {
  if (!items.length) return empty != null ? /* @__PURE__ */ jsx("div", { className: "py-3 text-sm text-muted-foreground", children: empty }) : null;
  return /* @__PURE__ */ jsx("ol", { "data-yunui": "ranked-list", "aria-label": ariaLabel, className: cn("flex flex-col divide-y divide-border", className), children: items.map((it, i) => /* @__PURE__ */ jsxs("li", { className: "flex items-center gap-3 py-2 text-sm", children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "w-5 shrink-0 text-right text-xs tabular-nums text-muted-foreground", children: i + 1 }),
    /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("span", { className: "block truncate", children: it.title }),
      it.subtitle != null && /* @__PURE__ */ jsx("span", { className: "block truncate text-xs text-muted-foreground", children: it.subtitle })
    ] }),
    it.badges,
    it.value != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: it.value })
  ] }, it.id)) });
}

export { RankedList };
//# sourceMappingURL=chunk-YTLQATBK.js.map
//# sourceMappingURL=chunk-YTLQATBK.js.map