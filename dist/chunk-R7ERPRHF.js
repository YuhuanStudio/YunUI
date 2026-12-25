"use client";
import { Chevron } from './chunk-RHJZMEB3.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { jsx, jsxs } from 'react/jsx-runtime';

var Accordion = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => (
  // One surface with hairlines, as `FAQ` and every other list of rows.
  /* @__PURE__ */ jsx(AccordionPrimitive.Root, { ref, className: cn("divide-y divide-hairline overflow-hidden rounded-2xl border border-border bg-card", className), ...props })
)); c.displayName = AccordionPrimitive.Root.displayName; return c; })();

var AccordionItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AccordionPrimitive.Item,
  {
    ref,
    className,
    ...props
  }
)); c.displayName = AccordionPrimitive.Item.displayName; return c; })();

var AccordionTrigger = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Header, { className: "flex", children: /* @__PURE__ */ jsxs(
  AccordionPrimitive.Trigger,
  {
    ref,
    className: cn(
      "flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-medium [&>*]:min-w-0",
      "transition-colors hover:bg-hover",
      "focus-ring-inset",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "[&[data-state=open]>svg]:rotate-180",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(Chevron, {})
    ]
  }
) })); c.displayName = AccordionPrimitive.Trigger.displayName; return c; })();

var AccordionContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(
  AccordionPrimitive.Content,
  {
    ref,
    className: cn(
      "grid text-sm text-muted-foreground",
      "yunui-rows-motion",
      "data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "border-t border-hairline px-4 py-3", children }) })
  }
)); c.displayName = AccordionPrimitive.Content.displayName; return c; })();


export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
//# sourceMappingURL=chunk-R7ERPRHF.js.map
//# sourceMappingURL=chunk-R7ERPRHF.js.map