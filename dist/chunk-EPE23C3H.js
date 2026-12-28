"use client";
import { TooltipBubble } from './chunk-XFAR4YII.js';
import { useKeptRef, chain, useSlotted, plainChild, ElementProxy } from './chunk-KIVJMQSJ.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import * as React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { Slot } from '@radix-ui/react-slot';
import { jsx, jsxs } from 'react/jsx-runtime';

var Provided = /* @__PURE__ */ React.createContext(false);
var LazyContext = /* @__PURE__ */ React.createContext(null);
function TooltipProvider(props) {
  return /* @__PURE__ */ jsx(Provided.Provider, { value: true, children: /* @__PURE__ */ jsx(TooltipPrimitive.Provider, { ...props }) });
}
function plainShape(children) {
  const seen = /* @__PURE__ */ new Set();
  const only = (node) => {
    if (node === null || node === void 0 || typeof node === "boolean") return true;
    if (Array.isArray(node)) return node.every(only);
    if (!React.isValidElement(node)) return false;
    if (node.type === React.Fragment) return only(node.props.children);
    seen.add(node.type);
    return node.type === TooltipTrigger || node.type === TooltipContent;
  };
  return only(children) && seen.size === 2;
}
function Tooltip(props) {
  const [resting] = React.useState(() => plainShape(props.children));
  const provided = React.useContext(Provided);
  if (resting) return /* @__PURE__ */ jsx(RestingTooltip, { ...props });
  const root = /* @__PURE__ */ jsx(TooltipPrimitive.Root, { ...props });
  return provided ? root : /* @__PURE__ */ jsx(TooltipPrimitive.Provider, { delayDuration: 300, children: root });
}
function RestingTooltip({ children, ...root }) {
  React.useId();
  const [woken, setWoken] = React.useState(false);
  const openAtFirst = !!(root.open ?? root.defaultOpen);
  const [attrs, setAttrs] = React.useState(() => ({ state: openAtFirst ? "instant-open" : "closed" }));
  const element = React.useRef(null);
  const handlers = React.useRef(null);
  const early = React.useRef({ move: null, focus: false, down: false });
  const wanted = woken || openAtFirst;
  if (wanted && !woken) setWoken(true);
  const wake = React.useCallback(() => setWoken(true), []);
  const tell = React.useCallback((state, describedBy) => setAttrs((now) => now.state === state && now.describedBy === describedBy ? now : { state, describedBy }), []);
  return /* @__PURE__ */ jsx(LazyContext.Provider, { value: { root, wanted, wake, element, handlers, early, state: attrs.state, describedBy: attrs.describedBy, tell }, children });
}
var TooltipTrigger = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef((props, ref) => {
  const lazy = React.useContext(LazyContext);
  if (!lazy) return /* @__PURE__ */ jsx(TooltipPrimitive.Trigger, { ref, ...props });
  return /* @__PURE__ */ jsx(Resting, { lazy, forwarded: ref, ...props });
}); yunuiPart.displayName = "TooltipTrigger"; return yunuiPart; })();

function Resting({ lazy, forwarded, asChild, ...props }) {
  const { element, handlers, early, wake } = lazy;
  const kept = useKeptRef(element, forwarded);
  const hear = (name, note) => (event) => {
    const theirs = handlers.current?.[name];
    if (theirs) theirs(event);
    else note(event);
  };
  const own = {
    "aria-describedby": lazy.describedBy,
    "data-state": lazy.state,
    ...props,
    onPointerMove: chain(props.onPointerMove, hear("onPointerMove", (event) => {
      const { pointerType } = event;
      if (pointerType === "touch") return;
      early.current.move = pointerType;
      wake();
    })),
    onPointerLeave: chain(props.onPointerLeave, hear("onPointerLeave", () => {
      early.current.move = null;
    })),
    onPointerDown: chain(props.onPointerDown, hear("onPointerDown", () => {
      early.current.down = true;
      early.current.move = null;
      document.addEventListener("pointerup", () => {
        early.current.down = false;
      }, { once: true });
    })),
    onFocus: chain(props.onFocus, hear("onFocus", () => {
      if (early.current.down) return;
      early.current.focus = true;
      wake();
    })),
    onBlur: chain(props.onBlur, hear("onBlur", () => {
      early.current.focus = false;
    })),
    onClick: chain(props.onClick, hear("onClick", () => {
      early.current.focus = false;
      early.current.move = null;
    }))
  };
  const slotted = useSlotted(asChild ? plainChild(props.children) : null, own, kept);
  if (slotted) return slotted;
  const Comp = asChild ? Slot : "button";
  return /* @__PURE__ */ jsx(Comp, { ...own, ref: kept });
}
function StandIn({ lazy, ref, ...radix }) {
  const state = radix["data-state"] ?? "closed";
  const describedBy = radix["aria-describedby"];
  useIsomorphicLayoutEffect(() => {
    lazy.handlers.current = radix;
    lazy.tell(state, describedBy);
  });
  React.useEffect(() => {
    const had = lazy.early.current;
    const { focus, move } = had;
    lazy.early.current = { move: null, focus: false, down: lazy.early.current.down };
    const event = (pointerType) => ({ pointerType, defaultPrevented: false, preventDefault() {
    } });
    if (focus) lazy.handlers.current?.onFocus?.(event());
    else if (move !== null) {
      lazy.handlers.current?.onPointerLeave?.(event(move));
      lazy.handlers.current?.onPointerMove?.(event(move));
    }
    return () => {
      lazy.handlers.current = null;
      lazy.early.current = { ...had, down: lazy.early.current.down };
    };
  }, []);
  return /* @__PURE__ */ jsx(ElementProxy, { element: lazy.element, ref });
}
var TooltipContent = /* @__PURE__ */ (() => { const yunuiPart = /* @__PURE__ */ React.forwardRef((props, ref) => {
  const lazy = React.useContext(LazyContext);
  const provided = React.useContext(Provided);
  if (!lazy) return /* @__PURE__ */ jsx(TooltipBubble, { ref, ...props });
  if (!lazy.wanted) return null;
  const built = /* @__PURE__ */ jsxs(TooltipPrimitive.Root, { ...lazy.root, children: [
    /* @__PURE__ */ jsx(TooltipPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx(StandIn, { lazy }) }),
    /* @__PURE__ */ jsx(LazyContext.Provider, { value: null, children: /* @__PURE__ */ jsx(TooltipBubble, { ref, ...props }) })
  ] });
  return provided ? built : /* @__PURE__ */ jsx(TooltipPrimitive.Provider, { delayDuration: 300, children: built });
}); yunuiPart.displayName = TooltipPrimitive.Content.displayName; return yunuiPart; })();


export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
//# sourceMappingURL=chunk-EPE23C3H.js.map
//# sourceMappingURL=chunk-EPE23C3H.js.map