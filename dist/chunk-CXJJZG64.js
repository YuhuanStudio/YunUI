"use client";
import { useRef, useLayoutEffect } from 'react';

// src/lib/use-sliding-pill.ts
function useSlidingPill(selector, deps, watch) {
  const containerRef = useRef(null);
  const pillRef = useRef(null);
  const placed = useRef(false);
  useLayoutEffect(() => {
    const container = containerRef.current;
    const pill = pillRef.current;
    if (!container || !pill) return;
    const place = (animate) => {
      const el = container.querySelector(selector);
      if (!el) {
        pill.style.setProperty("--pill-o", "0");
        return;
      }
      if (!animate || !placed.current) pill.dataset.ready = "false";
      pill.style.setProperty("--pill-x", `${el.offsetLeft}px`);
      pill.style.setProperty("--pill-y", `${el.offsetTop}px`);
      pill.style.setProperty("--pill-w", `${el.offsetWidth}px`);
      pill.style.setProperty("--pill-h", `${el.offsetHeight}px`);
      pill.style.setProperty("--pill-o", "1");
      if (pill.dataset.ready === "false") {
        void pill.offsetWidth;
        requestAnimationFrame(() => {
          pill.dataset.ready = "true";
        });
      }
      placed.current = true;
    };
    place(true);
    const mo = watch ? new MutationObserver(() => place(true)) : null;
    mo?.observe(container, { attributes: true, attributeFilter: [watch], subtree: true, childList: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => place(false)) : null;
    ro?.observe(container);
    return () => {
      mo?.disconnect();
      ro?.disconnect();
    };
  }, [selector, ...deps]);
  return { containerRef, pillRef };
}

export { useSlidingPill };
//# sourceMappingURL=chunk-CXJJZG64.js.map
//# sourceMappingURL=chunk-CXJJZG64.js.map