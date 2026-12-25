"use client";
import { accordionBox, accordionHeading, accordionRow, accordionAnswerInk, accordionAnswer } from './chunk-UPIRDZLT.js';
import { Collapsible, CollapsibleTrigger, CollapsibleBody } from './chunk-NWCN7P3Z.js';
import { rovingIndex } from './chunk-BEGIP3PN.js';
import { Chevron } from './chunk-XYEYUS2E.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useDirection } from '@radix-ui/react-direction';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var GroupContext = /* @__PURE__ */ React.createContext(null);
var ItemContext = /* @__PURE__ */ React.createContext(null);
function useItem(part) {
  const item = React.useContext(ItemContext);
  if (!item) throw new Error(`\`${part}\` must be used within \`AccordionItem\``);
  return item;
}
var Accordion = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(function Accordion2(all, ref) {
  const { type, value: valueProp, defaultValue, onValueChange, collapsible = false, disabled, dir, orientation = "vertical", className, onKeyDown, asChild: _asChild, ...props } = all;
  const direction = useDirection(dir);
  const [own, setOwn] = React.useState(defaultValue ?? (type === "multiple" ? [] : ""));
  const value = valueProp ?? own;
  const latest = React.useRef(value);
  latest.current = value;
  const many = type === "multiple";
  const set = (item, open) => {
    const was = latest.current;
    let next;
    if (many) next = open ? [...was, item] : was.filter((v) => v !== item);
    else if (open) next = item;
    else if (collapsible) next = "";
    else return;
    if (!many && next === was) return;
    if (valueProp === void 0) {
      latest.current = next;
      setOwn(next);
    }
    onValueChange?.(next);
  };
  const group = { open: many ? value : value ? [value] : [], set, collapsible: many || collapsible, disabled, orientation };
  return /* @__PURE__ */ jsx(GroupContext.Provider, { value: group, children: /* @__PURE__ */ jsx(
    "div",
    {
      ref,
      "data-accordion": "",
      "data-orientation": orientation,
      className: cn(accordionBox, className),
      ...props,
      onKeyDown: disabled ? void 0 : (event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        let { key } = event;
        if (direction === "rtl") key = key === "ArrowLeft" ? "ArrowRight" : key === "ArrowRight" ? "ArrowLeft" : key;
        if (key !== "Home" && key !== "End" && !key.startsWith("Arrow")) return;
        const root = event.currentTarget;
        const triggers = Array.from(root.querySelectorAll("[data-accordion-trigger]:not(:disabled)")).filter((el) => el.closest("[data-accordion]") === root);
        const at = triggers.indexOf(event.target);
        if (at < 0) return;
        event.preventDefault();
        const to = rovingIndex(key, at, triggers.length, orientation);
        if (to !== null) triggers[to]?.focus();
      }
    }
  ) });
}); yunuiPart.displayName = "Accordion"; return yunuiPart; })();

var AccordionItem = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(function AccordionItem2({ value, disabled: off, ...props }, ref) {
  const group = React.useContext(GroupContext);
  if (!group) throw new Error("`AccordionItem` must be used within `Accordion`");
  const triggerId = `radix-${React.useId()}`;
  const open = !!value && group.open.includes(value);
  const disabled = group.disabled || off;
  return /* @__PURE__ */ jsx(ItemContext.Provider, { value: { open, disabled, triggerId, group }, children: /* @__PURE__ */ jsx(
    Collapsible,
    {
      ref,
      "data-orientation": group.orientation,
      ...props,
      disabled,
      open,
      onOpenChange: (next) => group.set(value, next)
    }
  ) });
}); yunuiPart.displayName = "AccordionItem"; return yunuiPart; })();

var AccordionTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(function AccordionTrigger2({ className, children, ...props }, ref) {
  const { open, disabled, triggerId, group } = useItem("AccordionTrigger");
  return /* @__PURE__ */ jsx("h3", { "data-orientation": group.orientation, "data-state": open ? "open" : "closed", "data-disabled": disabled ? "" : void 0, className: accordionHeading, children: /* @__PURE__ */ jsxs(
    CollapsibleTrigger,
    {
      ref,
      "aria-disabled": open && !group.collapsible || void 0,
      "data-orientation": group.orientation,
      "data-accordion-trigger": "",
      id: triggerId,
      className: cn(accordionRow, className),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(Chevron, {})
      ]
    }
  ) });
}); yunuiPart.displayName = "AccordionTrigger"; return yunuiPart; })();

var InertWhenClosed = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  (props, ref) => /* @__PURE__ */ jsx("div", { ref, ...props, inert: props["data-state"] === "closed" })
); yunuiPart.displayName = "InertWhenClosed"; return yunuiPart; })();

var AccordionContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, children, keepMounted = false, style, ...props }, ref) => {
  const { triggerId, group } = useItem("AccordionContent");
  const body = /* @__PURE__ */ jsx("div", { className: "overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: accordionAnswer, children }) });
  return /* @__PURE__ */ jsx(
    CollapsibleBody,
    {
      ref,
      role: "region",
      "aria-labelledby": triggerId,
      "data-orientation": group.orientation,
      style: {
        "--radix-accordion-content-height": "var(--radix-collapsible-content-height)",
        "--radix-accordion-content-width": "var(--radix-collapsible-content-width)",
        ...style
      },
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
}); yunuiPart.displayName = "AccordionContent"; return yunuiPart; })();


export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
//# sourceMappingURL=chunk-RHPVDAPQ.js.map
//# sourceMappingURL=chunk-RHPVDAPQ.js.map