"use client";
import { useState, useLayoutEffect, useEffect } from 'react';

// src/lib/use-anchored-position.ts
var useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
var CLIPPING_OVERFLOW = /^(auto|scroll|hidden|clip|overlay)$/;
function getClippingAncestors(element) {
  const ancestors = [];
  for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor === document.body || ancestor === document.documentElement) continue;
    const style = window.getComputedStyle(ancestor);
    if (CLIPPING_OVERFLOW.test(style.overflowX || style.overflow) || CLIPPING_OVERFLOW.test(style.overflowY || style.overflow)) {
      ancestors.push(ancestor);
    }
  }
  return ancestors;
}
function getClippingBounds(element) {
  const bounds = {
    top: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
    left: 0
  };
  for (const ancestor of getClippingAncestors(element)) {
    const style = window.getComputedStyle(ancestor);
    const clipsX = CLIPPING_OVERFLOW.test(style.overflowX || style.overflow);
    const clipsY = CLIPPING_OVERFLOW.test(style.overflowY || style.overflow);
    const rect = ancestor.getBoundingClientRect();
    if (clipsX) {
      bounds.left = Math.max(bounds.left, rect.left);
      bounds.right = Math.min(bounds.right, rect.right);
    }
    if (clipsY) {
      bounds.top = Math.max(bounds.top, rect.top);
      bounds.bottom = Math.min(bounds.bottom, rect.bottom);
    }
  }
  return bounds;
}
function useAnchoredPosition(open, panelRef, opts) {
  const gutter = opts?.gutter ?? 8;
  const minHeight = opts?.minHeight ?? 160;
  const [pos, setPos] = useState({ shift: 0, maxHeight: void 0, maxWidth: void 0, placement: "bottom" });
  useIsoLayoutEffect(() => {
    if (!open) {
      setPos({ shift: 0, maxHeight: void 0, maxWidth: void 0, placement: "bottom" });
      return;
    }
    const el = panelRef.current;
    const parent = el?.offsetParent;
    if (!el || !parent) return;
    const compute = () => {
      const parentRect = parent.getBoundingClientRect();
      const bounds = getClippingBounds(el);
      const box = opts?.boundary?.current?.getBoundingClientRect();
      if (box) {
        bounds.left = Math.max(bounds.left, box.left);
        bounds.right = Math.min(bounds.right, box.right);
      }
      const availableWidth = Math.max(0, bounds.right - bounds.left - gutter * 2);
      const maxWidth = opts?.maxWidth === void 0 ? void 0 : Math.min(opts.maxWidth, availableWidth);
      const naturalWidth = maxWidth === void 0 ? el.offsetWidth : Math.min(el.offsetWidth, maxWidth);
      const appliedShift = (Number.parseFloat(el.style.marginLeft) || 0) - (Number.parseFloat(el.style.marginRight) || 0);
      const naturalLeft = parentRect.left + el.offsetLeft - appliedShift;
      const naturalRight = naturalLeft + naturalWidth;
      let dx = 0;
      if (naturalRight > bounds.right - gutter) dx = bounds.right - gutter - naturalRight;
      if (naturalLeft + dx < bounds.left + gutter) dx = bounds.left + gutter - naturalLeft;
      dx = Math.round(dx);
      const belowSpace = Math.max(0, Math.floor(bounds.bottom - parentRect.bottom - gutter));
      const aboveSpace = Math.max(0, Math.floor(parentRect.top - bounds.top - gutter));
      const naturalHeight = el.scrollHeight;
      const preferredHeight = Math.min(naturalHeight, minHeight);
      const placement = belowSpace >= preferredHeight || belowSpace >= aboveSpace ? "bottom" : "top";
      const side = placement === "bottom" ? belowSpace : aboveSpace;
      const maxHeight = naturalHeight > side ? side : void 0;
      setPos((current) => current.shift === dx && current.maxHeight === maxHeight && current.maxWidth === maxWidth && current.placement === placement ? current : { shift: dx, maxHeight, maxWidth, placement });
    };
    let frame = 0;
    const scheduleMeasure = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        compute();
      });
    };
    compute();
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    if (resizeObserver) {
      const observed = /* @__PURE__ */ new Set([el, parent, ...getClippingAncestors(el)]);
      observed.forEach((element) => resizeObserver.observe(element));
    }
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", scheduleMeasure, { capture: true, passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", scheduleMeasure, true);
    };
  }, [open, gutter, minHeight, opts?.maxWidth, panelRef]);
  return pos;
}

export { useAnchoredPosition };
//# sourceMappingURL=chunk-C7LEDFAR.js.map
//# sourceMappingURL=chunk-C7LEDFAR.js.map