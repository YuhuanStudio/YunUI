"use client";
import { chain, useKeptRef, useLatch, ElementProxy, useOpenState } from './chunk-KIVJMQSJ.js';
import { panelClass } from './chunk-5SRFDTM5.js';
import { cn } from './chunk-C6SLNSSK.js';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

var PopoverContext = /* @__PURE__ */ React.createContext(null);
function usePopover(part) {
  const popover = React.useContext(PopoverContext);
  if (!popover) throw new Error(`\`${part}\` must be used within \`Popover\``);
  return popover;
}
function Popover({ children, open: openProp, defaultOpen, onOpenChange, modal = false }) {
  const [open, setOpen, toggle] = useOpenState(openProp, defaultOpen, onOpenChange);
  const trigger = React.useRef(null);
  const anchor = React.useRef(null);
  const virtual = React.useRef(void 0);
  const contentId = `radix-${React.useId()}`;
  return /* @__PURE__ */ jsx(PopoverContext.Provider, { value: { open, setOpen, toggle, trigger, anchor, virtual, contentId, modal, hosted: false }, children });
}
function PopoverHost({ popover, children }) {
  const [, again] = React.useReducer((n) => n + 1, 0);
  const anchored = popover.anchor.current !== null;
  const virtual = popover.virtual.current;
  React.useEffect(() => {
    if (anchored !== (popover.anchor.current !== null)) again();
  });
  return /* @__PURE__ */ jsxs(PopoverPrimitive.Root, { open: popover.open, onOpenChange: popover.setOpen, modal: popover.modal, children: [
    /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx(ElementProxy, { element: popover.trigger }) }),
    virtual ? /* @__PURE__ */ jsx(PopoverPrimitive.Anchor, { virtualRef: virtual }) : anchored ? /* @__PURE__ */ jsx(PopoverPrimitive.Anchor, { asChild: true, children: /* @__PURE__ */ jsx(ElementProxy, { element: popover.anchor }) }) : null,
    /* @__PURE__ */ jsx(PopoverContext.Provider, { value: { ...popover, hosted: true }, children })
  ] });
}
var PopoverTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ asChild, ...props }, ref) => {
  const popover = usePopover("PopoverTrigger");
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      type: "button",
      "aria-haspopup": "dialog",
      "aria-expanded": popover.open,
      "aria-controls": popover.open ? popover.contentId : void 0,
      "data-state": popover.open ? "open" : "closed",
      ...props,
      ref: useKeptRef(popover.trigger, ref),
      onClick: chain(props.onClick, popover.toggle)
    }
  );
}); yunuiPart.displayName = "PopoverTrigger"; return yunuiPart; })();

var PopoverContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ className, align = "center", sideOffset = 4, container, ...props }, ref) => {
  const popover = React.useContext(PopoverContext);
  const lazy = !!popover && !popover.hosted;
  const wanted = useLatch(lazy && (popover.open || !!props.forceMount));
  const content = /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { container, children: /* @__PURE__ */ jsx(
    PopoverPrimitive.Content,
    {
      ref,
      id: popover?.contentId,
      align,
      sideOffset,
      side: "bottom",
      className: cn(
        panelClass,
        "origin-(--radix-popover-content-transform-origin) overflow-y-auto max-h-(--radix-popover-content-available-height) min-w-[240px] max-w-[calc(100vw-1rem)] p-3 text-sm outline-none motion-pop",
        className
      ),
      ...props
    }
  ) });
  if (!lazy) return content;
  return wanted ? /* @__PURE__ */ jsx(PopoverHost, { popover, children: content }) : null;
}); yunuiPart.displayName = PopoverPrimitive.Content.displayName; return yunuiPart; })();

var PopoverClose = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ asChild, ...props }, ref) => {
  const popover = React.useContext(PopoverContext);
  if (!popover || popover.hosted) return /* @__PURE__ */ jsx(PopoverPrimitive.Close, { ref, asChild, ...props });
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(Comp, { type: "button", ...props, ref, onClick: chain(props.onClick, () => popover.setOpen(false)) });
}); yunuiPart.displayName = "PopoverClose"; return yunuiPart; })();

var PopoverAnchor = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ asChild, virtualRef, ...props }, ref) => {
  const popover = React.useContext(PopoverContext);
  const lazy = !!popover && !popover.hosted;
  const none = React.useRef(null);
  const kept = useKeptRef(popover?.anchor ?? none, ref);
  if (!lazy) return /* @__PURE__ */ jsx(PopoverPrimitive.Anchor, { ref, asChild, virtualRef, ...props });
  popover.virtual.current = virtualRef;
  if (virtualRef) return null;
  const Comp = asChild ? Slot : "div";
  return /* @__PURE__ */ jsx(Comp, { ...props, ref: kept });
}); yunuiPart.displayName = "PopoverAnchor"; return yunuiPart; })();


export { Popover, PopoverAnchor, PopoverClose, PopoverContent, PopoverTrigger };
//# sourceMappingURL=chunk-UHDEINZY.js.map
//# sourceMappingURL=chunk-UHDEINZY.js.map