"use client";
import { StateMessage } from './chunk-XBUFKA7T.js';
import { cn } from './chunk-B6TUHL4I.js';
import { jsx, jsxs } from 'react/jsx-runtime';

function RankedList({ items, ariaLabel, empty, className }) {
  if (!items.length) return empty != null ? /* @__PURE__ */ jsx(StateMessage, { size: "line", title: empty, className }) : null;
  return /* @__PURE__ */ jsx("ol", { "data-yunui": "ranked-list", "aria-label": ariaLabel, className: cn("m-0 flex list-none flex-col divide-y divide-hairline p-0", className), children: items.map((it, i) => /* @__PURE__ */ jsxs("li", { className: cn("flex items-center gap-3 py-1.5 text-ui", it.subtitle != null ? "min-h-11" : "min-h-8"), children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "w-5 shrink-0 text-right text-xs tabular-nums text-muted-foreground", children: i + 1 }),
    /* @__PURE__ */ jsxs("span", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("span", { title: typeof it.title === "string" ? it.title : void 0, className: "block truncate", children: it.title }),
      it.subtitle != null && /* @__PURE__ */ jsx("span", { title: typeof it.subtitle === "string" ? it.subtitle : void 0, className: "block truncate text-2xs text-muted-foreground", children: it.subtitle })
    ] }),
    it.badges,
    it.value != null && /* @__PURE__ */ jsx("span", { className: "shrink-0 text-xs tabular-nums text-muted-foreground", children: it.value })
  ] }, it.id)) });
}

export { RankedList };
//# sourceMappingURL=chunk-MIB7JEYX.js.map
//# sourceMappingURL=chunk-MIB7JEYX.js.map