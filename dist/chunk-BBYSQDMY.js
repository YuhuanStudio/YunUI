"use client";
import { useEffect } from 'react';

// src/lib/skip-offscreen.ts
function useSkipOffscreen(root, parts = ":scope > *") {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined" || !CSS.supports("contain-intrinsic-block-size", "auto 1px")) return;
    const seen = /* @__PURE__ */ new Set();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) target.style.contentVisibility = isIntersecting ? "" : "auto";
    }, { rootMargin: "400px 0px" });
    const add = () => {
      for (const part of seen) {
        if (part.isConnected) continue;
        observer.unobserve(part);
        seen.delete(part);
      }
      for (const part of el.querySelectorAll(parts)) {
        if (seen.has(part)) continue;
        seen.add(part);
        part.style.containIntrinsicBlockSize = "auto 400px";
        observer.observe(part);
      }
    };
    let frame = 0;
    const changes = new MutationObserver(() => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        add();
      });
    });
    const start = () => {
      add();
      changes.observe(el, { childList: true, subtree: parts !== ":scope > *" });
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      cancelAnimationFrame(frame);
      changes.disconnect();
      observer.disconnect();
      for (const part of seen) part.style.contentVisibility = part.style.containIntrinsicBlockSize = "";
    };
  }, [root, parts]);
}

export { useSkipOffscreen };
//# sourceMappingURL=chunk-BBYSQDMY.js.map
//# sourceMappingURL=chunk-BBYSQDMY.js.map