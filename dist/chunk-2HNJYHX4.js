"use client";
import { useScrollableTabStop } from './chunk-ASHJD3FR.js';
import { cn } from './chunk-B6TUHL4I.js';
import { forwardRef, useRef, useCallback, useEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

var SCROLL_FADE_DEPTH = 22;
function hasMoreBelow(metrics, tolerance = 1) {
  return metrics.scrollHeight - metrics.scrollTop - metrics.clientHeight > tolerance;
}
var ScrollFade = /* @__PURE__ */ forwardRef(function ScrollFade2({ depth = SCROLL_FADE_DEPTH, className, style, onScroll, children, ...rest }, forwarded) {
  const innerRef = useRef(null);
  const tabIndex = useScrollableTabStop(innerRef);
  const update = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    el.dataset.more = hasMoreBelow(el) ? "true" : "false";
  }, []);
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
    const mutations = typeof MutationObserver !== "undefined" ? new MutationObserver(update) : null;
    mutations?.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      observer.disconnect();
      mutations?.disconnect();
    };
  }, [update]);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: setRef,
      "data-yunui": "scroll-fade",
      "data-more": "false",
      tabIndex,
      className: cn("scroll-fade overflow-y-auto focus-ring-inset", className),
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
//# sourceMappingURL=chunk-2HNJYHX4.js.map
//# sourceMappingURL=chunk-2HNJYHX4.js.map