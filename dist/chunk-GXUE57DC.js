"use client";
import { forwardRef, useRef, useCallback, useState, useLayoutEffect, useEffect, useReducer } from 'react';
import { createPortal } from 'react-dom';
import { jsxs, jsx } from 'react/jsx-runtime';

// src/lib/hooks.ts
function useEscapeKey(onEscape, enabled = true) {
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const handleKeyDown = useCallback(
    (event) => {
      if (!enabledRef.current) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onEscapeRef.current();
      }
    },
    []
    // No dependencies - uses refs
  );
  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [handleKeyDown]);
}
var scrollLockCount = 0;
var originalOverflow = "";
var touchLock = null;
var isTouchDevice = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
function applyLock(pin) {
  originalOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  if (!pin && !isTouchDevice()) return;
  touchLock = {
    scrollY: window.scrollY,
    position: document.body.style.position,
    top: document.body.style.top,
    width: document.body.style.width,
    overscroll: document.documentElement.style.overscrollBehavior
  };
  document.body.style.position = "fixed";
  document.body.style.top = `-${touchLock.scrollY}px`;
  document.body.style.width = "100%";
  document.documentElement.style.overscrollBehavior = "none";
}
function releaseLock() {
  document.body.style.overflow = originalOverflow;
  originalOverflow = "";
  if (!touchLock) return;
  const saved = touchLock;
  touchLock = null;
  document.body.style.position = saved.position;
  document.body.style.top = saved.top;
  document.body.style.width = saved.width;
  document.documentElement.style.overscrollBehavior = saved.overscroll;
  window.scrollTo(0, saved.scrollY);
}
function useBodyScrollLock(locked = true, options = {}) {
  const pin = options.pin ?? false;
  const hasLockedRef = useRef(false);
  useEffect(() => {
    if (!locked) {
      if (hasLockedRef.current) {
        scrollLockCount--;
        hasLockedRef.current = false;
        if (scrollLockCount === 0) releaseLock();
      }
      return;
    }
    if (!hasLockedRef.current) {
      if (scrollLockCount === 0) applyLock(pin);
      scrollLockCount++;
      hasLockedRef.current = true;
    }
    return () => {
      if (hasLockedRef.current) {
        scrollLockCount--;
        hasLockedRef.current = false;
        if (scrollLockCount === 0) releaseLock();
      }
    };
  }, [locked]);
}
function useModalBehavior(isOpen, onClose) {
  useEscapeKey(onClose, isOpen);
  useBodyScrollLock(isOpen);
}
var FOCUSABLE_SELECTOR = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
function useFocusTrap(containerRef, enabled = true, initial = "first") {
  const [tick, retry] = useReducer((n) => n + 1, 0);
  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) {
      const raf = requestAnimationFrame(retry);
      return () => cancelAnimationFrame(raf);
    }
    const previouslyFocused = document.activeElement;
    const getFocusable = () => Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
    const first = initial === "container" ? null : getFocusable()[0];
    (first ?? container).focus?.();
    const onKeyDown = (event) => {
      if (event.key !== "Tab") return;
      const items = getFocusable();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }
      const first2 = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first2 || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault();
        first2.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      previouslyFocused?.focus?.();
    };
  }, [enabled, containerRef, tick, initial]);
}
function useDismissOnOutside(open, onDismiss, ref, options) {
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;
  const escape = options?.escape ?? true;
  const extraRefs = options?.extraRefs;
  useEffect(() => {
    if (!open) return;
    const isInside = (target) => ref.current?.contains(target) || extraRefs?.some((r) => r.current?.contains(target));
    const onDown = (event) => {
      const target = event.target;
      if (target && !isInside(target)) onDismissRef.current();
    };
    const onKey = (event) => {
      if (event.key === "Escape") onDismissRef.current();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    if (escape) document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      if (escape) document.removeEventListener("keydown", onKey);
    };
  }, [open, escape, ref, extraRefs]);
}
function useScrollableTabStop(ref, axis = "x") {
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const over = axis === "x" ? el.scrollWidth - el.clientWidth > 1 : el.scrollHeight - el.clientHeight > 1;
      setOverflowing(over);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    return () => ro.disconnect();
  }, [ref, axis]);
  return overflowing ? 0 : void 0;
}
function usePresence(open, exitMs = 160) {
  const [present, setPresent] = useState(open);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const reduced = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (open) {
      setPresent(true);
      if (reduced) {
        setShown(true);
        return;
      }
      const id2 = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id2);
    }
    setShown(false);
    if (reduced) {
      setPresent(false);
      return;
    }
    const id = window.setTimeout(() => setPresent(false), exitMs);
    return () => window.clearTimeout(id);
  }, [open, exitMs]);
  return { present, shown: shown && open };
}
var useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
var INITIAL = { left: 0, top: 0, maxWidth: 0, placement: "bottom" };
var CLIPS = /(auto|scroll|hidden|clip|overlay)/;
function anchorOutOfView(anchor, a, view) {
  if (a.width === 0 && a.height === 0) return false;
  let left = 0, top = 0, right = view.width, bottom = view.height;
  for (let p = anchor.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const style = getComputedStyle(p);
    if (!CLIPS.test(style.overflowX + style.overflowY)) continue;
    const r = p.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    left = Math.max(left, r.left);
    top = Math.max(top, r.top);
    right = Math.min(right, r.right);
    bottom = Math.min(bottom, r.bottom);
  }
  return a.bottom <= top || a.top >= bottom || a.right <= left || a.left >= right;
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
  const [pos, setPos] = useState(INITIAL);
  const placementRef = useRef("bottom");
  useIsoLayoutEffect(() => {
    if (!open) {
      placementRef.current = "bottom";
      setPos(INITIAL);
      return;
    }
    const anchor = anchorRef.current;
    const el = panelRef.current;
    if (!anchor || !el) return;
    const compute = () => {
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
      const appliedCap = el.style.maxHeight;
      const scrolled = el.scrollTop;
      el.style.maxHeight = "";
      const natural = el.scrollHeight;
      el.style.maxHeight = appliedCap;
      if (el.scrollTop !== scrolled) el.scrollTop = scrolled;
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
        hidden: anchorOutOfView(anchor, a, view) || void 0,
        ...placement === "bottom" ? { top: Math.round(a.bottom + offset) } : { bottom: Math.round(view.height - a.top + offset) }
      };
      setPos((cur) => cur.left === next.left && cur.top === next.top && cur.bottom === next.bottom && cur.maxHeight === next.maxHeight && cur.maxWidth === next.maxWidth && cur.width === next.width && cur.placement === next.placement && cur.hidden === next.hidden ? cur : next);
    };
    let frame = 0;
    const scheduleMeasure = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        compute();
      });
    };
    const onScroll = (event) => {
      if (event.target instanceof Node && el.contains(event.target)) return;
      scheduleMeasure();
    };
    compute();
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    resizeObserver?.observe(el);
    resizeObserver?.observe(anchor);
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.visualViewport?.addEventListener("resize", scheduleMeasure);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", onScroll, true);
      window.visualViewport?.removeEventListener("resize", scheduleMeasure);
    };
  }, [open, align, gutter, offset, matchWidth, anchorRef, panelRef, boundaryRef]);
  return pos;
}
var FloatingPanel = forwardRef(function FloatingPanel2({ anchorRef, align, gutter, offset, matchWidth, boundaryRef, maxHeightLimit, tabExits, style, children, onKeyDown, ...rest }, forwardedRef) {
  const panelRef = useRef(null);
  const setRef = useCallback((node) => {
    panelRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  }, [forwardedRef]);
  const pos = useFloatingPosition(true, anchorRef, panelRef, { align, gutter, offset, matchWidth, boundaryRef });
  const focusBefore = () => {
    const anchor = anchorRef.current;
    const target = anchor && tabbables(anchor).pop();
    if (target) target.focus();
    return !!target;
  };
  const focusAfter = () => {
    const panel = panelRef.current;
    const anchor = anchorRef.current;
    if (!panel || !anchor) return false;
    const target = tabbables(document.body).find(
      (el) => !panel.contains(el) && !anchor.contains(el) && (anchor.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    );
    if (target) target.focus();
    return !!target;
  };
  const handleKeyDown = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const inside = tabbables(panel);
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
    ...style
  };
  return createPortal(
    /* @__PURE__ */ jsxs("div", { ref: setRef, "data-yunui-floating": "", "data-placement": pos.placement, style: floating, onKeyDown: handleKeyDown, ...rest, children: [
      /* @__PURE__ */ jsx("span", { tabIndex: 0, "data-yunui-focus-sentinel": "", style: SENTINEL_STYLE, onFocus: focusBefore }),
      children,
      /* @__PURE__ */ jsx("span", { tabIndex: 0, "data-yunui-focus-sentinel": "", style: SENTINEL_STYLE, onFocus: focusAfter })
    ] }),
    document.body
  );
});

export { FloatingPanel, useBodyScrollLock, useDismissOnOutside, useEscapeKey, useFloatingPosition, useFocusTrap, useModalBehavior, usePresence, useScrollableTabStop };
//# sourceMappingURL=chunk-GXUE57DC.js.map
//# sourceMappingURL=chunk-GXUE57DC.js.map