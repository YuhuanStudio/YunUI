"use client";
import { onScreen } from './chunk-W2SXYN5U.js';
import { isComposingKey } from './chunk-YDO5NCZ7.js';
import { prefersReducedMotion, useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
import { useRef, useCallback, useEffect, useReducer, useState } from 'react';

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
function useLayerEscape(open, onEscape, skip) {
  const latest = useRef({ onEscape, skip });
  latest.current = { onEscape, skip };
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key !== "Escape" || isComposingKey(event) || latest.current.skip?.(event)) return;
      event.preventDefault();
      event.stopPropagation();
      latest.current.onEscape();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);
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
  window.scrollTo({ top: saved.scrollY, left: 0, behavior: "instant" });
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
      if (event.key !== "Tab" || document.activeElement?.closest?.("[data-yunui-floating]")) return;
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
      const target = event.composedPath()[0] ?? event.target;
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
      setOverflowing(
        axis !== "y" && el.scrollWidth - el.clientWidth > 1 || axis !== "x" && el.scrollHeight - el.clientHeight > 1
      );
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
    const reduced = prefersReducedMotion();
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
function useClientWidth(ref, active = true) {
  const [width, setWidth] = useState(0);
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, active]);
  return width;
}
function useOffScreen(ref, moving, parent = false) {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const el = parent ? ref.current?.parentElement : ref.current;
    if (!moving || !el) return;
    return onScreen(el, (seen) => setOff(!seen));
  }, [ref, moving, parent]);
  return moving && off;
}

export { useBodyScrollLock, useClientWidth, useDismissOnOutside, useEscapeKey, useFocusTrap, useLayerEscape, useModalBehavior, useOffScreen, usePresence, useScrollableTabStop };
//# sourceMappingURL=chunk-5NWAOVJR.js.map
//# sourceMappingURL=chunk-5NWAOVJR.js.map