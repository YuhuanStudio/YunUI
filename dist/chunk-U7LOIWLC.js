"use client";
import { useOpenState, chain, useKeptRef } from './chunk-7JHP54EJ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Slot } from '@radix-ui/react-slot';
import * as React from 'react';
import { jsx } from 'react/jsx-runtime';

var CollapsibleContext = /* @__PURE__ */ React.createContext(null);
function useCollapsible(part) {
  const state = React.useContext(CollapsibleContext);
  if (!state) throw new Error(`\`${part}\` must be used within \`Collapsible\``);
  return state;
}
var Collapsible = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ open: openProp, defaultOpen, onOpenChange, disabled, asChild, ...props }, ref) => {
    const [open, , toggle] = useOpenState(openProp, defaultOpen, onOpenChange);
    const contentId = `radix-${React.useId()}`;
    const Comp = asChild ? Slot : "div";
    return /* @__PURE__ */ jsx(CollapsibleContext.Provider, { value: { open, toggle, contentId, disabled }, children: /* @__PURE__ */ jsx(Comp, { "data-state": open ? "open" : "closed", "data-disabled": disabled ? "" : void 0, ...props, ref }) });
  }
); yunuiPart.displayName = "Collapsible"; return yunuiPart; })();

var CollapsibleTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(({ asChild, ...props }, ref) => {
  const { open, toggle, contentId, disabled } = useCollapsible("CollapsibleTrigger");
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      type: "button",
      "aria-controls": open ? contentId : void 0,
      "aria-expanded": open,
      "data-state": open ? "open" : "closed",
      "data-disabled": disabled ? "" : void 0,
      disabled,
      ...props,
      ref,
      onClick: chain(props.onClick, toggle)
    }
  );
}); yunuiPart.displayName = "CollapsibleTrigger"; return yunuiPart; })();

var useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;
var CollapsibleContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef(
  ({ children, asChild, forceMount, className, style, ...props }, ref) => {
    const { open, contentId, disabled } = useCollapsible("CollapsibleContent");
    const [present, setPresent] = React.useState(open);
    const shown = open || present;
    const initial = React.useRef(open);
    const moved = React.useRef(false);
    if (open !== initial.current) moved.current = true;
    const node = React.useRef(null);
    const size = React.useRef({ height: 0, width: 0 });
    const held = React.useRef(open);
    const styles = React.useRef(void 0);
    const [, again] = React.useReducer((n) => n + 1, 0);
    React.useEffect(() => {
      if (!held.current) return;
      const frame = requestAnimationFrame(() => {
        held.current = false;
      });
      return () => cancelAnimationFrame(frame);
    }, []);
    useIsomorphicLayoutEffect(() => {
      const element = node.current;
      if (!element || !open && !present) return;
      styles.current ??= { transitionDuration: element.style.transitionDuration, animationName: element.style.animationName };
      element.style.transitionDuration = "0s";
      element.style.animationName = "none";
      const box = element.getBoundingClientRect();
      const changed = box.height !== size.current.height || box.width !== size.current.width;
      size.current = { height: box.height, width: box.width };
      if (!held.current) {
        element.style.transitionDuration = styles.current.transitionDuration;
        element.style.animationName = styles.current.animationName;
      }
      if (open) {
        setPresent(true);
        if (changed) again();
        return;
      }
      const computed = getComputedStyle(element);
      const name = computed.animationName || "none";
      if (name === "none" || computed.display === "none") {
        setPresent(false);
        return;
      }
      const ended = (event) => {
        if (event.target === element && name.includes(event.animationName)) setPresent(false);
      };
      element.addEventListener("animationend", ended);
      element.addEventListener("animationcancel", ended);
      return () => {
        element.removeEventListener("animationend", ended);
        element.removeEventListener("animationcancel", ended);
      };
    }, [open]);
    const { height, width } = size.current;
    const Comp = asChild ? Slot : "div";
    return /* @__PURE__ */ jsx(
      Comp,
      {
        "data-state": open ? "open" : "closed",
        "data-disabled": disabled ? "" : void 0,
        id: contentId,
        hidden: !shown,
        ...props,
        className: cn(
          "overflow-hidden",
          moved.current && "data-[state=closed]:animate-fd-collapsible-up data-[state=open]:animate-fd-collapsible-down",
          className
        ),
        ref: useKeptRef(node, ref),
        style: {
          "--radix-collapsible-content-height": height ? `${height}px` : void 0,
          "--radix-collapsible-content-width": width ? `${width}px` : void 0,
          ...style
        },
        children: shown ? children : asChild && React.isValidElement(children) ? React.cloneElement(children, { children: void 0 }) : null
      }
    );
  }
); yunuiPart.displayName = "CollapsibleContent"; return yunuiPart; })();


export { Collapsible, CollapsibleContent, CollapsibleTrigger };
//# sourceMappingURL=chunk-U7LOIWLC.js.map
//# sourceMappingURL=chunk-U7LOIWLC.js.map