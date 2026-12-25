"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * Wraps a tabbed area. When the active tab changes the area keeps the height it had: the old panel unmounts and the
 * new one is shorter (or still loading), and a shorter page makes the browser clamp the scroll position, so the tab
 * strip would jump away under the pointer. The hold lasts until the person scrolls to a place that the new panel's own
 * height covers (then nothing can clamp) or the page changes; the cost is some empty room under a shorter panel until then.
 */
function scrollParent(el: HTMLElement | null): HTMLElement | null {
  // <html> and <body> are the document's own scrolling: its events arrive on the window, not on them.
  for (let p = el?.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}

export interface StableHeightProps {
  /** The active tab key: a change starts a hold. */
  watch: string;
  /** Classes for the box itself (its place in the parent layout, e.g. min-w-0). */
  className?: string;
  /** Classes for the element that holds the panels (spacing between them, e.g. space-y-6). */
  panelsClassName?: string;
  children: ReactNode;
}

export function StableHeight({
  watch,
  className,
  panelsClassName,
  children,
}: StableHeightProps) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const [min, setMin] = useState(0);
  const previous = useRef(0);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    // `previous` was captured by the observer before this tab's panel rendered.
    setMin(previous.current);
  }, [watch]);
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      previous.current = el.getBoundingClientRect().height;
    });
    ro.observe(el);
    previous.current = el.getBoundingClientRect().height;
    return () => ro.disconnect();
  }, []);
  // Release once everything in view is real content: from then on a shorter page cannot clamp.
  useEffect(() => {
    if (!min) return;
    const sp = scrollParent(outer.current);
    const check = () => {
      const natural = inner.current;
      if (!natural) return;
      const viewBottom = sp
        ? sp.getBoundingClientRect().top + sp.clientHeight
        : document.documentElement.clientHeight;
      if (natural.getBoundingClientRect().bottom >= viewBottom) setMin(0);
    };
    // With no scrolling box of its own the page scrolls; capture also hears a <body> that does.
    const target: HTMLElement | Window = sp ?? window;
    const options = { passive: true, capture: !sp };
    target.addEventListener("scroll", check, options);
    return () => target.removeEventListener("scroll", check, options);
  }, [min]);
  return (
    <div
      ref={outer}
      data-yunui="stable-height"
      className={className}
      style={min ? { minHeight: min } : undefined}
    >
      {/* panelsClassName (e.g. space-y-6) spaces the panels: they are this element's children, not outer's */}
      <div ref={inner} className={panelsClassName}>
        {children}
      </div>
    </div>
  );
}
