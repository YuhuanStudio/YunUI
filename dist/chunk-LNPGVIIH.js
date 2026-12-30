"use client";
import { fitToolbar } from './chunk-XNTXJ6KG.js';
import { watchSizes } from './chunk-2MWQTAVG.js';
import { onDemand } from './chunk-ZKCJNDIN.js';
import { useKeptRef } from './chunk-CHNFP23O.js';
import { rovingIndex } from './chunk-7NZQUPSB.js';
import { IconAction } from './chunk-OKETOVS5.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var loadMore = /* @__PURE__ */ onDemand(() => import('./parts/primitives/toolbar-more.js'));
var controls = (root) => Array.from(root?.querySelectorAll("button:not([disabled]), [role=button]:not([aria-disabled=true]), a[href]") ?? []).filter((el) => !el.closest("[data-fit=more], [data-toolbar-more]:not([data-shown])"));
var Toolbar = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ label, variant = "floating", surface = "bar", orientation = "horizontal", moreLabel = "More", className, onKeyDown, onFocus, children, ...props }, ref) => {
    const inner = React.useRef(null);
    const setRef = useKeptRef(inner, ref);
    const stop = (current) => {
      const items = controls(inner.current);
      const keep = current && items.includes(current) ? current : items.find((el) => el.tabIndex === 0) ?? items[0];
      for (const el of items) el.tabIndex = el === keep ? 0 : -1;
    };
    const [fits, setFits] = React.useState(false);
    const [More, setMore] = React.useState(null);
    const fit = React.useRef(() => {
    });
    fit.current = () => {
      const root = inner.current;
      if (!root || orientation === "vertical") return;
      fitToolbar(root);
      stop();
      if (!More && root.querySelector("[data-toolbar-more][data-shown]")) void loadMore().then((found) => found && setMore(() => found.ToolbarMoreMenu));
    };
    useIsomorphicLayoutEffect(() => {
      const has = !!inner.current?.querySelector("[data-toolbar-fit]");
      if (has !== fits) setFits(has);
      if (has) fit.current();
      else stop();
    });
    React.useEffect(() => {
      const root = inner.current;
      if (!fits || !root || typeof ResizeObserver === "undefined") return;
      const parent = root.parentElement;
      const seen = [root, ...parent ? [parent, ...Array.from(parent.children).filter((each) => each !== root)] : []];
      void document.fonts?.ready.then(() => inner.current && fit.current());
      return watchSizes(seen, () => fit.current());
    }, [fits]);
    const moreButton = fits && orientation === "horizontal" && (More ? /* @__PURE__ */ jsx(More, { bar: inner, label: moreLabel, side: "bottom" }) : /* @__PURE__ */ jsx(IconAction, { size: "md", label: moreLabel, className: "pointer-coarse:size-9", children: /* @__PURE__ */ jsx(MoreHorizontal, {}) }));
    const onKey = (e) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;
      const items = controls(e.currentTarget);
      const at = items.indexOf(document.activeElement);
      const to = at < 0 ? null : rovingIndex(e.key, at, items.length, orientation);
      if (to === null) return;
      e.preventDefault();
      items[to]?.focus();
    };
    const capsules = surface === "capsules";
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref: setRef,
        onFocus: (e) => {
          onFocus?.(e);
          stop(e.target);
        },
        role: "toolbar",
        "aria-label": label,
        "aria-orientation": orientation,
        onKeyDown: onKey,
        "data-surface": capsules ? "capsules" : void 0,
        className: cn(
          "flex items-center gap-0.5",
          orientation === "vertical" && "flex-col",
          capsules && "pointer-events-none max-w-full gap-2",
          // never wider than its place, also in the picture a server draws, before anything is measured
          "[&:has([data-toolbar-fit])]:min-w-0 [&:has([data-toolbar-fit]):not([data-fitted])]:overflow-x-clip",
          // 4px around 28px items: 36px, the height of a control. Fingers get 44.
          !capsules && variant === "floating" && "h-9 max-w-full rounded-full border border-border bg-popover px-[3px] pointer-coarse:h-11 shadow-raised",
          !capsules && variant === "floating" && orientation === "vertical" && "h-auto w-9 px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11",
          className
        ),
        ...props,
        children: [
          capsules ? React.Children.toArray(children).map((child, at) => /* @__PURE__ */ jsx(
            "div",
            {
              "data-toolbar-capsule": "",
              className: cn(
                "pointer-events-auto flex h-9 min-w-0 items-center justify-center gap-0.5 whitespace-nowrap rounded-full border border-border bg-popover px-[3px] text-xs text-foreground shadow-raised empty:hidden pointer-coarse:h-11",
                // words on their own need room at the ends and give way first; controls bring their own
                "[&:has(button,a,[role=button],>*>*)]:shrink-0 [&:not(:has(button,a,[role=button]))]:px-3 [&>span]:min-w-0 [&>span]:truncate",
                "data-[fit=more]:hidden [&:has([data-toolbar-truncate])]:shrink!",
                orientation === "vertical" && "h-auto w-9 flex-col px-0 py-[3px] pointer-coarse:h-auto pointer-coarse:w-11"
              ),
              children: child
            },
            React.isValidElement(child) && child.key != null ? child.key : at
          )) : children,
          moreButton && /* @__PURE__ */ jsx(
            "div",
            {
              "data-toolbar-more": "",
              className: cn(
                "hidden shrink-0 items-center justify-center data-shown:flex",
                capsules && "pointer-events-auto h-9 rounded-full border border-border bg-popover px-[3px] shadow-raised pointer-coarse:h-11"
              ),
              children: moreButton
            }
          )
        ]
      }
    );
  }
); yunuiPart.displayName = "Toolbar"; return yunuiPart; })();


export { Toolbar };
//# sourceMappingURL=chunk-LNPGVIIH.js.map
//# sourceMappingURL=chunk-LNPGVIIH.js.map