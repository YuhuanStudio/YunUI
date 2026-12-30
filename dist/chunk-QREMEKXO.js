"use client";
import { NavFold } from './chunk-4WXCR4IC.js';
import { Chevron, TextAction, IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import { Trash2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function SidebarSection({ title, action, empty, children, collapsible = false, open: asked, defaultOpen = true, onOpenChange, selectBar, className }) {
  const id = React.useId();
  const [own, setOwn] = React.useState(defaultOpen);
  const choosing = !!selectBar;
  const open = !collapsible || choosing || (asked ?? own);
  const none = React.Children.toArray(children).length === 0;
  const root = React.useRef(null);
  const held = React.useRef(false);
  React.useEffect(() => {
    if (choosing || !held.current) return;
    held.current = false;
    if (document.activeElement && document.activeElement !== document.body) return;
    (root.current?.querySelector("button, a[href]") ?? root.current)?.focus({ preventScroll: true });
  }, [choosing]);
  const words = /* @__PURE__ */ jsx("span", { id, className: "min-w-0 truncate", children: title });
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: root,
      role: "group",
      "aria-labelledby": choosing ? void 0 : id,
      tabIndex: -1,
      "data-yunui": "sidebar-section",
      onFocus: () => {
        if (choosing) held.current = true;
      },
      className: cn("flex min-w-0 flex-col gap-0.5 outline-none", className),
      children: [
        choosing ? selectBar : /* @__PURE__ */ jsxs("div", { className: "nav-section pl-(--row-x)! pr-1! pt-2! pb-1!", children: [
          collapsible ? /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              "aria-expanded": open,
              onClick: () => {
                setOwn(!open);
                onOpenChange?.(!open);
              },
              className: "-mx-1 flex min-w-0 items-center gap-1 rounded-full px-1 focus-ring-inset",
              children: [
                words,
                /* @__PURE__ */ jsx(Chevron, { open, className: "size-3" })
              ]
            }
          ) : words,
          action != null && /* @__PURE__ */ jsx("span", { className: "yunui-rail-full nav-section-end -my-1 flex shrink-0 items-center", children: action })
        ] }),
        /* @__PURE__ */ jsx(NavFold, { folded: !open, children: /* @__PURE__ */ jsxs("div", { className: "flex min-w-0 flex-col gap-0.5", children: [
          children,
          none && empty != null && /* @__PURE__ */ jsx("p", { className: "m-0 px-(--row-x) py-1 text-2xs text-muted-foreground", children: empty })
        ] }) })
      ]
    }
  );
}
function SidebarSelectBar({ count, total, onSelectAll, onDone, onDelete, actions, labels, className }) {
  const ref = React.useRef(null);
  const done = React.useRef(onDone);
  done.current = onDone;
  React.useEffect(() => {
    const node = ref.current;
    const place = node?.closest('[data-yunui="sidebar-section"]') ?? node;
    const key = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      done.current();
    };
    place?.addEventListener("keydown", key);
    return () => place?.removeEventListener("keydown", key);
  }, []);
  return /* @__PURE__ */ jsxs("div", { ref, role: "group", "aria-label": labels?.bar ?? "Selection", "data-yunui": "sidebar-select-bar", className: cn("flex min-w-0 items-center gap-0.5 pb-1 pl-(--row-x) pr-1 pt-2", className), children: [
    /* @__PURE__ */ jsx("span", { role: "status", className: "min-w-0 flex-1 truncate text-2xs font-semibold leading-4 tabular-nums", children: labels?.selected?.(count) ?? `${count} selected` }),
    /* @__PURE__ */ jsxs("span", { className: "-my-1 flex shrink-0 items-center gap-0.5", children: [
      onSelectAll && !(total !== void 0 && count >= total) && /* @__PURE__ */ jsx(TextAction, { onClick: onSelectAll, children: labels?.selectAll ?? "Select all" }),
      actions,
      onDelete && /* @__PURE__ */ jsx(IconAction, { label: labels?.delete ?? "Delete", tone: "danger", disabled: count === 0, onClick: onDelete, children: /* @__PURE__ */ jsx(Trash2, {}) }),
      /* @__PURE__ */ jsx(TextAction, { onClick: onDone, children: labels?.done ?? "Done" })
    ] })
  ] });
}

export { SidebarSection, SidebarSelectBar };
//# sourceMappingURL=chunk-QREMEKXO.js.map
//# sourceMappingURL=chunk-QREMEKXO.js.map