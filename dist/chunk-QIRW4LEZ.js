"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { jsx } from 'react/jsx-runtime';

var RadioGroup = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  RadioGroupPrimitive.Root,
  {
    ref,
    className: cn("grid gap-2", className),
    ...props
  }
)); c.displayName = RadioGroupPrimitive.Root.displayName; return c; })();

var RadioGroupItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  RadioGroupPrimitive.Item,
  {
    ref,
    className: cn(
      "size-[18px] shrink-0 rounded-full border-2 flex items-center justify-center",
      "border-(--border-strong) bg-transparent",
      "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
      "hover:border-primary/50",
      "data-[state=checked]:border-primary",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
      "disabled:cursor-not-allowed disabled:bg-(--bg-elevated) disabled:opacity-70",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(RadioGroupPrimitive.Indicator, { className: "flex items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "size-2.5 rounded-full bg-primary" }) })
  }
)); c.displayName = RadioGroupPrimitive.Item.displayName; return c; })();


export { RadioGroup, RadioGroupItem };
//# sourceMappingURL=chunk-QIRW4LEZ.js.map
//# sourceMappingURL=chunk-QIRW4LEZ.js.map