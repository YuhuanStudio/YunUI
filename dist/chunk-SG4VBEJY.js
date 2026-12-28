"use client";
import { TooltipBubble } from './chunk-XFAR4YII.js';
import { useState, useRef, useEffect, useLayoutEffect, cloneElement } from 'react';
import { createPortal, flushSync } from 'react-dom';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var SKIP_MS = 300;
var LEAVE_MS = 80;
var closedAt = 0;
var atX = NaN;
var atY = NaN;
var wasX = NaN;
var wasY = NaN;
var watchers = 0;
function note(event) {
  wasX = atX;
  wasY = atY;
  atX = event.clientX;
  atY = event.clientY;
}
function watchPointer() {
  if (!watchers++) document.addEventListener("pointermove", note, { capture: true, passive: true });
  return () => {
    if (--watchers) return;
    document.removeEventListener("pointermove", note, true);
    atX = atY = wasX = wasY = NaN;
  };
}
function moved(event) {
  if (event.movementX || event.movementY) return true;
  if (!event.clientX && !event.clientY) return true;
  return event.clientX !== wasX || event.clientY !== wasY;
}
function useHoverTip({ open, ...options }) {
  const [target, setTarget] = useState(null);
  const element = useRef(null);
  const armed = useRef(true);
  useEffect(watchPointer, []);
  const on = {
    onPointerEnter: (event) => {
      element.current = event.currentTarget;
      armed.current = true;
    },
    onPointerMove: (event) => {
      if (!armed.current || event.pointerType === "touch" || !moved(event)) return;
      armed.current = false;
      element.current = event.currentTarget;
      setTarget({ element: event.currentTarget, now: false });
    },
    onPointerDown: () => {
      armed.current = false;
    },
    onFocus: (event) => {
      element.current = event.currentTarget;
      let pressed = false;
      try {
        pressed = event.currentTarget.matches(":focus:not(:focus-visible)");
      } catch {
      }
      if (!pressed) setTarget({ element: event.currentTarget, now: true });
    },
    // a host that opens it itself (a press, on a touch screen) has to say from where
    onClickCapture: open === void 0 ? void 0 : (event) => {
      element.current = event.currentTarget;
    }
  };
  const at = target?.element ?? (open ? element.current : null);
  const tip = at ? /* @__PURE__ */ jsx(Bubble, { ...options, element: at, now: target?.now ?? true, open, gone: () => setTarget(null) }) : null;
  return { on, tip };
}
function Bubble({ element, now, gone, content, delay = 300, describes = false, open, onOpenChange, ...bubble }) {
  const [own, setOwn] = useState(false);
  const shown = open ?? own;
  const timer = useRef(void 0);
  const anchor = useRef(null);
  const latest = useRef({ shown, onOpenChange, gone });
  latest.current = { shown, onOpenChange, gone };
  const set = useRef((next) => {
    clearTimeout(timer.current);
    const { shown: was, onOpenChange: tell, gone: done } = latest.current;
    if (next !== was) {
      if (!next) closedAt = Date.now();
      latest.current.shown = next;
      setOwn(next);
      tell?.(next);
    }
    if (!next) done();
  }).current;
  useLayoutEffect(() => {
    if (latest.current.shown) return;
    if (now) set(true);
    else timer.current = setTimeout(() => set(true), Date.now() - closedAt < SKIP_MS ? 0 : delay);
    return () => clearTimeout(timer.current);
  }, [element, now, delay, set]);
  useLayoutEffect(() => {
    const leave = () => {
      if (!latest.current.shown) return set(false);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => set(false), LEAVE_MS);
    };
    const stay = () => clearTimeout(timer.current);
    const close = () => set(false);
    element.addEventListener("pointerenter", stay);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointerdown", close);
    element.addEventListener("blur", close);
    window.addEventListener("scroll", close, { capture: true, passive: true });
    const escape = (event) => {
      if (event.key === "Escape" && latest.current.shown) flushSync(close);
    };
    window.addEventListener("keydown", escape, true);
    return () => {
      window.removeEventListener("keydown", escape, true);
      element.removeEventListener("pointerenter", stay);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointerdown", close);
      element.removeEventListener("blur", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [element, set]);
  useEffect(() => {
    const id = anchor.current?.getAttribute("aria-describedby");
    if (!shown || !describes || !id) return;
    element.setAttribute("aria-describedby", id);
    return () => element.removeAttribute("aria-describedby");
  });
  if (!shown) return null;
  const box = element.getBoundingClientRect();
  return /* @__PURE__ */ jsx(TooltipPrimitive.Provider, { delayDuration: 0, children: /* @__PURE__ */ jsxs(TooltipPrimitive.Root, { open: true, onOpenChange: (next) => !next && set(false), children: [
    createPortal(
      /* @__PURE__ */ jsx(TooltipPrimitive.Trigger, { asChild: true, children: /* @__PURE__ */ jsx("span", { ref: anchor, "aria-hidden": "true", tabIndex: -1, style: { position: "fixed", left: box.left, top: box.top, width: box.width, height: box.height, pointerEvents: "none" } }) }),
      document.body
    ),
    /* @__PURE__ */ jsx(TooltipBubble, { ...bubble, onPointerEnter: () => clearTimeout(timer.current), onPointerLeave: () => set(false), children: content })
  ] }) });
}
function HoverTip({ children, ...options }) {
  const { on, tip } = useHoverTip(options);
  const own = children.props;
  const merged = Object.fromEntries(Object.entries(on).map(([name, handle]) => [name, handle && ((event) => {
    own[name]?.(event);
    handle(event);
  })]).filter(([, handle]) => handle));
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    tip,
    cloneElement(children, merged)
  ] });
}

export { HoverTip, useHoverTip };
//# sourceMappingURL=chunk-SG4VBEJY.js.map
//# sourceMappingURL=chunk-SG4VBEJY.js.map