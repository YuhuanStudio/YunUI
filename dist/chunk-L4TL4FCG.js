"use client";
import { WidthRatchet } from './chunk-OK2ON3ZC.js';
import { watchSizes } from './chunk-2MWQTAVG.js';
import { cn } from './chunk-QPQLRDFA.js';
import { createContext, useContext, useRef, useLayoutEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

var Hugged = /* @__PURE__ */ createContext(false);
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
    const unwatch = watchSizes([content], (entries) => {
      const now = performance.now();
      const size = entries[entries.length - 1]?.borderBoxSize?.[0]?.inlineSize ?? content.getBoundingClientRect().width;
      apply(ratchet.observe(Math.ceil(size * 4) / 4, now));
      arm(now);
    });
    return () => {
      unwatch();
      if (timer != null) clearTimeout(timer);
    };
  }, [holdMs, nested]);
  return /* @__PURE__ */ jsx("span", { ref: outer, "data-yunui": "hug-width", className: cn("inline-block overflow-x-clip", align === "right" && "text-right", className), children: /* @__PURE__ */ jsx("span", { ref: inner, "data-hug-natural": "", className: "inline-block whitespace-nowrap", children: /* @__PURE__ */ jsx(Hugged.Provider, { value: true, children }) }) });
}

export { HugWidth };
//# sourceMappingURL=chunk-L4TL4FCG.js.map
//# sourceMappingURL=chunk-L4TL4FCG.js.map