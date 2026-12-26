"use client";
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { forwardRef, useRef, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { jsxs, jsx } from 'react/jsx-runtime';

var INITIAL = { left: 0, top: 0, maxWidth: 0, placement: "bottom" };
var CLIPS = /(auto|scroll|hidden|clip|overlay)/;
function anchorOutOfView(clips, a, view) {
  if (a.width === 0 && a.height === 0) return false;
  let left = 0, top = 0, right = view.width, bottom = view.height;
  for (const p of clips) {
    const r = p.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    left = Math.max(left, r.left);
    top = Math.max(top, r.top);
    right = Math.min(right, r.right);
    bottom = Math.min(bottom, r.bottom);
  }
  return a.bottom <= top || a.top >= bottom || a.right <= left || a.left >= right;
}
function clippersOf(anchor) {
  const found = [];
  for (let p = anchor.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const style = getComputedStyle(p);
    if (CLIPS.test(style.overflowX + style.overflowY)) found.push(p);
  }
  return found;
}
var FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
function tabbables(root) {
  return Array.from(root.querySelectorAll(FOCUSABLE)).filter(
    (el) => !el.hasAttribute("data-yunui-focus-sentinel") && (el.offsetParent !== null || getComputedStyle(el).position === "fixed")
  );
}
var SENTINEL_STYLE = { position: "absolute", width: 0, height: 0, overflow: "hidden", outline: "none" };
function viewportSize() {
  const root = document.documentElement;
  return {
    width: root.clientWidth || window.innerWidth,
    height: root.clientHeight || window.innerHeight
  };
}
function useFloatingPosition(open, anchorRef, panelRef, opts) {
  const align = opts?.align ?? "start";
  const gutter = opts?.gutter ?? 8;
  const offset = opts?.offset ?? 8;
  const matchWidth = opts?.matchWidth ?? false;
  const boundaryRef = opts?.boundaryRef;
  const side = opts?.side;
  const [pos, setPos] = useState(INITIAL);
  const placementRef = useRef("bottom");
  useIsomorphicLayoutEffect(() => {
    if (!open) {
      placementRef.current = "bottom";
      setPos(INITIAL);
      return;
    }
    if (side) placementRef.current = side;
    const anchor = anchorRef.current;
    const el = panelRef.current;
    if (!anchor || !el) return;
    let natural = 0;
    let clips = [];
    const compute = (measure) => {
      const a = anchor.getBoundingClientRect();
      const view = viewportSize();
      const b = boundaryRef?.current?.getBoundingClientRect();
      const lo = Math.max(gutter, b ? b.left : 0);
      const hi = Math.min(view.width - gutter, b ? b.right : view.width);
      const maxWidth = Math.max(0, hi - lo);
      const width = matchWidth ? Math.min(a.width, maxWidth) : Math.min(el.offsetWidth, maxWidth);
      let left = align === "end" ? a.right - width : a.left;
      left = Math.max(lo, Math.min(left, hi - width));
      left = Math.round(left);
      const below = Math.max(0, Math.floor(view.height - a.bottom - offset - gutter));
      const above = Math.max(0, Math.floor(a.top - offset - gutter));
      if (measure) {
        clips = clippersOf(anchor);
        const appliedCap = el.style.maxHeight;
        const scrolled = [el, ...Array.from(el.querySelectorAll("*"))].flatMap((box) => box.scrollTop ? [[box, box.scrollTop]] : []);
        el.style.maxHeight = "";
        natural = el.scrollHeight;
        el.style.maxHeight = appliedCap;
        for (const [box, top] of scrolled) box.scrollTop = top;
      }
      const fits = (room2) => room2 >= natural;
      const placement = placementRef.current === "top" ? fits(above) || above >= below ? "top" : "bottom" : fits(below) || below >= above ? "bottom" : "top";
      placementRef.current = placement;
      const room = placement === "bottom" ? below : above;
      const maxHeight = natural > room ? room : void 0;
      const next = {
        left,
        maxWidth,
        maxHeight,
        placement,
        width: matchWidth ? width : void 0,
        hidden: anchorOutOfView(clips, a, view) || void 0,
        ...placement === "bottom" ? { top: Math.round(a.bottom + offset) } : { bottom: Math.round(view.height - a.top + offset) }
      };
      setPos((cur) => cur.left === next.left && cur.top === next.top && cur.bottom === next.bottom && cur.maxHeight === next.maxHeight && cur.maxWidth === next.maxWidth && cur.width === next.width && cur.placement === next.placement && cur.hidden === next.hidden ? cur : next);
    };
    let frame = 0;
    let stale = false;
    const schedule = (measure) => {
      stale ||= measure;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const again = stale;
        stale = false;
        compute(again);
      });
    };
    const scheduleMeasure = () => schedule(true);
    const onScroll = (event) => {
      if (event.composedPath().includes(el)) return;
      schedule(false);
    };
    const onSettled = (event) => {
      const inside = event.composedPath().includes(el);
      const property = event.propertyName ?? "";
      if (inside && property && !/height|width|size|padding|margin|grid|gap|flex|inset|top|bottom/.test(property)) return;
      schedule(inside);
    };
    const onResize = () => compute(true);
    compute(true);
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    resizeObserver?.observe(el);
    resizeObserver?.observe(anchor);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    document.addEventListener("animationend", onSettled, true);
    document.addEventListener("transitionend", onSettled, true);
    window.visualViewport?.addEventListener("resize", scheduleMeasure);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("animationend", onSettled, true);
      document.removeEventListener("transitionend", onSettled, true);
      window.visualViewport?.removeEventListener("resize", scheduleMeasure);
    };
  }, [open, align, gutter, offset, matchWidth, anchorRef, panelRef, boundaryRef, side]);
  return pos;
}
var SURFACE = '[role="dialog"], [role="alertdialog"], [aria-modal="true"]';
function surfaceOf(anchor) {
  if (typeof HTMLElement === "undefined" || typeof HTMLElement.prototype.showPopover !== "function") return null;
  for (let el = anchor; el; el = el.parentElement ?? el.getRootNode().host ?? null) {
    if (el.matches(SURFACE)) return el;
  }
  return null;
}
var POPOVER_RESET = "@layer base{:where([data-yunui-floating][popover]){margin:0;border:0 solid;padding:0;inset:auto;width:auto;height:auto;overflow:visible;background:transparent;color:inherit}}";
function inheritFromPage(layer) {
  if (!layer) return;
  const page = getComputedStyle(document.body);
  const size = parseFloat(page.fontSize);
  const line = parseFloat(page.lineHeight);
  const { color, fontFamily } = getComputedStyle(layer.parentElement ?? document.body);
  const { fontSize, fontWeight, fontStyle, letterSpacing, wordSpacing, textAlign, textTransform, textIndent, whiteSpace } = page;
  Object.assign(layer.style, { color, fontFamily, fontSize, fontWeight, fontStyle, letterSpacing, wordSpacing, textAlign, textTransform, textIndent, whiteSpace });
  layer.style.lineHeight = line && size ? String(line / size) : "normal";
}
var FloatingPanel = /* @__PURE__ */ forwardRef(function FloatingPanel2({ anchorRef, align, gutter, offset, matchWidth, boundaryRef, side, maxHeightLimit, tabExits, style, children, onKeyDown, ...rest }, forwardedRef) {
  const panelRef = useRef(null);
  const setRef = useCallback((node) => {
    panelRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  }, [forwardedRef]);
  const [surface] = useState(() => surfaceOf(anchorRef.current));
  useIsomorphicLayoutEffect(() => {
    const panel2 = panelRef.current;
    if (!surface || !panel2?.isConnected) return;
    panel2.showPopover();
    return () => panel2.hidePopover?.();
  }, [surface]);
  const pos = useFloatingPosition(true, anchorRef, panelRef, { align, gutter, offset, matchWidth, boundaryRef, side });
  const focusBefore = () => {
    const anchor = anchorRef.current;
    const target = anchor && tabbables(anchor).pop();
    if (target) target.focus();
    return !!target;
  };
  const focusAfter = () => {
    const panel2 = panelRef.current;
    const anchor = anchorRef.current;
    if (!panel2 || !anchor) return false;
    const target = tabbables(document.body).find(
      (el) => !panel2.contains(el) && !anchor.contains(el) && (anchor.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    );
    if (target) target.focus();
    return !!target;
  };
  const handleKeyDown = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Tab") return;
    const panel2 = panelRef.current;
    if (!panel2) return;
    const inside = tabbables(panel2);
    if (inside.length === 0) return;
    const active = document.activeElement;
    const handed = event.shiftKey ? (tabExits || active === inside[0]) && focusBefore() : (tabExits || active === inside[inside.length - 1]) && focusAfter();
    if (handed) event.preventDefault();
  };
  if (typeof document === "undefined") return null;
  const maxHeight = pos.maxHeight == null ? maxHeightLimit : maxHeightLimit ? `min(${pos.maxHeight}px, ${maxHeightLimit})` : pos.maxHeight;
  const floating = {
    position: "fixed",
    left: pos.left,
    top: pos.top,
    bottom: pos.bottom,
    maxWidth: pos.maxWidth || void 0,
    width: pos.width,
    maxHeight,
    transformOrigin: pos.placement === "top" ? "bottom" : "top",
    // A modal dialog sets `pointer-events: none` on body; the panel is its own layer.
    pointerEvents: pos.hidden ? "none" : "auto",
    visibility: pos.hidden ? "hidden" : void 0,
    // a popover is centred by the browser unless every side is said
    ...surface ? { margin: 0, right: "auto", top: pos.top ?? "auto", bottom: pos.bottom ?? "auto" } : null,
    ...style
  };
  const panel = /* @__PURE__ */ jsxs("div", { ref: setRef, popover: surface ? "manual" : void 0, "data-yunui-floating": "", "data-placement": pos.placement, style: floating, onKeyDown: handleKeyDown, ...rest, children: [
    /* @__PURE__ */ jsx("span", { tabIndex: 0, "data-yunui-focus-sentinel": "", style: SENTINEL_STYLE, onFocus: focusBefore }),
    children,
    /* @__PURE__ */ jsx("span", { tabIndex: 0, "data-yunui-focus-sentinel": "", style: SENTINEL_STYLE, onFocus: focusAfter })
  ] });
  if (!surface) return createPortal(panel, document.body);
  return createPortal(
    // no box of its own, so it takes no room in the surface's layout; the popover in it is out of flow
    /* @__PURE__ */ jsxs("div", { "data-yunui-layer": "", style: { display: "contents" }, ref: inheritFromPage, children: [
      /* @__PURE__ */ jsx("style", { children: POPOVER_RESET }),
      panel
    ] }),
    surface
  );
});

export { FloatingPanel, useFloatingPosition };
//# sourceMappingURL=chunk-U766DGQ3.js.map
//# sourceMappingURL=chunk-U766DGQ3.js.map