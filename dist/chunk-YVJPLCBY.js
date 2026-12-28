"use client";
import { PageShield } from './chunk-LGXVZSVS.js';
import { plainChild, useKeptRef, chain, useSlotted, useLatch, ElementProxy, useOpenState } from './chunk-KIVJMQSJ.js';
import { fromProps, panels } from './chunk-SCMYOVII.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { panelClass, rowHeadingClass, searchFieldClass, IconAction, searchRowClass } from './chunk-NHSJQR4H.js';
import { cn } from './chunk-QPQLRDFA.js';
import * as React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Slot } from '@radix-ui/react-slot';
import { ChevronRight, ChevronLeft, Search, X } from 'lucide-react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var MenuContext = /* @__PURE__ */ React.createContext(null);
function useMenuContext(part) {
  const menu = React.useContext(MenuContext);
  if (!menu) throw new Error(`\`${part}\` must be used within \`DropdownMenu\``);
  return menu;
}
function DropdownMenu({ children, open: openProp, defaultOpen, onOpenChange, modal = true, dir }) {
  const [open, setOpen, toggle] = useOpenState(openProp, defaultOpen, onOpenChange);
  const trigger = React.useRef(null);
  const [warm, setWarm] = React.useState(null);
  const keyed = React.useRef(false);
  const triggerId = `radix-${React.useId()}`;
  const contentId = `radix-${React.useId()}`;
  const element = /* @__PURE__ */ jsx(MenuContext.Provider, { value: { open, setOpen, toggle, trigger, triggerId, contentId, modal, dir, warm, setWarm, keyed, hosted: false }, children });
  const shut = !open && warm !== true;
  const last = React.useRef(null);
  const kept = last.current;
  if (shut && kept && kept.modal === modal && kept.dir === dir && kept.warm === warm && sameShut(kept.children, children)) return kept.element;
  last.current = shut ? { children, element, modal, dir, warm } : null;
  return element;
}
function sameShut(a, b) {
  if (Object.is(a, b)) return typeof a !== "object" || a === null || React.isValidElement(a);
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((item, i) => sameShut(item, b[i]));
  if (!React.isValidElement(a) || !React.isValidElement(b) || a.type !== b.type || a.key !== b.key) return false;
  if (typeof a.type === "object" && panels.has(a.type)) return !a.props.forceMount && !b.props.forceMount;
  if (typeof a.type !== "string" && !fromProps.has(a.type)) return false;
  const names = Object.keys(a.props);
  if (names.length !== Object.keys(b.props).length) return false;
  return names.every((name) => {
    const was = a.props[name];
    const is = b.props[name];
    if (name === "children") return sameShut(was, is);
    return Object.is(was, is) && (typeof was !== "object" || was === null || name === "ref");
  });
}
function MenuHost({ menu, children }) {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => {
    if (menu.open && menu.keyed.current) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Unidentified" }));
    setReady(true);
  }, []);
  return /* @__PURE__ */ jsxs(DropdownMenuPrimitive.Root, { open: ready && menu.open, onOpenChange: menu.setOpen, modal: menu.modal, dir: menu.dir, children: [
    /* @__PURE__ */ jsx(DropdownMenuPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx(ElementProxy, { element: menu.trigger }) }),
    /* @__PURE__ */ jsx(MenuContext.Provider, { value: { ...menu, hosted: true }, children })
  ] });
}
function useHost(force) {
  const context = React.useContext(MenuContext);
  const menu = context && !context.hosted ? context : null;
  const wanted = useLatch(!!menu && (menu.open || !!menu.warm || !!force), menu?.warm === false);
  return { context, menu, wanted };
}
var DropdownMenuTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ asChild, disabled = false, ...props }, ref) => {
  fromProps.add(DropdownMenuTrigger);
  const menu = useMenuContext("DropdownMenuTrigger");
  const child = asChild ? plainChild(props.children) : null;
  const kept = useKeptRef(menu.trigger, ref);
  const own = {
    type: "button",
    id: menu.triggerId,
    "aria-haspopup": "menu",
    "aria-expanded": menu.open,
    "aria-controls": menu.open ? menu.contentId : void 0,
    "data-state": menu.open ? "open" : "closed",
    "data-disabled": disabled ? "" : void 0,
    disabled,
    ...props,
    onPointerDown: chain(props.onPointerDown, (event) => {
      menu.keyed.current = false;
      if (!disabled && event.button === 0 && event.ctrlKey === false) {
        if (!menu.open) event.preventDefault();
        menu.toggle();
      }
    }),
    onKeyDown: chain(props.onKeyDown, (event) => {
      if (disabled) return;
      menu.keyed.current = true;
      if (["Enter", " "].includes(event.key)) menu.toggle();
      if (event.key === "ArrowDown") menu.setOpen(true);
      if (["Enter", " ", "ArrowDown"].includes(event.key)) event.preventDefault();
    }),
    onFocus: (event) => {
      props.onFocus?.(event);
      menu.setWarm(true);
    },
    onBlur: (event) => {
      props.onBlur?.(event);
      if (!menu.open) menu.setWarm(false);
    }
  };
  const element = useSlotted(child, own, kept);
  if (element) return element;
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(Comp, { ...own, ref: kept });
}); yunuiPart.displayName = "DropdownMenuTrigger"; return yunuiPart; })();

