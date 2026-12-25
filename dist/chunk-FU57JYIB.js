"use client";
import { IconAction, rowHeadingClass } from './chunk-RHJZMEB3.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { Trash2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MemoryItem({ value, title, kind, meta, onForget, forgetLabel, className }) {
  const quiet = [kind, title, meta].filter((x) => x != null && x !== "" && x !== false);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "memory-item", className: cn("group/memory flex min-h-11 items-center gap-2 py-1.5", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("div", { className: "break-words text-ui", children: value }),
      quiet.length > 0 && /* @__PURE__ */ jsx("p", { className: "m-0 break-words text-2xs text-muted-foreground", children: quiet.map((x, i) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
        i > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }),
        x
      ] }, i)) })
    ] }),
    onForget && /* @__PURE__ */ jsx(
      IconAction,
      {
        size: "md",
        tone: "danger",
        label: forgetLabel ?? "Forget",
        onClick: onForget,
        className: "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/memory:opacity-100 [@media(hover:hover)]:group-focus-within/memory:opacity-100 focus-visible:opacity-100",
        children: /* @__PURE__ */ jsx(Trash2, { "aria-hidden": true })
      }
    )
  ] });
}
function MemoryList({ children, empty, ariaLabel, className }) {
  const items = React.Children.toArray(children);
  if (!items.length) return empty != null ? /* @__PURE__ */ jsx("div", { "data-yunui": "memory-list-empty", className: "py-3 text-ui text-muted-foreground", children: empty }) : null;
  return /* @__PURE__ */ jsx("ul", { "data-yunui": "memory-list", "aria-label": ariaLabel, className: cn("m-0 list-none divide-y divide-hairline p-0", className), children: items.map((c, i) => /* @__PURE__ */ jsx("li", { children: c }, React.isValidElement(c) && c.key != null ? c.key : i)) });
}
function MemoryGroup({ label, children, className }) {
  const id = React.useId();
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "memory-group", "aria-labelledby": id, className: cn("pt-3", className), children: [
    /* @__PURE__ */ jsx("h3", { id, className: cn("m-0", rowHeadingClass, "px-0 pt-0"), children: label }),
    /* @__PURE__ */ jsx(MemoryList, { children })
  ] });
}

export { MemoryGroup, MemoryItem, MemoryList };
//# sourceMappingURL=chunk-FU57JYIB.js.map
//# sourceMappingURL=chunk-FU57JYIB.js.map