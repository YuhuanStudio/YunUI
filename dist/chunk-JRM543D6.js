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
var PAIRS = [[0, 8], [2, 6], [1, 7], [3, 5]];
var FAINT = 0.1;
var HALF = 0.42;
var SHAPES = /* @__PURE__ */ [0, 1].flatMap((corner) => Array.from({ length: 8 }, (_, n) => n).flatMap((n) => {
  const full = [corner === 0, corner === 1, Boolean(n & 1), Boolean(n & 2)];
  const middle = Boolean(n & 4);
  if (n === 0) return [];
  const draw = (half) => {
    const ink = Array(9).fill(FAINT);
    PAIRS.forEach((pair, k) => pair.forEach((at) => {
      ink[at] = full[k] ? 1 : k === half ? HALF : FAINT;
    }));
    ink[4] = middle ? 1 : FAINT;
    return ink;
  };
  return [draw(-1), ...[2, 3].filter((k) => !full[k]).map(draw)];
}));
var HUES = [25, 70, 115, 160, 205, 250, 295, 340];
function mark(seed) {
  const next = random(seed);
  return { cells: SHAPES[Math.floor(next() * SHAPES.length)], hue: HUES[Math.floor(next() * HUES.length)] };
}
function AgentAvatar({ seed, size = 28, tone = "ink", state = "idle", label, className }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(true);
  const working = state === "working";
  const { cells, hue } = useMemo(() => mark(seed), [seed]);
  useEffect(() => {
    const element = ref.current;
    if (!working || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, [working]);
  const cell = size <= 20 ? 4 : Math.round(size * 0.19);
  const gap = Math.max(1, Math.round(size * 0.04));
  const dot = Math.max(7, Math.min(16, Math.round(size * 0.26)));
  const at = Math.round(dot * 0.3);
  const waiting = state === "waiting";
  const cut = waiting ? `radial-gradient(circle at ${size - at}px ${at}px, transparent ${dot / 2 + 1.5}px, #000 ${dot / 2 + 2}px)` : void 0;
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
      className: cn("relative inline-flex shrink-0 align-middle text-foreground", className),
      style: { width: size, height: size, ...tone === "color" ? { color: `oklch(0.62 0.14 ${hue})` } : void 0 },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": "true",
            className: cn("flex size-full items-center justify-center bg-tile", size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 44 ? "rounded-xl" : "rounded-2xl"),
            style: cut ? { maskImage: cut, WebkitMaskImage: cut } : void 0,
            children: /* @__PURE__ */ jsx("span", { "data-cells": true, className: "grid grid-cols-3", style: { gap }, children: cells.map((ink, i) => /* @__PURE__ */ jsx(
              "span",
              {
                "data-off": ink === 1 ? void 0 : "",
                className: cn("bg-current", working && visible && "yunui-pixel-cell motion-reduce:opacity-(--ink)!"),
                style: {
                  width: cell,
                  height: cell,
                  borderRadius: Math.max(1, Math.round(cell * 0.25)),
                  opacity: working && visible ? void 0 : ink,
                  ["--ink"]: ink,
                  ["--yunui-pixel-dur"]: "1400ms",
                  ["--yunui-pixel-delay"]: `${i * 100}ms`
                }
              },
              i
            )) })
          }
        ),
        waiting ? /* @__PURE__ */ jsx("span", { "data-dot": true, className: "absolute rounded-full bg-(--warning)", style: { width: dot, height: dot, right: at - dot / 2, top: at - dot / 2 } }) : null
      ]
    }
  );
}

export { AgentAvatar };
//# sourceMappingURL=chunk-JRM543D6.js.map
//# sourceMappingURL=chunk-JRM543D6.js.map