var MENU = "[data-radix-menu-content]";
var ITEMS = '[role^="menuitem"]:not([data-disabled])';
var isField = (el) => el instanceof HTMLElement && (el.isContentEditable || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset|range|color|file)$/.test(el.type));
function leaveOtherMenu(event) {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  const other = active?.closest(MENU);
  if (other && other !== event.target) event.preventDefault();
}
function typingIn(near) {
  const active = near.getRootNode().activeElement;
  return isField(active) ? active.closest(MENU) : null;
}
var itemsOf = (menu) => Array.from(menu.querySelectorAll(ITEMS)).filter((item) => item.closest(MENU) === menu && !item.hasAttribute("data-yunui-menu-back"));
function menuKeys(event) {
  const target = event.target;
  const menu = event.currentTarget;
  if (!isField(target) || target.closest(MENU) !== menu || event.key === "Escape" || event.key === "Tab") return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp" && target.tagName !== "TEXTAREA") {
    if (event.defaultPrevented || target.tagName === "TEXTAREA") return;
    const items = itemsOf(menu);
    event.preventDefault();
    items[event.key === "ArrowDown" ? 0 : items.length - 1]?.focus();
    return;
  }
  if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && !target.value) return;
  event.defaultPrevented = true;
}
function backToSearch(event) {
  if (event.key !== "ArrowUp") return;
  const menu = event.currentTarget;
  const field = menu.querySelector("[data-yunui-menu-search] input");
  if (!field || field.closest(MENU) !== menu || itemsOf(menu)[0] !== event.target) return;
  event.preventDefault();
  event.stopPropagation();
  field.focus();
}
var inShadow = (el) => typeof ShadowRoot !== "undefined" && el.getRootNode() instanceof ShadowRoot;
function shadowArrows(event) {
  const menu = event.currentTarget;
  if (!inShadow(menu) || isField(event.target)) return;
  const target = event.target;
  if (target.closest(MENU) !== menu) return;
  const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
  const end = event.key === "Home" || event.key === "PageUp" ? 0 : event.key === "End" || event.key === "PageDown" ? -1 : null;
  if (!step && end === null) return;
  const items = Array.from(menu.querySelectorAll(ITEMS)).filter((item) => item.closest(MENU) === menu);
  const at = items.indexOf(target);
  const next = end !== null ? items.at(end) : at < 0 ? items.at(step > 0 ? 0 : -1) : items[Math.max(0, Math.min(items.length - 1, at + step))];
  event.preventDefault();
  event.stopPropagation();
  next?.focus();
}
var shadowEntry = (keyed) => (event) => {
  const menu = event.currentTarget;
  if (!inShadow(menu)) return;
  event.preventDefault();
  if (keyed) itemsOf(menu)[0]?.focus({ preventScroll: true });
};
function keepField(event) {
  if (event.pointerType !== "mouse") return;
  const menu = typingIn(event.currentTarget);
  if (menu && menu === event.currentTarget.closest(MENU)) event.preventDefault();
}
var DropdownMenuGroup = DropdownMenuPrimitive.Group;
function DropdownMenuPortal(props) {
  const { menu, wanted } = useHost(props.forceMount);
  if (menu && !wanted) return null;
  const portal = /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { ...props });
  return menu ? /* @__PURE__ */ jsx(MenuHost, { menu, children: portal }) : portal;
}
var SubContext = /* @__PURE__ */ React.createContext(null);
function DropdownMenuSub({ open: openProp, defaultOpen, onOpenChange, ...props }) {
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  return /* @__PURE__ */ jsx(SubContext.Provider, { value: setOpen, children: /* @__PURE__ */ jsx(DropdownMenuPrimitive.Sub, { ...props, open, onOpenChange: setOpen }) });
}
var EDGE = 8;
function placeOver(panel) {
  const root = panel.getRootNode();
  const trigger = root.getElementById(panel.getAttribute("aria-labelledby") ?? "");
  const menu = trigger?.closest(MENU);
  if (!trigger || !menu) return null;
  const screen = document.documentElement.clientWidth;
  const at = menu.getBoundingClientRect();
  const row = trigger.getBoundingClientRect();
  if (at.right + panel.offsetWidth + EDGE <= screen || at.left - panel.offsetWidth - EDGE >= 0) return null;
  const grown = at.width / menu.offsetWidth || 1;
  const settled = at.left - (menu.offsetWidth - at.width) / 2;
  const width = Math.min(Math.max(menu.offsetWidth, panel.offsetWidth), screen - 2 * EDGE);
  const move = Math.max(EDGE, Math.min(settled, screen - EDGE - width)) - settled;
  const rtl = getComputedStyle(panel).direction === "rtl";
  const before = (row.left - at.left) / grown;
  return {
    title: trigger.textContent ?? "",
    // the side the panel is given is kept: these move it from beside the row to over the menu
    sideOffset: rtl ? before - width - move : move - before - trigger.offsetWidth,
    alignOffset: (at.top - row.top) / grown,
    width,
    height: menu.offsetHeight
  };
}
var DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
var DropdownMenuSubTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, inset, children, onPointerMove, onPointerDown, onKeyDown, ...props }, ref) => {
  const keyed = React.useContext(MenuContext)?.keyed;
  return /* @__PURE__ */ jsxs(
    DropdownMenuPrimitive.SubTrigger,
    {
      ref,
      className: cn(
        "dropdown-item min-h-8 cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50 data-[state=open]:bg-hover data-[state=open]:text-foreground [&_svg]:shrink-0",
        inset && "pl-9",
        className
      ),
      ...props,
      onKeyDown: chain(onKeyDown, () => {
        if (keyed) keyed.current = true;
      }),
      onPointerDown: chain(onPointerDown, () => {
        if (keyed) keyed.current = false;
      }),
      onPointerMove: chain(onPointerMove, (event) => {
        const menu = typingIn(event.currentTarget);
        if (menu && menu.id === event.currentTarget.getAttribute("aria-controls")) event.preventDefault();
      }),
      children: [
        children,
        /* @__PURE__ */ jsx(ChevronRight, { "aria-hidden": true, className: "ml-auto size-3.5 text-muted-foreground rtl:-scale-x-100" })
      ]
    }
  );
}); yunuiPart.displayName = DropdownMenuPrimitive.SubTrigger.displayName; return yunuiPart; })();

var DropdownMenuSubContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, style, backLabel = "Back", sideOffset, alignOffset, onKeyDown, onKeyDownCapture, onEscapeKeyDown, ...props }, ref) => {
  const setOpen = React.useContext(SubContext);
  const keyed = React.useContext(MenuContext)?.keyed;
  const [panel, setPanel] = React.useState(null);
  const [over, setOver] = React.useState(null);
  const take = React.useCallback((node) => {
    setPanel(node);
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }, [ref]);
  React.useLayoutEffect(() => {
    setOver(panel ? placeOver(panel) : null);
  }, [panel]);
  React.useEffect(() => {
    if (!over || !panel || panel.querySelector("[data-yunui-menu-search]")) return;
    const timer = setTimeout(() => itemsOf(panel)[0]?.focus({ preventScroll: true }), 0);
    return () => clearTimeout(timer);
  }, [over, panel]);
  const back = () => {
    const id = panel?.getAttribute("aria-labelledby");
    const trigger = id ? panel.getRootNode().getElementById(id) : null;
    trigger?.focus({ preventScroll: true });
    setOpen?.(false);
  };
  return /* @__PURE__ */ jsxs(
    DropdownMenuPrimitive.SubContent,
    {
      ref: take,
      className: cn(
        panelClass,
        "min-w-40 p-1 motion-pop",
        className,
        over && "overflow-y-auto"
      ),
      "data-yunui-menu-over": over ? "" : void 0,
      sideOffset: over ? over.sideOffset : sideOffset,
      alignOffset: over ? over.alignOffset : alignOffset,
      style: over ? { ...style, width: over.width, minWidth: over.width, maxWidth: over.width, minHeight: over.height, maxHeight: "var(--radix-dropdown-menu-content-available-height)" } : style,
      ...{ onEntryFocus: (event) => shadowEntry(keyed?.current)(event) },
      ...props,
      onKeyDown: chain(onKeyDown, menuKeys),
      onKeyDownCapture: chain(onKeyDownCapture, chain(backToSearch, shadowArrows)),
      onEscapeKeyDown: chain(onEscapeKeyDown, (event) => {
        if (!over || !setOpen) return;
        event.preventDefault();
        back();
      }),
      children: [
        over && /* @__PURE__ */ jsxs(
          DropdownMenuPrimitive.Item,
          {
            "data-yunui-menu-back": "",
            "aria-label": backLabel,
            textValue: backLabel,
            className: "dropdown-item mb-1 min-h-8 cursor-default select-none text-muted-foreground outline-none",
            onSelect: (event) => {
              event.preventDefault();
              back();
            },
            children: [
              /* @__PURE__ */ jsx(ChevronLeft, { "aria-hidden": true, className: "size-3.5 shrink-0 rtl:-scale-x-100" }),
              /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", children: over.title })
            ]
          }
        ),
        children
      ]
    }
  );
}); yunuiPart.displayName = DropdownMenuPrimitive.SubContent.displayName; return yunuiPart; })();

var DropdownMenuContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, sideOffset = 4, portal = true, onKeyDown, onKeyDownCapture, onCloseAutoFocus, ...props }, ref) => {
  const { context, menu, wanted } = useHost(props.forceMount);
  panels.add(DropdownMenuContent);
  if (menu && !wanted) return null;
  const panel = /* @__PURE__ */ jsx(
    DropdownMenuPrimitive.Content,
    {
      ref,
      id: context?.contentId,
      "aria-labelledby": context?.triggerId,
      sideOffset,
      className: cn(
        panelClass,
        "min-w-40 p-1",
        "motion-pop",
        className
      ),
      ...{ onEntryFocus: (event) => shadowEntry(context?.keyed.current)(event) },
      ...props,
      onCloseAutoFocus: chain(onCloseAutoFocus, leaveOtherMenu),
      onKeyDown: chain(onKeyDown, menuKeys),
      onKeyDownCapture: chain(onKeyDownCapture, chain(backToSearch, shadowArrows))
    }
  );
  const content = portal ? /* @__PURE__ */ jsxs(Fragment, { children: [
    context?.open && context.modal && /* @__PURE__ */ jsx(PageShield, {}),
    /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { children: panel })
  ] }) : panel;
  return menu ? /* @__PURE__ */ jsx(MenuHost, { menu, children: content }) : content;
}); yunuiPart.displayName = DropdownMenuPrimitive.Content.displayName; return yunuiPart; })();

var DropdownMenuItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, inset, onPointerMove, onPointerLeave, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Item,
  {
    ref,
    className: cn(
      "dropdown-item min-h-8 cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:shrink-0",
      inset && "pl-9",
      className
    ),
    ...props,
    onPointerMove: chain(onPointerMove, keepField),
    onPointerLeave: chain(onPointerLeave, keepField)
  }
)); yunuiPart.displayName = DropdownMenuPrimitive.Item.displayName; return yunuiPart; })();

var DropdownMenuCheckboxItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, checked, onPointerMove, onPointerLeave, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.CheckboxItem,
  {
    ref,
    className: cn(
      "dropdown-item min-h-8 cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    checked,
    ...props,
    onPointerMove: chain(onPointerMove, keepField),
    onPointerLeave: chain(onPointerLeave, keepField),
    children
  }
)); yunuiPart.displayName = DropdownMenuPrimitive.CheckboxItem.displayName; return yunuiPart; })();

var DropdownMenuRadioItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, onPointerMove, onPointerLeave, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.RadioItem,
  {
    ref,
    className: cn(
      "dropdown-item min-h-8 cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    ...props,
    onPointerMove: chain(onPointerMove, keepField),
    onPointerLeave: chain(onPointerLeave, keepField),
    children
  }
)); yunuiPart.displayName = DropdownMenuPrimitive.RadioItem.displayName; return yunuiPart; })();

var DropdownMenuLabel = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Label,
  {
    ref,
    className: cn(
      rowHeadingClass,
      inset && "pl-9",
      className
    ),
    ...props
  }
)); yunuiPart.displayName = DropdownMenuPrimitive.Label.displayName; return yunuiPart; })();

var DropdownMenuSeparator = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Separator,
  {
    ref,
    className: cn("row-rule", className),
    ...props
  }
)); yunuiPart.displayName = DropdownMenuPrimitive.Separator.displayName; return yunuiPart; })();

var DropdownMenuShortcut = /* @__PURE__ */ (() => { const yunuiPart = ({
  className,
  ...props
}) => {
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: cn("ml-auto pl-6 text-2xs tabular-nums text-muted-foreground", className),
      ...props
    }
  );
}; yunuiPart.displayName = "DropdownMenuShortcut"; return yunuiPart; })();

function DropdownMenuSearch({ value, defaultValue = "", onValueChange, labels, className, autoFocus = true, onKeyDown, ...props }) {
  const [own, setOwn] = React.useState(defaultValue);
  const text = value ?? own;
  const input = React.useRef(null);
  const set = (next) => {
    setOwn(next);
    onValueChange?.(next);
  };
  React.useEffect(() => {
    if (!autoFocus) return;
    const timer = setTimeout(() => input.current?.focus({ preventScroll: true }), 0);
    return () => clearTimeout(timer);
  }, [autoFocus]);
  const name = labels?.search ?? "Search\u2026";
  return /* @__PURE__ */ jsxs("div", { "data-yunui-menu-search": "", className: cn(searchRowClass, "mx-0.5 mb-1 mt-0.5", className), children: [
    /* @__PURE__ */ jsx(Search, { size: 14, "aria-hidden": true, className: "shrink-0 text-muted-foreground" }),
    /* @__PURE__ */ jsx(
      "input",
      {
        ref: input,
        value: text,
        onChange: (event) => set(event.target.value),
        placeholder: name,
        "aria-label": name,
        autoComplete: "off",
        spellCheck: false,
        className: searchFieldClass,
        onKeyDown: chain(onKeyDown, (event) => {
          if (event.key !== "Enter" || isComposingKey(event)) return;
          event.preventDefault();
          const menu = event.currentTarget.closest(MENU);
          if (menu) itemsOf(menu)[0]?.click();
        }),
        ...props
      }
    ),
    text && /* @__PURE__ */ jsx(IconAction, { label: labels?.clear ?? "Clear search", onClick: () => {
      set("");
      input.current?.focus();
    }, children: /* @__PURE__ */ jsx(X, { size: 13, "aria-hidden": true }) })
  ] });
}

export { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSearch, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger };
//# sourceMappingURL=chunk-YVJPLCBY.js.map
//# sourceMappingURL=chunk-YVJPLCBY.js.map