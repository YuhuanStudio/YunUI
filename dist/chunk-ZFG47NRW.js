"use client";
import { fetched } from './chunk-A2RTK36L.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { jsxs, Fragment, jsx } from 'react/jsx-runtime';

var fetchPanel = /* @__PURE__ */ onDemand(() => import('./parts/primitives/context-menu-panel.js'));
var Panel = /* @__PURE__ */ fetched(() => import('./parts/primitives/context-menu-panel.js').then((m) => m.ContextMenuPanel));
var NATIVE = "input, textarea, select, a[href], [contenteditable]:not([contenteditable=false]), [data-native-menu]";
var HOLDS_FOCUS = "button, [tabindex], a[href]";
var SPOKEN_FOR = "[data-context-row], [role=treeitem], [role=row], tr, li";
var ContextMenu = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ menu, children, disabled = false, open: asked, at: point, onOpenChange, className, contentProps, labels, onContextMenu, onKeyDown, onPointerDown, ...props }, ref) => {
    const [at, setAt] = React.useState(null);
    const [open, setOpen] = React.useState(false);
    const marked = React.useRef(null);
    const holding = React.useRef(null);
    const content = at ? typeof menu === "function" ? menu(at.target) : menu : null;
    const released = React.useRef(true);
    useIsomorphicLayoutEffect(() => {
      if (open && at?.held) released.current = false;
    }, [open, at]);
    const chosen = React.useRef(false);
    const selected = (target) => {
      const selection = target.ownerDocument.getSelection();
      return !!selection && !selection.isCollapsed && selection.containsNode(target, true);
    };
    const unmark = () => {
      marked.current?.removeAttribute("data-menu-for");
      marked.current = null;
    };
    const change = (next) => {
      if (next === open) return;
      setOpen(next);
      if (!next) unmark();
      if (next !== asked) onOpenChange?.(next);
    };
    const stopHold = () => {
      holding.current?.();
      holding.current = null;
    };
    React.useEffect(() => () => {
      stopHold();
      unmark();
    }, []);
    React.useEffect(() => {
      if (!disabled && window.matchMedia?.("(any-pointer: coarse)").matches) void fetchPanel();
    }, [disabled]);
    const show = (area, target, x2, y2, how) => {
      if (disabled) return false;
      if (typeof menu === "function" ? menu(target) == null : menu == null) return false;
      unmark();
      const row = target.closest(SPOKEN_FOR);
      if (row && area.contains(row)) {
        marked.current = row;
        row.setAttribute("data-menu-for", "");
      }
      void fetchPanel();
      const active = area.getRootNode().activeElement;
      const own2 = target.closest(HOLDS_FOCUS);
      const from = own2 && area.contains(own2) ? own2 : active;
      setAt({ x: x2, y: y2, target, area, from: from && from !== area.ownerDocument.body ? from : null, keyed: how === "key", held: how === "hold" });
      return true;
    };
    const place = React.useRef(null);
    const x = point?.x;
    const y = point?.y;
    React.useEffect(() => {
      if (asked === void 0) return;
      const here = place.current;
      if (!asked || x === void 0 || y === void 0 || !here || disabled) return setOpen(false);
      void fetchPanel();
      const active = here.getRootNode().activeElement;
      setAt((was) => ({ x, y, target: here, area: here, from: was && open ? was.from : active && active !== here.ownerDocument.body ? active : null, keyed: false, held: false }));
    }, [asked, x, y, disabled]);
    const own = {
      onContextMenu: (event) => {
        onContextMenu?.(event);
        if (event.defaultPrevented) return;
        const target = event.target;
        if (holding.current === null && at?.held && open) return event.preventDefault();
        stopHold();
        const theirs = chosen.current;
        chosen.current = false;
        if (target.closest(NATIVE) || theirs) return;
        if (!show(event.currentTarget, target, event.clientX, event.clientY, "pointer")) return;
        event.preventDefault();
        if (selected(target)) target.ownerDocument.getSelection()?.removeAllRanges();
      },
      onKeyDown: (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || !(event.key === "ContextMenu" || event.key === "F10" && event.shiftKey)) return;
        const target = event.target;
        if (!event.currentTarget.contains(target)) return;
        const box = target.getBoundingClientRect();
        const rtl = getComputedStyle(target).direction === "rtl";
        const x2 = rtl ? box.right - 24 : box.left + 24;
        if (show(event.currentTarget, target, x2, Math.min(box.bottom, window.innerHeight - 8), "key")) event.preventDefault();
      },
      onPointerDown: (event) => {
        onPointerDown?.(event);
        chosen.current = selected(event.target);
        stopHold();
        if (event.button === 2 || event.pointerType !== "mouse") void fetchPanel();
        if (event.defaultPrevented || event.pointerType === "mouse" || !event.isPrimary || disabled) return;
        const area = event.currentTarget;
        const target = event.target;
        if (target.closest(NATIVE)) return;
        const { clientX: x2, clientY: y2 } = event;
        const found = fetchPanel().value;
        if (found) holding.current = found.watchHold(event.nativeEvent, stopHold, () => show(area, target, x2, y2, "hold"));
      }
    };
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      asked !== void 0 && /* @__PURE__ */ jsx("span", { ref: place, hidden: true }),
      children && /* @__PURE__ */ jsx(
        Slot,
        {
          ref,
          ...props,
          ...own,
          "data-context-area": "",
          children
        }
      ),
      at && /* @__PURE__ */ jsx(Panel, { open, change, at, released, className, contentProps, label: labels?.menu ?? "Context menu", children: content })
    ] });
  }
); yunuiPart.displayName = "ContextMenu"; return yunuiPart; })();


export { ContextMenu };
//# sourceMappingURL=chunk-ZFG47NRW.js.map
//# sourceMappingURL=chunk-ZFG47NRW.js.map