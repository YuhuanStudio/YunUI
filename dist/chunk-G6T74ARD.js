"use client";
import { useRef, useLayoutEffect } from 'react';

// src/lib/use-sliding-pill.ts
function useSlidingPill(selector, deps) {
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
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => place(false));
    ro.observe(container);
    return () => ro.disconnect();
  }, [selector, ...deps]);
  return { containerRef, pillRef };
}

export { useSlidingPill };
//# sourceMappingURL=chunk-G6T74ARD.js.map
//# sourceMappingURL=chunk-G6T74ARD.js.map