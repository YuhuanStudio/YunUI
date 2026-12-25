"use client";
import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

// src/primitives/animated-number.tsx
function shouldSpring(lastChangeAt, now, settleMs) {
  return lastChangeAt === null || now - lastChangeAt >= settleMs;
}
function format(value, decimals, suffix, prefix, fixed, group) {
  const rounded = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
  const [int = "", dec] = (fixed ? rounded : Number(rounded).toString()).split(".");
  const whole = group ? int.replace(/\B(?=(\d{3})+$)/g, ",") : int;
  return prefix + whole + (dec === void 0 ? "" : `.${dec}`) + suffix;
}
function AnimatedNumber({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  fixed = false,
  group = true,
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
  const lastChangeAt = useRef(null);
  const current = useRef(skip ? value : 0);
  const node = useRef(null);
  const [initial] = useState(() => format(current.current, decimals, suffix, prefix, fixed, group));
  useLayoutEffect(() => {
    const draw = (v) => {
      current.current = v;
      if (node.current) node.current.textContent = format(v, decimals, suffix, prefix, fixed, group);
    };
    const now = Date.now();
    const animate = !skip && current.current !== value && shouldSpring(lastChangeAt.current, now, settleMs);
    lastChangeAt.current = now;
    if (!animate) {
      draw(value);
      return;
    }
    const from = current.current;
    draw(from);
    const start = performance.now();
    const duration = 900;
    let raf = 0;
    const tick = (t) => {
      const k = Math.min(1, Math.max(0, (t - start) / duration));
      draw(from + (value - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, skip, settleMs, decimals, suffix, prefix, fixed, group]);
  return /* @__PURE__ */ jsx("span", { ref: node, className: "yunui-num", children: initial });
}

export { AnimatedNumber, shouldSpring };
//# sourceMappingURL=chunk-YL5QLYI4.js.map
//# sourceMappingURL=chunk-YL5QLYI4.js.map