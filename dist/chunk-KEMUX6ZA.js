"use client";
import { panelClass, rowHeadingClass } from './chunk-RHJZMEB3.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { ChevronRight } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var DropdownMenu = DropdownMenuPrimitive.Root;
var DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
var DropdownMenuGroup = DropdownMenuPrimitive.Group;
var DropdownMenuPortal = DropdownMenuPrimitive.Portal;
var DropdownMenuSub = DropdownMenuPrimitive.Sub;
var DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
var DropdownMenuSubTrigger = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ jsxs(
  DropdownMenuPrimitive.SubTrigger,
  {
    ref,
    className: cn(
      "flex cursor-default select-none items-center rounded-md px-2 py-1.5 text-sm outline-none focus:bg-hover focus:text-foreground data-[state=open]:bg-muted",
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

var DropdownMenuContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  DropdownMenuPrimitive.Content,
  {
    ref,
    sideOffset,
    className: cn(
      panelClass,
      "min-w-40 p-1",
      "motion-pop",
      className
    ),
    ...props
  }
) })); c.displayName = DropdownMenuPrimitive.Content.displayName; return c; })();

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
//# sourceMappingURL=chunk-KEMUX6ZA.js.map
//# sourceMappingURL=chunk-KEMUX6ZA.js.map