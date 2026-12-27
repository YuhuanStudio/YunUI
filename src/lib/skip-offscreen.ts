"use client";

import { useEffect, type RefObject } from "react";

/**
 * On a long page the browser works only on what is near the screen: parts further away keep their place but cost no
 * style, layout or endless animation. A change of theme or brand on a page of thousands of elements is then as quick
 * as on a short one. Give it the element around the parts; `parts` says which of its descendants they are.
 *
 *     const page = useRef<HTMLDivElement>(null);
 *     useSkipOffscreen(page);                       // its children
 *     useSkipOffscreen(page, "section > article");  // or these
 *
 * A part is measured before it is first skipped, so the page keeps its height and anchors land where they should.
 * Find in page, selection and screen readers still reach what is skipped. In sight nothing is set on a part, so what
 * hangs over its edge is not cut.
 */
export function useSkipOffscreen(root: RefObject<HTMLElement | null>, parts = ":scope > *"): void {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined" || !CSS.supports("contain-intrinsic-block-size", "auto 1px")) return;
    const seen = new Set<HTMLElement>();
    // the style is on the part itself: a mark that everything inside is matched against costs more than it saves
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) (target as HTMLElement).style.contentVisibility = isIntersecting ? "" : "auto";
    }, { rootMargin: "400px 0px" });
    const add = () => {
      for (const part of seen) {
        if (part.isConnected) continue;
        observer.unobserve(part);
        seen.delete(part);
      }
      for (const part of el.querySelectorAll<HTMLElement>(parts)) {
        if (seen.has(part)) continue;
        seen.add(part);
        part.style.containIntrinsicBlockSize = "auto 400px";
        observer.observe(part);
      }
    };
    // parts that come or go later; at most once a frame
    let frame = 0;
    const changes = new MutationObserver(() => { frame ||= requestAnimationFrame(() => { frame = 0; add(); }); });
    const start = () => {
      add();
      changes.observe(el, { childList: true, subtree: parts !== ":scope > *" });
    };
    // images and fonts have their size by then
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
