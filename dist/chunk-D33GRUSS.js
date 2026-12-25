"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect } from 'react';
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
function bubbles(seed, tone) {
  const next = random(seed);
  const between = (min, max) => Math.round(min + next() * (max - min));
  const hue = between(0, 359);
  return [[18, 18], [62, 20], [20, 62], [58, 60]].map(([x, y], i) => {
    const ink = tone === "color" ? `oklch(${between(62, 80)}% 0.16 ${(hue + i * between(25, 70)) % 360})` : `color-mix(in srgb, currentColor ${between(22, 78)}%, transparent)`;
    const radius = between(18, 36);
    return `radial-gradient(circle at ${x + between(0, 22)}% ${y + between(0, 22)}%, ${ink} 0 ${radius - 8}%, transparent ${radius + 6}%)`;
  }).join(", ");
}
function AgentAvatar({ seed, size = 28, tone = "ink", state = "idle", label, className }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);
  const working = state === "working";
  useEffect(() => {
    const element = ref.current;
    if (!working || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [working]);
  const dot = Math.max(6, Math.min(16, Math.round(size * 0.24)));
  const bubbleStyle = { backgroundImage: bubbles(seed, tone), animationPlayState: visible ? "running" : "paused" };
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
      className: cn("relative inline-block shrink-0 align-middle text-foreground", className),
      style: { width: size, height: size },
      children: [
        /* @__PURE__ */ jsxs("span", { className: "absolute inset-0 overflow-hidden rounded-full border border-border bg-muted", children: [
          /* @__PURE__ */ jsx("span", { "data-bubbles": true, className: cn("absolute -inset-[12%]", working && "motion-safe:animate-[spin_7s_linear_infinite]"), style: bubbleStyle }),
          /* @__PURE__ */ jsx("span", { className: "absolute inset-0 rounded-full", style: { backgroundImage: "radial-gradient(circle at 34% 26%, color-mix(in srgb, var(--bg-card) 75%, transparent) 0 6%, transparent 32%)" } })
        ] }),
        state === "waiting" ? /* @__PURE__ */ jsx("span", { "data-dot": true, className: "absolute -right-px -top-px rounded-full border-2 border-card bg-(--warning)", style: { width: dot, height: dot } }) : null
      ]
    }
  );
}

export { AgentAvatar };
//# sourceMappingURL=chunk-D33GRUSS.js.map
//# sourceMappingURL=chunk-D33GRUSS.js.map