"use client";
import { useSlidingPill } from './chunk-GNFVI3UV.js';
import { useTabRow } from './chunk-U557CGGW.js';
import { afterClose } from './chunk-KHOY5JZX.js';
import { useKeptRef } from './chunk-KIVJMQSJ.js';
import { mirrorKey, rovingIndex } from './chunk-7NZQUPSB.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import { useDirection } from '@radix-ui/react-direction';
import { X } from 'lucide-react';
import { Slot } from '@radix-ui/react-slot';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var TabsContext = /* @__PURE__ */ React.createContext(null);
function useTabs(part) {
  const tabs = React.useContext(TabsContext);
  if (!tabs) throw new Error(`\`${part}\` must be used within \`Tabs\``);
  return tabs;
}
var ListContext = /* @__PURE__ */ React.createContext(null);
var Tabs = /* @__PURE__ */ React.forwardRef(function Tabs2({ value: valueProp, defaultValue, onValueChange, orientation = "horizontal", dir, activationMode = "automatic", asChild, ...props }, ref) {
  const direction = useDirection(dir);
  const [own, setOwn] = React.useState(defaultValue ?? "");
  const value = valueProp ?? own;
  const latest = React.useRef(value);
  latest.current = value;
  const baseId = `radix-${React.useId()}`;
  const choose = (next) => {
    if (next === latest.current) return;
    if (valueProp === void 0) {
      latest.current = next;
      setOwn(next);
    }
    onValueChange?.(next);
  };
  const Comp = asChild ? Slot : "div";
  return /* @__PURE__ */ jsx(TabsContext.Provider, { value: { value, choose, orientation, direction, automatic: activationMode !== "manual", baseId }, children: /* @__PURE__ */ jsx(Comp, { dir: direction, "data-orientation": orientation, ...props, ref }) });
});
var tabsListClass = (indicator, className) => cn(
  // max-w-full: inline-flex sizes to content, so without it a long tab
  // strip grows past its parent and drags the page sideways on narrow
  // screens instead of engaging its own overflow-x-auto.
  // `safe`: a strip too long to fit starts at its first tab, so none is cut off out of reach.
  "inline-flex h-9 max-w-full items-center [justify-content:safe_center] rounded-full bg-(--tray-track,var(--bg-elevated)) p-1 flex-nowrap overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  indicator && "relative",
  className
);
var tabsTriggerClass = (className) => cn(
  "inline-flex items-center justify-center gap-1.5 h-full whitespace-nowrap rounded-full px-3 text-ui font-medium transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
  // inside its own pill: a ring outside it would leave the tray and lie on the next tab
  "focus-ring-inset",
  "disabled:pointer-events-none disabled:opacity-50",
  "data-[state=active]:bg-(--tray-selected,var(--bg-card)) data-[state=active]:shadow-xs",
  // Inactive tabs sit on bg-muted. The general muted-foreground token
  // is intentionally subtle and can fall just below WCAG AA on that
  // tinted surface, so tabs use a stronger foreground blend.
  "data-[state=inactive]:text-soft data-[state=inactive]:hover:text-foreground",
  "yunui-tab-trigger relative z-10",
  className
);
function TabsPill({ ref }) {
  return /* @__PURE__ */ jsx(
    "span",
    {
      ref,
      "aria-hidden": true,
      "data-yunui": "tabs-indicator",
      className: "pointer-events-none absolute left-0 top-0 h-(--pill-h) w-(--pill-w) translate-x-(--pill-x) translate-y-(--pill-y) rounded-full bg-(--tray-selected,var(--bg-card)) opacity-(--pill-o,0) ring-1 ring-(--tray-selected-ring,var(--border-subtle)) data-[ready=true]:transition-[translate,width,height] data-[ready=true]:duration-(--dur-slow) data-[ready=true]:ease-(--ease-standard) motion-reduce:transition-none!"
    }
  );
}
var TabsList = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ className, indicator = false, children, loop = true, asChild, style, onFocus, onBlur, onMouseDown, ...props }, forwarded) => {
    const tabs = useTabs("TabsList");
    const { containerRef, pillRef } = useSlidingPill('[data-state="active"]', [indicator], "data-state");
    const setRef = useKeptRef(containerRef, forwarded);
    useTabRow(containerRef, '[role="tab"]', '[role="tab"][data-state="active"]');
    const [stop, setStop] = React.useState(null);
    const [leaving, setLeaving] = React.useState(false);
    const byMouse = React.useRef(false);
    const [closer, offer] = React.useState(null);
    const Comp = asChild ? Slot : "div";
    return /* @__PURE__ */ jsxs(ListContext.Provider, { value: { stop, setStop, leave: () => setLeaving(true), loop, offer }, children: [
      /* @__PURE__ */ jsxs(
        Comp,
        {
          ref: setRef,
          role: "tablist",
          "aria-orientation": tabs.orientation,
          className: tabsListClass(indicator, className),
          "data-orientation": tabs.orientation,
          ...props,
          tabIndex: leaving ? -1 : 0,
          style: { outline: "none", ...style },
          onMouseDown: (event) => {
            onMouseDown?.(event);
            byMouse.current = true;
            event.currentTarget.ownerDocument.addEventListener("mouseup", () => {
              byMouse.current = false;
            }, { once: true });
          },
          onFocus: (event) => {
            onFocus?.(event);
            if (event.target !== event.currentTarget || byMouse.current || leaving || event.defaultPrevented) return;
            const items = enabledTabs(event.currentTarget);
            (items.find((item) => item.getAttribute("aria-selected") === "true") ?? items.find((item) => item.id === `${tabs.baseId}-trigger-${stop}`) ?? items[0])?.focus();
          },
          onBlur: (event) => {
            onBlur?.(event);
            setLeaving(false);
          },
          children: [
            indicator && !asChild && /* @__PURE__ */ jsx(TabsPill, { ref: pillRef }),
            children
          ]
        }
      ),
      closer && /* @__PURE__ */ jsx("button", { type: "button", tabIndex: -1, "data-tab-closer": "", className: "sr-only focus-ring", onClick: closer.close, children: closer.label })
    ] });
  }
); yunuiPart.displayName = "TabsList"; return yunuiPart; })();

