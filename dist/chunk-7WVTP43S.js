"use client";
import { cn } from './chunk-HB7CGNBN.js';
import { useRef, useState, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function HScrollRow({ children, className }) {
  const scrollRef = useRef(null);
  const [thumb, setThumb] = useState({ w: 0, x: 0, show: false });
  const sync = () => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollWidth, clientWidth, scrollLeft } = el;
    const overflow = scrollWidth - clientWidth;
    if (overflow <= 1) {
      setThumb((t) => t.show ? { w: 0, x: 0, show: false } : t);
      return;
    }
    const w = Math.max(clientWidth / scrollWidth * clientWidth, 28);
    const x = scrollLeft / overflow * (clientWidth - w);
    setThumb({ w, x, show: true });
  };
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    if (el.firstElementChild) ro?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", sync);
      ro?.disconnect();
    };
  }, []);
  const onThumbDown = (e) => {
    const el = scrollRef.current;
    if (!el) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const startX = e.clientX;
    const startScroll = el.scrollLeft;
    const move = (ev) => {
      const { scrollWidth, clientWidth } = el;
      const w = Math.max(clientWidth / scrollWidth * clientWidth, 28);
      const travel = clientWidth - w;
      if (travel <= 0) return;
      el.scrollLeft = startScroll + (ev.clientX - startX) / travel * (scrollWidth - clientWidth);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  return /* @__PURE__ */ jsxs("div", { className: "relative", children: [
    /* @__PURE__ */ jsx(
      "div",
      {
        ref: scrollRef,
        className: cn(
          "overflow-x-auto overflow-y-hidden overscroll-x-contain touch-pan-x [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
          className
        ),
        children
      }
    ),
    thumb.show && /* @__PURE__ */ jsx(
      "div",
      {
        onPointerDown: onThumbDown,
        role: "scrollbar",
        "aria-orientation": "horizontal",
        "aria-hidden": true,
        className: "absolute bottom-0 left-0 h-1.5 rounded-full bg-muted-foreground/40 hover:bg-muted-foreground/60 active:bg-muted-foreground/70 cursor-grab active:cursor-grabbing touch-none transition-colors",
        style: { width: `${thumb.w}px`, transform: `translateX(${thumb.x}px)` }
      }
    )
  ] });
}

export { HScrollRow };
//# sourceMappingURL=chunk-7WVTP43S.js.map
//# sourceMappingURL=chunk-7WVTP43S.js.map