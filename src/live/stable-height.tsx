"use client";

import {
  useEffect,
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
  const previous = useRef(0);
  // Taken while the new panel is being drawn, so that the hold is on the box in the same change that swaps the panels:
  // a moment later the page has been short once, and Safari has moved the reader for it.
  const [held, setHeld] = useState({ watch, min: 0 });
  // `previous` was measured by the observer while the old panel stood.
  if (held.watch !== watch) setHeld({ watch, min: previous.current });
  const min = held.min;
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
    // Safari moves the page itself while panels change and says "scroll" for it. Only a scroll that follows the
    // reader's own hand lets go: the wheel, a finger, a key, or the bar taken hold of.
    let theirs = false;
    const hand = () => { theirs = true; };
    const check = () => {
      if (!theirs) return;
      const natural = inner.current;
      if (!natural) return;
      const viewBottom = sp
        ? sp.getBoundingClientRect().top + sp.clientHeight
        : document.documentElement.clientHeight;
      if (natural.getBoundingClientRect().bottom >= viewBottom) setHeld((now) => ({ ...now, min: 0 }));
    };
    // With no scrolling box of its own the page scrolls; capture also hears a <body> that does.
    const target: HTMLElement | Window = sp ?? window;
    const options = { passive: true, capture: !sp };
    target.addEventListener("scroll", check, options);
    const hands = ["wheel", "touchmove", "keydown", "mousedown"] as const;
    hands.forEach((kind) => window.addEventListener(kind, hand, { passive: true, capture: true }));
    return () => {
      target.removeEventListener("scroll", check, options);
      hands.forEach((kind) => window.removeEventListener(kind, hand, { capture: true }));
    };
    // the whole hold, not its height: another change of the same height must ask for the hand again
  }, [held]);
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
