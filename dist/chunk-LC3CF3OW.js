"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var Accordion = AccordionPrimitive.Root;
var AccordionItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AccordionPrimitive.Item,
  {
    ref,
    className: cn(
      "rounded-xl border border-(--border-default) bg-(--bg-elevated) overflow-hidden",
      "data-[state=open]:border-(--border-strong) transition-colors",
      className
    ),
    ...props
  }
)); c.displayName = AccordionPrimitive.Item.displayName; return c; })();

var AccordionTrigger = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Header, { className: "flex", children: /* @__PURE__ */ jsxs(
  AccordionPrimitive.Trigger,
  {
    ref,
    className: cn(
      "flex flex-1 items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-left",
      "transition-colors hover:bg-(--bg-hover)",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "[&[data-state=open]>svg]:rotate-180",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-(--dur-base) ease-(--ease-standard)" })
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
    children: /* @__PURE__ */ jsx("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "px-4 pb-3 pt-0", children }) })
  }
)); c.displayName = AccordionPrimitive.Content.displayName; return c; })();


export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
//# sourceMappingURL=chunk-LC3CF3OW.js.map
//# sourceMappingURL=chunk-LC3CF3OW.js.map