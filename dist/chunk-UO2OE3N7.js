"use client";
import { chain, useKeptRef, useLatch, ElementProxy, useOpenState } from './chunk-HOMTCYXR.js';
import { panelClass, rowHeadingClass } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Slot } from '@radix-ui/react-slot';
import { ChevronRight } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var MenuContext = /* @__PURE__ */ React.createContext(null);
function useMenuContext(part) {
  const menu = React.useContext(MenuContext);
  if (!menu) throw new Error(`\`${part}\` must be used within \`DropdownMenu\``);
  return menu;
}
function DropdownMenu({ children, open: openProp, defaultOpen, onOpenChange, modal = true, dir }) {
  const [open, setOpen, toggle] = useOpenState(openProp, defaultOpen, onOpenChange);
  const trigger = React.useRef(null);
  const [warm, setWarm] = React.useState(false);
  const warmUp = React.useCallback(() => setWarm(true), []);
  const triggerId = `radix-${React.useId()}`;
  const contentId = `radix-${React.useId()}`;
  return /* @__PURE__ */ jsx(MenuContext.Provider, { value: { open, setOpen, toggle, trigger, triggerId, contentId, modal, dir, warm, warmUp, hosted: false }, children });
}
function MenuHost({ menu, children }) {
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => setReady(true), []);
  return /* @__PURE__ */ jsxs(DropdownMenuPrimitive.Root, { open: ready && menu.open, onOpenChange: menu.setOpen, modal: menu.modal, dir: menu.dir, children: [
    /* @__PURE__ */ jsx(DropdownMenuPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx(ElementProxy, { element: menu.trigger }) }),
    /* @__PURE__ */ jsx(MenuContext.Provider, { value: { ...menu, hosted: true }, children })
  ] });
}
function useHost(force) {
  const context = React.useContext(MenuContext);
  const menu = context && !context.hosted ? context : null;
  const wanted = useLatch(!!menu && (menu.open || menu.warm || !!force));
  return { context, menu, wanted };
}
var DropdownMenuTrigger = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ asChild, disabled = false, ...props }, ref) => {
  const menu = useMenuContext("DropdownMenuTrigger");
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      type: "button",
      id: menu.triggerId,
      "aria-haspopup": "menu",
      "aria-expanded": menu.open,
      "aria-controls": menu.open ? menu.contentId : void 0,
      "data-state": menu.open ? "open" : "closed",
      "data-disabled": disabled ? "" : void 0,
      disabled,
      ...props,
      ref: useKeptRef(menu.trigger, ref),
      onPointerDown: chain(props.onPointerDown, (event) => {
        if (!disabled && event.button === 0 && event.ctrlKey === false) {
          if (!menu.open) event.preventDefault();
          menu.toggle();
        }
      }),
      onKeyDown: chain(props.onKeyDown, (event) => {
        if (disabled) return;
        if (["Enter", " "].includes(event.key)) menu.toggle();
        if (event.key === "ArrowDown") menu.setOpen(true);
        if (["Enter", " ", "ArrowDown"].includes(event.key)) event.preventDefault();
      }),
      onFocus: (event) => {
        props.onFocus?.(event);
        menu.warmUp();
      }
    }
  );
}); c.displayName = "DropdownMenuTrigger"; return c; })();

var DropdownMenuGroup = DropdownMenuPrimitive.Group;
function DropdownMenuPortal(props) {
  const { menu, wanted } = useHost(props.forceMount);
  if (menu && !wanted) return null;
  const portal = /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { ...props });
  return menu ? /* @__PURE__ */ jsx(MenuHost, { menu, children: portal }) : portal;
}
var DropdownMenuSub = DropdownMenuPrimitive.Sub;
var DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
var DropdownMenuSubTrigger = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ jsxs(
  DropdownMenuPrimitive.SubTrigger,
  {
    ref,
    className: cn(
      "flex cursor-default select-none items-center rounded-xl px-2 py-1.5 text-sm outline-none focus:bg-hover focus:text-foreground data-[state=open]:bg-muted",
      inset && "pl-9",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(ChevronRight, { className: "ml-auto h-4 w-4" })
    ]
  }
)); c.displayName = DropdownMenuPrimitive.SubTrigger.displayName; return c; })();

var DropdownMenuSubContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.SubContent,
  {
    ref,
    className: cn(
      panelClass,
      "min-w-40 p-1 motion-pop",
      className
    ),
    ...props
  }
)); c.displayName = DropdownMenuPrimitive.SubContent.displayName; return c; })();

var DropdownMenuContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, sideOffset = 4, ...props }, ref) => {
  const { context, menu, wanted } = useHost(props.forceMount);
  if (menu && !wanted) return null;
  const content = /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { children: /* @__PURE__ */ jsx(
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
      ...props
    }
  ) });
  return menu ? /* @__PURE__ */ jsx(MenuHost, { menu, children: content }) : content;
}); c.displayName = DropdownMenuPrimitive.Content.displayName; return c; })();

var DropdownMenuItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuItemInternal,
  {
    ref,
    className: cn(
      "dropdown-item cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:shrink-0",
      inset && "pl-9",
      className
    ),
    ...props
  }
)); c.displayName = DropdownMenuPrimitive.Item.displayName; return c; })();

var DropdownMenuItemInternal = DropdownMenuPrimitive.Item;
var DropdownMenuCheckboxItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, checked, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.CheckboxItem,
  {
    ref,
    className: cn(
      "dropdown-item cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    checked,
    ...props,
    children
  }
)); c.displayName = DropdownMenuPrimitive.CheckboxItem.displayName; return c; })();

var DropdownMenuRadioItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.RadioItem,
  {
    ref,
    className: cn(
      "dropdown-item cursor-default select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    ...props,
    children
  }
)); c.displayName = DropdownMenuPrimitive.RadioItem.displayName; return c; })();

var DropdownMenuLabel = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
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
)); c.displayName = DropdownMenuPrimitive.Label.displayName; return c; })();

var DropdownMenuSeparator = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-hairline", className),
    ...props
  }
)); c.displayName = DropdownMenuPrimitive.Separator.displayName; return c; })();

var DropdownMenuShortcut = /* @__PURE__ */ (() => { const c = ({
  className,
  ...props
}) => {
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: cn("ml-auto pl-6 text-2xs tracking-wide text-muted-foreground", className),
      ...props
    }
  );
}; c.displayName = "DropdownMenuShortcut"; return c; })();


export { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger };
//# sourceMappingURL=chunk-UO2OE3N7.js.map
//# sourceMappingURL=chunk-UO2OE3N7.js.map