"use client";
import { NavFlyout, NavFold } from './chunk-4WXCR4IC.js';
import { RailContext } from './chunk-Q56XPUAI.js';
import { nameWhenCut } from './chunk-R4YZM4QU.js';
import { useOpenState } from './chunk-CHNFP23O.js';
import { useOffScreen } from './chunk-LELREKYN.js';
import { IconAction, Chevron } from './chunk-OKETOVS5.js';
import { useYunUI } from './chunk-SG7PLPQ5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useContext, createElement, useRef } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var holdsActive = (items) => items.some((item) => item.active || holdsActive(item.items ?? []));
function NavItem(props) {
  return props.items ? /* @__PURE__ */ jsx(NavFolder, { ...props }) : /* @__PURE__ */ jsx(NavRow, { ...props });
}
function NavFolder({ items = [], itemsFooter, open: given, defaultOpen, onOpenChange, depth = 0, chevron, hiddenLabel = (count) => `${count} more hidden`, foldLabel = "Show what is inside", ...row }) {
  const rail = useContext(RailContext);
  const inside = holdsActive(items);
  const [open, , toggle] = useOpenState(given, defaultOpen ?? inside, onOpenChange);
  const stays = (item) => !!item.active || holdsActive(item.items ?? []);
  const kept = items.filter(stays).length;
  const more = !open && !rail && kept > 0 ? items.length - kept : 0;
  const key = (item, i) => item.key ?? item.href ?? (typeof item.label === "string" ? item.label : i);
  const link = !!row.href && !rail;
  const extra = /* @__PURE__ */ jsxs(Fragment, { children: [
    more > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("span", { "aria-hidden": true, className: "yunui-swap-in text-xs font-normal tabular-nums text-muted-foreground", children: [
        "+",
        more
      ] }),
      /* @__PURE__ */ jsx("span", { className: "sr-only", children: hiddenLabel(more) })
    ] }),
    chevron
  ] });
  const own = link ? /* @__PURE__ */ jsx(
    NavRow,
    {
      ...row,
      depth,
      onClick: () => {
        row.onClick?.();
        if (!open) toggle();
      },
      chevron: more > 0 || chevron != null ? /* @__PURE__ */ jsx("span", { className: "flex items-center gap-1.5", children: extra }) : void 0,
      fold: /* @__PURE__ */ jsx(IconAction, { label: foldLabel, title: "", "aria-expanded": open, onClick: toggle, children: /* @__PURE__ */ jsx(Chevron, { open }) })
    }
  ) : /* @__PURE__ */ jsx(
    NavRow,
    {
      ...row,
      href: void 0,
      depth,
      holds: rail && inside,
      expanded: rail ? void 0 : open,
      onClick: () => {
        row.onClick?.();
        if (!rail) toggle();
      },
      chevron: /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1.5", children: [
        extra,
        /* @__PURE__ */ jsx(Chevron, { open })
      ] })
    }
  );
  return /* @__PURE__ */ jsxs("div", { "data-slot": "nav-folder", children: [
    rail ? /* @__PURE__ */ jsxs(NavFlyout, { title: row.label, trigger: own, children: [
      items.map((item, i) => /* @__PURE__ */ createElement(NavItem, { ...item, key: key(item, i) })),
      itemsFooter
    ] }) : own,
    /* @__PURE__ */ jsxs("div", { className: "yunui-fold-list", children: [
      items.map((item, i) => /* @__PURE__ */ jsx(NavFold, { folded: !open && !stays(item), children: /* @__PURE__ */ jsx(NavItem, { ...item, depth: item.depth ?? depth + 1 }) }, key(item, i))),
      itemsFooter != null && /* @__PURE__ */ jsx(NavFold, { folded: !open, children: itemsFooter })
    ] })
  ] });
}
function NavRow({ label, icon, href, onClick, active = false, expanded, chevron, depth = 0, running = false, runningLabel = "Running", action, className, holds, title, items: _items, itemsFooter: _footer, open: _open, defaultOpen: _defaultOpen, onOpenChange: _onOpenChange, hiddenLabel: _hiddenLabel, foldLabel: _foldLabel, fold, ref, ...rest }) {
  const { Link } = useYunUI();
  const tip = title ?? (useContext(RailContext) && typeof label === "string" ? label : void 0);
  const line = useRef(null);
  const offScreen = useOffScreen(line, running, true);
  const cls = cn("nav-item w-full text-left", active && "active", className);
  const style = depth > 0 ? { "--nav-depth": depth } : void 0;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("span", { ref: line, className: "nav-state-indicator", "data-active": active ? "true" : "false", "data-running": running ? "true" : void 0, "data-offscreen": offScreen ? "" : void 0, "data-holds": holds || void 0, "aria-hidden": "true" }),
    icon,
    /* @__PURE__ */ jsx("span", { className: "yunui-nav-label min-w-0 flex-1 truncate", onPointerEnter: nameWhenCut, children: label }),
    running && /* @__PURE__ */ jsx("span", { className: "sr-only", children: runningLabel }),
    chevron && /* @__PURE__ */ jsx("span", { className: "ml-auto flex shrink-0 items-center", children: chevron })
  ] });
  const row = href ? /* @__PURE__ */ jsx(Link, { ...rest, href, onClick, title: tip, className: cls, style, "aria-current": active ? "page" : void 0, "aria-expanded": expanded, "aria-busy": running || void 0, children: content }) : /* @__PURE__ */ jsx(
    "button",
    {
      ...rest,
      ref,
      type: "button",
      onClick,
      title: tip,
      className: cls,
      style,
      "aria-current": active ? "true" : void 0,
      "aria-expanded": expanded,
      "aria-busy": running || void 0,
      children: content
    }
  );
  if (fold) {
    return /* @__PURE__ */ jsxs("div", { className: "nav-item-row", "data-folds": action == null ? "" : "action", children: [
      row,
      /* @__PURE__ */ jsxs("div", { className: "nav-item-action", children: [
        action != null && /* @__PURE__ */ jsx("div", { className: "nav-item-own", children: action }),
        fold
      ] })
    ] });
  }
  if (action == null) return row;
  return /* @__PURE__ */ jsxs("div", { className: "nav-item-row", children: [
    row,
    /* @__PURE__ */ jsx("div", { className: "nav-item-action", children: action })
  ] });
}

export { NavItem };
//# sourceMappingURL=chunk-UTW6TPOV.js.map
//# sourceMappingURL=chunk-UTW6TPOV.js.map