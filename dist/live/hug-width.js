"use client";
import { jsx } from 'react/jsx-runtime';
import { createContext, useContext, useRef, useLayoutEffect } from 'react';
import { cn } from '../lib/cn.js';
import { WidthRatchet } from './hug-core.js';

const Hugged = createContext(false);
function HugWidth({ children, holdMs = 6e3, align, className }) {
  const nested = useContext(Hugged);
  const outer = useRef(null);
  const inner = useRef(null);
  useLayoutEffect(() => {
    const box = outer.current;
    const content = inner.current;
    if (nested || !box || !content || typeof ResizeObserver === "undefined") return;
    const ratchet = new WidthRatchet(holdMs, 0.5, 1.5);
    let timer = null;
    const apply = (w) => {
      box.style.width = `${w}px`;
    };
    const arm = (now) => {
      if (timer != null) clearTimeout(timer);
      timer = null;
      const due = ratchet.dueIn(now);
      if (due != null)
        timer = setTimeout(() => {
          const t = performance.now();
          apply(ratchet.settle(t));
          arm(t);
        }, due + 5);
    };
    const measure = () => {
      const now = performance.now();
      const natural = Math.ceil(content.getBoundingClientRect().width * 4) / 4;
      apply(ratchet.observe(natural, now));
      arm(now);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => {
      observer.disconnect();
      if (timer != null) clearTimeout(timer);
    };
  }, [holdMs, nested]);
  return /* @__PURE__ */ jsx("span", { ref: outer, "data-yunui": "hug-width", className: cn("inline-block overflow-x-clip", align === "right" && "text-right", className), children: /* @__PURE__ */ jsx("span", { ref: inner, "data-hug-natural": "", className: "inline-block whitespace-nowrap", children: /* @__PURE__ */ jsx(Hugged.Provider, { value: true, children }) }) });
}

export { HugWidth };
//# sourceMappingURL=hug-width.js.map
//# sourceMappingURL=hug-width.js.map