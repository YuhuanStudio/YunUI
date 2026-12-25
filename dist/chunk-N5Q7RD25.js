"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useMemo, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function random(seed) {
  let a = 2166136261;
  for (let i = 0; i < seed.length; i++) a = Math.imul(a ^ seed.charCodeAt(i), 16777619);
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var INKS = [1, 0.82, 0.64, 0.48, 0.34, 0.24, 0.16, 0.1, 0.1];
function inks(seed) {
  const next = random(seed);
  const order = [...INKS];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { order, hue: Math.floor(next() * 360) };
}
function AgentAvatar({ seed, size = 28, tone = "ink", state = "idle", label, className }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);
  const working = state === "working";
  const { order, hue } = useMemo(() => inks(seed), [seed]);
  useEffect(() => {
    const element = ref.current;
    if (!working || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [working]);
  const cell = Math.max(3, Math.round(size * 0.17));
  const gap = Math.max(1, Math.round(size * 0.045));
  const dot = Math.max(6, Math.min(16, Math.round(size * 0.24)));
  return /* @__PURE__ */ jsxs(
    "span",
    {
      ref,
      "data-yunui": "agent-avatar",
      "data-state": state,
      "data-tone": tone,
      role: label ? "img" : void 0,
      "aria-label": label,
      "aria-hidden": label ? void 0 : true,
      className: cn("relative inline-flex shrink-0 items-center justify-center bg-tile align-middle text-foreground", size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 44 ? "rounded-xl" : "rounded-2xl", className),
      style: { width: size, height: size, ...tone === "color" ? { color: `oklch(0.62 0.17 ${hue})` } : void 0 },
      children: [
        /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-cells": true, className: "grid grid-cols-3", style: { gap }, children: order.map((ink, i) => /* @__PURE__ */ jsx(
          "span",
          {
            className: cn("bg-current", working && visible && "yunui-pixel-cell"),
            style: {
              width: cell,
              height: cell,
              borderRadius: Math.max(1, Math.round(cell * 0.25)),
              opacity: working && visible ? void 0 : ink,
              ["--yunui-pixel-dur"]: "1400ms",
              ["--yunui-pixel-delay"]: `${Math.round((1 - ink) * 900)}ms`
            }
          },
          i
        )) }),
        state === "waiting" ? /* @__PURE__ */ jsx("span", { "data-dot": true, className: "absolute -right-0.5 -top-0.5 rounded-full border-2 border-card bg-(--warning)", style: { width: dot, height: dot } }) : null
      ]
    }
  );
}

export { AgentAvatar };
//# sourceMappingURL=chunk-N5Q7RD25.js.map
//# sourceMappingURL=chunk-N5Q7RD25.js.map