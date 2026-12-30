"use client";
import { useRef, useState, useEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/live/stable-height.tsx
function scrollParent(el) {
  for (let p = el?.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}
function StableHeight({
  watch,
  className,
  panelsClassName,
  children
}) {
  const outer = useRef(null);
  const inner = useRef(null);
  const previous = useRef(0);
  const [held, setHeld] = useState({ watch, min: 0 });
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
  useEffect(() => {
    if (!min) return;
    const sp = scrollParent(outer.current);
    let theirs = false;
    const hand = () => {
      theirs = true;
    };
    const check = () => {
      if (!theirs) return;
      const natural = inner.current;
      if (!natural) return;
      const viewBottom = sp ? sp.getBoundingClientRect().top + sp.clientHeight : document.documentElement.clientHeight;
      if (natural.getBoundingClientRect().bottom >= viewBottom) setHeld((now) => ({ ...now, min: 0 }));
    };
    const target = sp ?? window;
    const options = { passive: true, capture: !sp };
    target.addEventListener("scroll", check, options);
    const hands = ["wheel", "touchmove", "keydown", "mousedown"];
    hands.forEach((kind) => window.addEventListener(kind, hand, { passive: true, capture: true }));
    return () => {
      target.removeEventListener("scroll", check, options);
      hands.forEach((kind) => window.removeEventListener(kind, hand, { capture: true }));
    };
  }, [held]);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: outer,
      "data-yunui": "stable-height",
      className,
      style: min ? { minHeight: min } : void 0,
      children: /* @__PURE__ */ jsx("div", { ref: inner, className: panelsClassName, children })
    }
  );
}

export { StableHeight };
//# sourceMappingURL=chunk-I6YTKG6D.js.map
//# sourceMappingURL=chunk-I6YTKG6D.js.map