"use client";
import { IconButton } from './chunk-EW2R36U6.js';
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { Trash2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MemoryItem({ value, title, kind, meta, onForget, forgetLabel, className }) {
  const quiet = [kind, title, meta].filter((x) => x != null && x !== "" && x !== false);
  return /* @__PURE__ */ jsxs("div", { "data-yunui": "memory-item", className: cn("group/memory flex items-center gap-3 py-3 text-sm", className), children: [
    /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsx("div", { className: "leading-6 break-words", children: value }),
      quiet.length > 0 && /* @__PURE__ */ jsx("p", { className: "mt-0.5 text-xs leading-5 text-muted-foreground break-words", children: quiet.map((x, i) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
        i > 0 && /* @__PURE__ */ jsx("span", { "aria-hidden": true, children: " \xB7 " }),
        x
      ] }, i)) })
    ] }),
    onForget && /* @__PURE__ */ jsx(
      IconButton,
      {
        label: forgetLabel ?? "Forget",
        icon: /* @__PURE__ */ jsx(Trash2, { className: "size-4" }),
        onClick: onForget,
        className: "size-8 shrink-0 p-0 grid place-items-center text-muted-foreground hover:bg-error-soft hover:text-error [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/memory:opacity-100 [@media(hover:hover)]:group-focus-within/memory:opacity-100 focus-visible:opacity-100"
      }
    )
  ] });
}
function MemoryList({ children, empty, ariaLabel, className }) {
  const items = React.Children.toArray(children);
  if (!items.length) return empty != null ? /* @__PURE__ */ jsx("div", { "data-yunui": "memory-list-empty", className: "py-3 text-sm text-muted-foreground", children: empty }) : null;
  return /* @__PURE__ */ jsx("ul", { "data-yunui": "memory-list", "aria-label": ariaLabel, className: cn("divide-y divide-border", className), children: items.map((c, i) => /* @__PURE__ */ jsx("li", { children: c }, React.isValidElement(c) && c.key != null ? c.key : i)) });
}
function MemoryGroup({ label, children, className }) {
  const id = React.useId();
  return /* @__PURE__ */ jsxs("section", { "data-yunui": "memory-group", "aria-labelledby": id, className: cn("pt-4 first:pt-3.5", className), children: [
    /* @__PURE__ */ jsx("h4", { id, className: "text-xs font-medium text-muted-foreground", children: label }),
    /* @__PURE__ */ jsx(MemoryList, { children })
  ] });
}

export { MemoryGroup, MemoryItem, MemoryList };
//# sourceMappingURL=chunk-K3HSVPZP.js.map
//# sourceMappingURL=chunk-K3HSVPZP.js.map