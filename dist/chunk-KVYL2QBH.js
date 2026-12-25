"use client";
import { useRef, useState, useLayoutEffect, useEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/live/stable-height.tsx
function scrollParent(el) {
  for (let p = el?.parentElement; p; p = p.parentElement) {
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
  const first = useRef(true);
  const [min, setMin] = useState(0);
  const previous = useRef(0);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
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
  useEffect(() => {
    if (!min) return;
    const sp = scrollParent(outer.current);
    if (!sp) return;
    const check = () => {
      const natural = inner.current;
      const box = outer.current;
      if (!natural || !box) return;
      const bottom = natural.getBoundingClientRect().bottom - sp.getBoundingClientRect().top + sp.scrollTop;
      if (sp.scrollTop + sp.clientHeight <= bottom) setMin(0);
    };
    sp.addEventListener("scroll", check, { passive: true });
    return () => sp.removeEventListener("scroll", check);
  }, [min]);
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
//# sourceMappingURL=chunk-KVYL2QBH.js.map
//# sourceMappingURL=chunk-KVYL2QBH.js.map