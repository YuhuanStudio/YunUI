"use client";
import { useOffScreen } from './chunk-Y2ZBFPJO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useMemo, useRef } from 'react';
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
var cellOf = (size) => size <= 20 ? 4 : Math.round(size * 0.19);
function Cells({ seed, size, tone, color, working }) {
  const ref = useRef(null);
  const { cells, hue } = useMemo(() => mark(seed), [seed]);
  const moving = !useOffScreen(ref, working) && working;
  const cell = cellOf(size);
  return /* @__PURE__ */ jsx("span", { ref, "data-cells": true, className: "grid grid-cols-3", style: { gap: Math.max(1, Math.round(size * 0.04)), ...inkOf(tone, color, hue) }, children: cells.map((ink, i) => /* @__PURE__ */ jsx(
    "span",
    {
      "data-off": ink === 1 ? void 0 : "",
      className: cn("bg-current", moving && "yunui-pixel-cell motion-reduce:opacity-(--ink)!"),
      style: {
        width: cell,
        height: cell,
        borderRadius: Math.max(1, Math.round(cell * 0.25)),
        opacity: moving ? void 0 : ink,
        ["--ink"]: ink,
        ["--yunui-pixel-dur"]: "1400ms",
        ["--yunui-pixel-delay"]: `${i * 100}ms`
      }
    },
    i
  )) });
}
var inkOf = (tone, color, hue) => color ? { color } : tone === "color" ? { color: `oklch(0.62 0.14 ${hue})` } : void 0;
function AgentAvatar({ seed, size = 28, tone = "ink", color, state = "idle", label, className }) {
  const hue = useMemo(() => mark(seed).hue, [seed]);
  const dot = Math.max(7, Math.min(16, Math.round(size * 0.26)));
  const at = Math.round(dot * 0.3);
  const waiting = state === "waiting";
  const cut = waiting ? `radial-gradient(circle at ${size - at}px ${at}px, transparent ${dot / 2 + 1.5}px, #000 ${dot / 2 + 2}px)` : void 0;
  return /* @__PURE__ */ jsxs(
    "span",
    {
      "data-yunui": "agent-avatar",
      "data-state": state,
      "data-tone": tone,
      role: label ? "img" : void 0,
      "aria-label": label,
      "aria-hidden": label ? void 0 : true,
      className: cn("relative inline-flex shrink-0 align-middle text-foreground", className),
      style: { width: size, height: size, ...inkOf(tone, color, hue) },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": "true",
            className: cn("flex size-full items-center justify-center bg-tile", size <= 20 ? "rounded-md" : size <= 36 ? "rounded-lg" : size <= 44 ? "rounded-xl" : "rounded-2xl"),
            style: cut ? { maskImage: cut, WebkitMaskImage: cut } : void 0,
            children: /* @__PURE__ */ jsx(Cells, { seed, size, tone, color, working: state === "working" })
          }
        ),
        waiting ? /* @__PURE__ */ jsx("span", { "data-dot": true, className: "absolute rounded-full bg-(--warning)", style: { width: dot, height: dot, right: at - dot / 2, top: at - dot / 2 } }) : null
      ]
    }
  );
}
function AgentAvatarGroup({ agents, size = 36, className }) {
  if (!agents.length) return null;
  if (agents.length === 1) {
    const [{ id, color, tone, state }] = agents;
    return /* @__PURE__ */ jsx(AgentAvatar, { seed: id, color, tone, state, size, className });
  }
  const large = size > 44;
  const shown = agents.slice(0, 4);
  const rows = shown.length === 2 ? [shown] : shown.length === 3 ? [shown.slice(0, 1), shown.slice(1)] : [shown.slice(0, 2), shown.slice(2)];
  const gap = large ? "gap-1.5" : "gap-0.5";
  return /* @__PURE__ */ jsx(
    "span",
    {
      "data-yunui": "agent-avatar-group",
      "aria-hidden": "true",
      className: cn("inline-flex shrink-0 flex-col items-center justify-center bg-tile align-middle text-foreground", large ? "rounded-2xl" : "rounded-lg", gap, className),
      style: { width: size, height: size },
      children: rows.map((row, i) => /* @__PURE__ */ jsx("span", { className: cn("flex", gap), children: row.map((agent) => /* @__PURE__ */ jsx(Cells, { seed: agent.id, size: large ? 32 : 16, tone: agent.tone ?? "ink", color: agent.color, working: agent.state === "working" }, agent.id)) }, i))
    }
  );
}

export { AgentAvatar, AgentAvatarGroup };
//# sourceMappingURL=chunk-QHWNBHWS.js.map
//# sourceMappingURL=chunk-QHWNBHWS.js.map