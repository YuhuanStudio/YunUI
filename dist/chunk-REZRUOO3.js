"use client";
import { useState, useEffect, useRef } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/animated-number.tsx
function shouldSpring(lastChangeAt, now, settleMs) {
  return lastChangeAt === null || now - lastChangeAt >= settleMs;
}
function format(value, decimals, suffix) {
  const numStr = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  return Number(numStr).toString() + suffix;
}
function AnimatedNumber({
  value,
  suffix = "",
  decimals = 0,
  immediate,
  settleMs = 5e3
}) {
  const [autoImmediate, setAutoImmediate] = useState(() => {
    const env = globalThis.process;
    return env?.env?.NODE_ENV === "test";
  });
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAutoImmediate((was) => was || mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const skip = immediate ?? autoImmediate;
  const [shownValue, setShownValue] = useState(() => skip ? value : 0);
  const lastChangeAt = useRef(null);
  const current = useRef(skip ? value : 0);
  useEffect(() => {
    const now = Date.now();
    const animate = !skip && shouldSpring(lastChangeAt.current, now, settleMs);
    lastChangeAt.current = now;
    if (!animate) {
      current.current = value;
      setShownValue(value);
      return;
    }
    const from = current.current;
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      current.current = from + (value - from) * eased;
      setShownValue(current.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, skip, settleMs]);
  return /* @__PURE__ */ jsx("span", { className: "yunui-num", children: skip ? format(value, decimals, suffix) : format(shownValue, decimals, suffix) });
}

export { AnimatedNumber, shouldSpring };
//# sourceMappingURL=chunk-REZRUOO3.js.map
//# sourceMappingURL=chunk-REZRUOO3.js.map