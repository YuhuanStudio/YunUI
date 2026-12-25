"use client";
import { accordionBox, accordionHeading, accordionRow, accordionAnswerInk, accordionAnswer } from './chunk-UPIRDZLT.js';
import { Chevron } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { jsx, jsxs } from 'react/jsx-runtime';

var Accordion = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => (
  // One surface with hairlines, as `FAQ` and every other list of rows. The rows were separate cards once, so hosts
  // still pass `space-y-*`, which would now push the first line of each row down.
  /* @__PURE__ */ jsx(AccordionPrimitive.Root, { ref, className: cn(accordionBox, className), ...props })
)); c.displayName = AccordionPrimitive.Root.displayName; return c; })();

var AccordionItem = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AccordionPrimitive.Item,
  {
    ref,
    className,
    ...props
  }
)); c.displayName = AccordionPrimitive.Item.displayName; return c; })();

var AccordionTrigger = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Header, { className: accordionHeading, children: /* @__PURE__ */ jsxs(
  AccordionPrimitive.Trigger,
  {
    ref,
    className: cn(accordionRow, className),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(Chevron, {})
    ]
  }
) })); c.displayName = AccordionPrimitive.Trigger.displayName; return c; })();

var InertWhenClosed = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  (props, ref) => /* @__PURE__ */ jsx("div", { ref, ...props, inert: props["data-state"] === "closed" })
); c.displayName = "InertWhenClosed"; return c; })();

var AccordionContent = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(({ className, children, keepMounted = false, ...props }, ref) => {
  const body = /* @__PURE__ */ jsx("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: accordionAnswer, children }) });
  return /* @__PURE__ */ jsx(
    AccordionPrimitive.Content,
    {
      ref,
      className: cn(
        "grid",
        accordionAnswerInk,
        "yunui-rows-motion",
        "data-[state=closed]:grid-rows-[0fr] data-[state=open]:grid-rows-[1fr]",
        // Kept in the page there is no unmount to clip it: hold the closed track shut and unseen.
        keepMounted && "data-[state=closed]:opacity-0",
        className
      ),
      ...keepMounted ? { forceMount: true, asChild: true } : null,
      ...props,
      children: keepMounted ? /* @__PURE__ */ jsx(InertWhenClosed, { children: body }) : body
    }
  );
}); c.displayName = AccordionPrimitive.Content.displayName; return c; })();


export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
//# sourceMappingURL=chunk-2WYHIHI3.js.map
//# sourceMappingURL=chunk-2WYHIHI3.js.map