var enabledTabs = (list) => Array.from(list.querySelectorAll('[role="tab"]:not([data-disabled])')).filter((tab) => tab.closest('[role="tablist"]') === list);
var TabsTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, value, disabled = false, asChild, onMouseDown, onKeyDown, onFocus, onClick, onAuxClick, onClose, closeLabel, children, ...props }, ref) => {
  const tabs = useTabs("TabsTrigger");
  const list = React.useContext(ListContext);
  if (!list) throw new Error("`TabsTrigger` must be used within `TabsList`");
  const on = tabs.value === value;
  const Comp = asChild ? Slot : "button";
  const closable = !!onClose && !asChild && !disabled;
  const node = React.useRef(null);
  const heir = React.useRef(null);
  useIsomorphicLayoutEffect(() => () => {
    const next = heir.current;
    if (next) queueMicrotask(() => {
      if (next.isConnected && (!document.activeElement || document.activeElement === document.body)) next.focus();
    });
  }, []);
  const asking = React.useRef(false);
  const stillOn = React.useRef(on);
  stillOn.current = on;
  const close = () => {
    const owner = node.current?.closest('[role="tablist"]');
    if (!owner || asking.current) return;
    const items = enabledTabs(owner);
    const at = items.indexOf(node.current);
    const next = items[at + 1] ?? items[at - 1];
    const from = document.activeElement;
    const asked = from instanceof HTMLElement && from.hasAttribute("data-tab-closer");
    heir.current = asked || owner.contains(from) ? next ?? null : null;
    asking.current = true;
    afterClose(
      onClose(),
      () => {
        asking.current = false;
        if (asked && document.activeElement === from) from.blur();
        if (stillOn.current && next) tabs.choose(next.id.slice(`${tabs.baseId}-trigger-`.length));
      },
      () => {
        asking.current = false;
        heir.current = null;
      }
    );
  };
  const latestClose = React.useRef(close);
  latestClose.current = close;
  const offer = list.offer;
  React.useEffect(() => {
    if (!on || !closable) return;
    offer({ label: closeLabel ?? `Close ${node.current?.textContent ?? ""}`, close: () => latestClose.current() });
    return () => offer(null);
  }, [on, closable, closeLabel, offer, value]);
  const onCross = (event) => closable && !!event.target.closest?.("[data-tab-close]");
  return /* @__PURE__ */ jsx(
    Comp,
    {
      type: "button",
      "aria-keyshortcuts": closable ? "Delete" : void 0,
      role: "tab",
      "aria-selected": on,
      "aria-controls": `${tabs.baseId}-content-${value}`,
      "data-state": on ? "active" : "inactive",
      "data-disabled": disabled ? "" : void 0,
      disabled,
      id: `${tabs.baseId}-trigger-${value}`,
      "data-orientation": tabs.orientation,
      ...props,
      tabIndex: (list.stop ?? tabs.value) === value ? 0 : -1,
      ref: useKeptRef(node, ref),
      className: tabsTriggerClass(className),
      onClick: (event) => {
        onClick?.(event);
        if (!event.defaultPrevented && onCross(event)) close();
      },
      onAuxClick: (event) => {
        onAuxClick?.(event);
        if (event.defaultPrevented || !closable || event.button !== 1) return;
        event.preventDefault();
        close();
      },
      onMouseDown: (event) => {
        onMouseDown?.(event);
        if (event.defaultPrevented) return;
        if (onCross(event) || closable && event.button === 1) return event.preventDefault();
        if (disabled) return event.preventDefault();
        list.setStop(value);
        if (event.button === 0 && !event.ctrlKey) tabs.choose(value);
        else event.preventDefault();
      },
      onFocus: (event) => {
        onFocus?.(event);
        if (event.defaultPrevented) return;
        list.setStop(value);
        if (tabs.automatic && !disabled) tabs.choose(value);
      },
      onKeyDown: (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === " " || event.key === "Enter") return tabs.choose(value);
        if (closable && (event.key === "Delete" || event.key === "Backspace")) {
          event.preventDefault();
          return close();
        }
        if (event.key === "Tab" && event.shiftKey) return list.leave();
        if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        let key = event.key === "PageUp" ? "Home" : event.key === "PageDown" ? "End" : event.key;
        key = mirrorKey(key, tabs.direction);
        const owner = event.currentTarget.closest('[role="tablist"]');
        if (!owner) return;
        const items = enabledTabs(owner);
        const at = items.indexOf(event.currentTarget);
        let to = rovingIndex(key, at, items.length, tabs.orientation);
        if (to === null) return;
        event.preventDefault();
        if (!list.loop && key.startsWith("Arrow") && Math.abs(to - at) > 1) to = at;
        items[to]?.focus();
      },
      children: closable ? /* @__PURE__ */ jsxs(Fragment, { children: [
        children,
        /* @__PURE__ */ jsx("span", { "aria-hidden": true, "data-tab-close": "", className: "relative z-10 -me-1.5 inline-flex size-4 items-center justify-center rounded-full text-muted-foreground hit-area hover:bg-hover hover:text-foreground", children: /* @__PURE__ */ jsx(X, { className: "size-3" }) })
      ] }) : children
    }
  );
}); yunuiPart.displayName = "TabsTrigger"; return yunuiPart; })();

var TabsContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, value, forceMount, asChild, children, style, ...props }, ref) => {
  const tabs = useTabs("TabsContent");
  const on = tabs.value === value;
  const present = !!forceMount || on;
  const node = React.useRef(null);
  const initial = React.useRef(on);
  useIsomorphicLayoutEffect(() => {
    const element = node.current;
    if (!initial.current || !element) return;
    element.style.animationDuration = "0s";
    const frame = requestAnimationFrame(() => {
      element.style.animationDuration = "";
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const Comp = asChild ? Slot : "div";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      "data-state": on ? "active" : "inactive",
      "data-orientation": tabs.orientation,
      role: "tabpanel",
      "aria-labelledby": `${tabs.baseId}-trigger-${value}`,
      hidden: !present,
      id: `${tabs.baseId}-content-${value}`,
      tabIndex: 0,
      ...props,
      style,
      ref: useKeptRef(node, ref),
      className: cn("mt-4 focus-visible:outline-none", className),
      children: present ? children : null
    }
  );
}); yunuiPart.displayName = "TabsContent"; return yunuiPart; })();


export { Tabs, TabsContent, TabsList, TabsPill, TabsTrigger, tabsListClass, tabsTriggerClass };
//# sourceMappingURL=chunk-QS22HQBX.js.map
//# sourceMappingURL=chunk-QS22HQBX.js.map