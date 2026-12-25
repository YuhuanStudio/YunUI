"use client";
import { cn } from './chunk-B6TUHL4I.js';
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
      // 18px to the eye, 24px to the pointer, more to a finger.
      "relative size-[18px] shrink-0 rounded-full border-2 flex items-center justify-center",
      "after:absolute after:-inset-[5px] after:content-[''] [@media(pointer:coarse)]:after:-inset-3",
      "border-edge bg-transparent",
      "transition-[color,background-color,border-color,box-shadow,opacity,transform] duration-(--dur-fast) ease-(--ease-standard)",
      "enabled:hover:border-primary",
      "data-[state=checked]:border-primary",
      "focus-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(RadioGroupPrimitive.Indicator, { className: "flex items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "size-2.5 rounded-full bg-primary" }) })
  }
)); c.displayName = RadioGroupPrimitive.Item.displayName; return c; })();


export { RadioGroup, RadioGroupItem };
//# sourceMappingURL=chunk-QAXQ2J3S.js.map
//# sourceMappingURL=chunk-QAXQ2J3S.js.map