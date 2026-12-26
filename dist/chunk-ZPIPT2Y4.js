"use client";
import { useReorder } from './chunk-ZU232XF6.js';
import { StateMessage } from './chunk-ZJSDBAUT.js';
import { IconAction } from './chunk-7Q3SMPFW.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { GripVertical } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var defaultKey = (item) => item.id;
function SortableList({ items: itemsProp, defaultItems, onReorder, getKey = defaultKey, getName, canMove, renderItem, variant = "rows", disabled = false, labels, className, ...props }) {
  const [own, setOwn] = React.useState(defaultItems ?? []);
  const items = itemsProp ?? own;
  const keys = items.map(getKey);
  const byKey = new Map(items.map((item, i) => [keys[i], item]));
  const name = (key) => {
    const item = byKey.get(key);
    return item === void 0 ? "" : getName?.(item) ?? "";
  };
  const reorder = useReorder({
    ids: keys,
    disabled,
    name,
    labels,
    canMove: canMove && ((key) => canMove(byKey.get(key))),
    onReorder: (ids, move) => {
      const next = ids.map((key) => byKey.get(key));
      if (itemsProp === void 0) setOwn(next);
      onReorder?.(next, move);
    }
  });
  if (!items.length) return /* @__PURE__ */ jsx(StateMessage, { size: "panel", title: labels?.empty ?? "Nothing to sort" });
  const cards = variant === "cards";
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("ul", { "data-yunui": "sortable-list", className: cn("m-0 flex list-none flex-col p-0", cards ? "gap-2" : "gap-0.5", className), ...props, children: items.map((item, index) => {
      const key = keys[index];
      const pinned = canMove?.(item) === false;
      const spoken = name(key) || String(index + 1);
      return /* @__PURE__ */ jsxs(
        "li",
        {
          ...reorder.item(key),
          className: cn(
            "group/row flex min-h-11 min-w-0 items-center gap-1.5 rounded-xl py-1.5 pl-1.5 pr-3",
            cards ? "border border-border bg-card" : "hover:bg-hover",
            "data-[reorder=active]:bg-popover data-[reorder=active]:shadow-raised"
          ),
          children: [
            pinned || disabled ? /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "size-7 shrink-0" }) : /* @__PURE__ */ jsx(
              IconAction,
              {
                size: "md",
                label: labels?.handle?.(spoken) ?? `Move ${spoken}`,
                ...reorder.handle(key),
                className: "cursor-grab hit-area active:cursor-grabbing group-data-[reorder=active]/row:text-foreground",
                children: /* @__PURE__ */ jsx(GripVertical, { "aria-hidden": true })
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "min-w-0 flex-1", children: renderItem(item, index) })
          ]
        },
        key
      );
    }) }),
    reorder.status
  ] });
}

export { SortableList };
//# sourceMappingURL=chunk-ZPIPT2Y4.js.map
//# sourceMappingURL=chunk-ZPIPT2Y4.js.map