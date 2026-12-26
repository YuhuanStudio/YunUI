"use client";
import { PageShield } from './chunk-24N2QTQZ.js';
import { chain, useKeptRef, useLatch, ElementProxy, useOpenState } from './chunk-PNJ6XXQ7.js';
import { panelClass, rowHeadingClass } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Slot } from '@radix-ui/react-slot';
import { ChevronRight } from 'lucide-react';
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
  return /* @__PURE__ */ jsx(MenuContext.Provider, { value: { open, setOpen, toggle, trigger, triggerId, contentId, modal, dir, warm, setWarm, keyed, hosted: false }, children });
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
    }
  );
}); yunuiPart.displayName = "DropdownMenuTrigger"; return yunuiPart; })();

var DropdownMenuGroup = DropdownMenuPrimitive.Group;
function DropdownMenuPortal(props) {
  const { menu, wanted } = useHost(props.forceMount);
  if (menu && !wanted) return null;
  const portal = /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { ...props });
  return menu ? /* @__PURE__ */ jsx(MenuHost, { menu, children: portal }) : portal;
}
var DropdownMenuSub = DropdownMenuPrimitive.Sub;
var DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
var DropdownMenuSubTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ jsxs(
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
)); yunuiPart.displayName = DropdownMenuPrimitive.SubTrigger.displayName; return yunuiPart; })();

var DropdownMenuSubContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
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
)); yunuiPart.displayName = DropdownMenuPrimitive.SubContent.displayName; return yunuiPart; })();

var DropdownMenuContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, sideOffset = 4, ...props }, ref) => {
  const { context, menu, wanted } = useHost(props.forceMount);
  if (menu && !wanted) return null;
  const content = /* @__PURE__ */ jsxs(Fragment, { children: [
    context?.open && context.modal && /* @__PURE__ */ jsx(PageShield, {}),
    /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { children: /* @__PURE__ */ jsx(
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
    ) })
  ] });
  return menu ? /* @__PURE__ */ jsx(MenuHost, { menu, children: content }) : content;
}); yunuiPart.displayName = DropdownMenuPrimitive.Content.displayName; return yunuiPart; })();

var DropdownMenuItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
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
)); yunuiPart.displayName = DropdownMenuPrimitive.Item.displayName; return yunuiPart; })();

var DropdownMenuItemInternal = DropdownMenuPrimitive.Item;
var DropdownMenuCheckboxItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, checked, ...props }, ref) => /* @__PURE__ */ jsx(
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
)); yunuiPart.displayName = DropdownMenuPrimitive.CheckboxItem.displayName; return yunuiPart; })();

var DropdownMenuRadioItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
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
    className: cn("-mx-1 my-1 h-px bg-hairline", className),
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
      className: cn("ml-auto pl-6 text-2xs tracking-wide text-muted-foreground", className),
      ...props
    }
  );
}; yunuiPart.displayName = "DropdownMenuShortcut"; return yunuiPart; })();


export { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger };
//# sourceMappingURL=chunk-UKYHVOFQ.js.map
//# sourceMappingURL=chunk-UKYHVOFQ.js.map