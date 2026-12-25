"use client";
import { useScrollableTabStop } from './chunk-243HKBYA.js';
import { cn } from './chunk-B6TUHL4I.js';
import { forwardRef, useRef, useCallback, useEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

var SCROLL_FADE_DEPTH = 22;
function hasMoreBelow(metrics, tolerance = 1) {
  return metrics.scrollHeight - metrics.scrollTop - metrics.clientHeight > tolerance;
}
var ScrollFade = /* @__PURE__ */ forwardRef(function ScrollFade2({ depth = SCROLL_FADE_DEPTH, axis = "y", className, style, onScroll, children, ...rest }, forwarded) {
  const innerRef = useRef(null);
  const tabIndex = useScrollableTabStop(innerRef, axis);
  const update = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    el.dataset.more = (axis === "x" ? el.scrollWidth - el.scrollLeft - el.clientWidth > 1 : hasMoreBelow(el)) ? "true" : "false";
  }, [axis]);
  const setRef = useCallback(
    (node) => {
      innerRef.current = node;
      if (typeof forwarded === "function") forwarded(node);
      else if (forwarded) forwarded.current = node;
    },
    [forwarded]
  );
  useEffect(() => {
    update();
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (axis === "x" && el.firstElementChild) observer.observe(el.firstElementChild);
    const mutations = axis === "y" && typeof MutationObserver !== "undefined" ? new MutationObserver(update) : null;
    mutations?.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      mutations?.disconnect();
    };
  }, [update, axis]);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: setRef,
      "data-yunui": "scroll-fade",
      "data-more": "false",
      "data-axis": axis,
      tabIndex,
      className: cn("scroll-fade focus-ring-inset", axis === "x" ? "overflow-x-auto" : "overflow-y-auto", className),
      style: { "--scroll-fade-depth": `${depth}px`, ...style },
      onScroll: (event) => {
        update();
        onScroll?.(event);
      },
      ...rest,
      children
    }
  );
});

export { SCROLL_FADE_DEPTH, ScrollFade, hasMoreBelow };
//# sourceMappingURL=chunk-L3NKDP4P.js.map
//# sourceMappingURL=chunk-L3NKDP4P.js.map