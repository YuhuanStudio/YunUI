"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var Select = SelectPrimitive.Root;
var SelectValue = SelectPrimitive.Value;
var SelectGroup = SelectPrimitive.Group;
var SelectTrigger = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, size = "md", ...props }, ref) => /* @__PURE__ */ jsxs(
  SelectPrimitive.Trigger,
  {
    ref,
    className: cn(
      // one line: a long value is cut with an ellipsis, never wrapped into a taller box; the chevron keeps its size
      "flex w-full items-center justify-between gap-2 whitespace-nowrap rounded-xl border border-border bg-card px-3 text-sm [&>span]:min-w-0 [&>span]:truncate",
      size === "sm" ? "h-8" : "h-10",
      "placeholder:text-muted-foreground",
      "focus:outline-none focus:ring-2 focus:ring-ring/20",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(SelectPrimitive.Icon, { asChild: true, children: /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4 shrink-0 opacity-50" }) })
    ]
  }
)); c.displayName = SelectPrimitive.Trigger.displayName; return c; })();

var SelectContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, position = "popper", ...props }, ref) => /* @__PURE__ */ jsx(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  SelectPrimitive.Content,
  {
    ref,
    position,
    className: cn(
      "relative z-50 min-w-32 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-lg shadow-black/5",
      "motion-pop",
      position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(
      SelectPrimitive.Viewport,
      {
        className: cn(
          "p-1",
          position === "popper" && "h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width)"
        ),
        children
      }
    )
  }
) })); c.displayName = SelectPrimitive.Content.displayName; return c; })();

var SelectItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Item,
  {
    ref,
    className: cn(
      // Shares the LanguageSwitcher row look: the left accent bar (via
      // data-state=checked) marks the selection — no separate checkmark.
      "dropdown-item w-full cursor-pointer select-none outline-none data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(SelectPrimitive.ItemText, { children })
  }
)); c.displayName = SelectPrimitive.Item.displayName; return c; })();

var SelectLabel = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Label,
  {
    ref,
    className: cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className),
    ...props
  }
)); c.displayName = SelectPrimitive.Label.displayName; return c; })();

var SelectSeparator = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-border", className),
    ...props
  }
)); c.displayName = SelectPrimitive.Separator.displayName; return c; })();

var SelectScrollUpButton = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.ScrollUpButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" })
  }
)); c.displayName = SelectPrimitive.ScrollUpButton.displayName; return c; })();

var SelectScrollDownButton = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SelectPrimitive.ScrollDownButton,
  {
    ref,
    className: cn("flex cursor-default items-center justify-center py-1", className),
    ...props,
    children: /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })
  }
)); c.displayName = SelectPrimitive.ScrollDownButton.displayName; return c; })();


export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue };
//# sourceMappingURL=chunk-NKYQJCPE.js.map
//# sourceMappingURL=chunk-NKYQJCPE.js.map