"use client";
import { useOffScreen } from './chunk-LELREKYN.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useMemo } from 'react';
import { jsx, jsxs } from 'react/jsx-runtime';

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
function Squares({ squares, side, cell, gap }) {
  const ref = useRef(null);
  const working = squares.some((square) => square.beat !== void 0);
  const moving = !useOffScreen(ref, working) && working;
  return /* @__PURE__ */ jsx("span", { ref, "data-cells": side, className: "grid", style: { gap, gridTemplateColumns: `repeat(${side}, ${cell}px)` }, children: squares.map(({ ink, color, beat }, i) => {
    const lit = moving && beat !== void 0;
    return /* @__PURE__ */ jsx(
      "span",
      {
        "data-off": ink === 1 ? void 0 : "",
        className: cn("bg-current transition-[color,opacity] duration-(--dur-slow) motion-reduce:transition-none", lit && "yunui-pixel-cell motion-reduce:opacity-(--ink)!"),
        style: {
          width: cell,
          height: cell,
          borderRadius: Math.max(1, Math.round(cell * 0.25)),
          color,
          opacity: lit ? void 0 : ink,
          ...lit ? { "--ink": ink === 1 ? 1 : 0.5, "--yunui-pixel-dur": "1400ms", "--yunui-pixel-delay": `${beat}ms` } : void 0
        }
      },
      i
    );
  }) });
}
function fitSquares(size, side, part = 0.68) {
  const gap = Math.max(1, Math.round(size * 0.108 / side));
  return { gap, cell: Math.max(2, Math.floor((size * part - (side - 1) * gap) / side)) };
}
var LIGHT = { 25: 0.65, 70: 0.74, 115: 0.76, 160: 0.68, 205: 0.68, 250: 0.63, 295: 0.63, 340: 0.66 };
var colouredBy = (hue, again = 0) => `oklch(${((LIGHT[hue] ?? 0.66) - (again > 1 ? 0.16 : 0)).toFixed(2)} 0.155 ${(hue + again % 2 * 22) % 360})`;
var SHARES = {
  1: [0, 0, 0, 0, 0, 0, 0, 0, 0],
  2: [0, 0, -1, 0, -1, 1, -1, 1, 1],
  3: [0, 0, -1, -1, 1, 1, 2, 2, -1],
  4: [0, 0, 1, 2, -1, 1, 2, 3, 3],
  5: [0, -1, 1, -1, 2, -1, 3, -1, 4],
  6: [0, 1, 2, -1, -1, -1, 3, 4, 5],
  7: [0, -1, 1, 2, 3, 4, 5, -1, 6],
  8: [0, 1, 2, 3, -1, 4, 5, 6, 7],
  9: [0, 1, 2, 3, 4, 5, 6, 7, 8]
};
var NOBODY = 0.12;
var inwards = (side) => {
  const middle = (side - 1) / 2;
  return Array.from({ length: side * side }, (_, at) => ({ at, x: at % side - middle, y: Math.floor(at / side) - middle })).map(({ at, x, y }) => ({ at, ring: Math.max(Math.abs(x), Math.abs(y)), turn: Math.atan2(y, x) })).sort((a, b) => b.ring - a.ring || a.turn - b.turn).map(({ at }) => at);
};
var PLACES = { 3: /* @__PURE__ */ inwards(3), 4: /* @__PURE__ */ inwards(4), 5: /* @__PURE__ */ inwards(5) };
function hueOf(color) {
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color ?? "");
  if (hex) {
    const [r, g, b] = hex.slice(1).map((part) => parseInt(part, 16));
    return (Math.atan2(Math.sqrt(3) * (g - b), 2 * r - g - b) * 180 / Math.PI + 360) % 360;
  }
  const angle = /^oklch\([^ ]+ [^ ]+ ([\d.]+)|^hsla?\(([\d.]+)/.exec(color ?? "");
  return angle ? Number(angle[1] ?? angle[2]) : void 0;
}
function sharedMark(members, widest = 5, taken) {
  const seen = new Map(taken === void 0 ? [] : [[taken, 1]]);
  const all = members.map(({ color, hue, working }) => {
    const again = seen.get(hue) ?? 0;
    if (!color) seen.set(hue, again + 1);
    return { color: color ?? colouredBy(hue, again), at: hueOf(color) ?? hue + again % 2 * 22, working };
  });
  let turn = 0;
  const beats = new Map(all.filter((one) => one.working).map((one) => [one, turn++ * 180]));
  const square = (one, k) => ({ ink: 1, color: one.color, beat: one.working ? beats.get(one) + k * 60 : void 0 });
  const shares = SHARES[all.length];
  if (shares) {
    const own = all.map(() => 0);
    return { side: 3, squares: shares.map((who) => who < 0 ? { ink: NOBODY } : square(all[who], own[who]++)) };
  }
  const side = Math.min(widest, all.length <= 16 ? 4 : 5);
  const places = PLACES[side];
  const ordered = [...all].sort((a, b) => a.at - b.at);
  const squares = [];
  places.forEach((at, k) => {
    squares[at] = square(ordered[Math.floor(k * ordered.length / places.length)], 0);
  });
  return { side, squares };
}
function AgentHandoff({ from, to, active = false, size = 36, label, className }) {
  const squares = useMemo(() => {
    const [a, b] = [from, to].map((agent) => agent.color ?? colouredBy(mark(agent.id).hue));
    const other = !to.color && !from.color && a === b ? colouredBy(mark(to.id).hue, 1) : b;
    return Array.from({ length: 9 }, (_, i) => {
      const column = i % 3;
      return column === 1 ? { ink: active ? 0.35 : NOBODY, color: active ? other : void 0, beat: active ? Math.floor(i / 3) * 160 : void 0 } : { ink: 1, color: column ? other : a };
    });
  }, [from.id, from.color, to.id, to.color, active]);
  if (size < 28) {
    const [a, b] = [squares[0].color, squares[2].color];
    const wide = Math.round(size * 0.3);
    const block = { width: wide, height: Math.round(size * 0.6), borderRadius: Math.max(1, Math.round(wide * 0.3)) };
    return /* @__PURE__ */ jsxs("span", { "data-yunui": "agent-handoff", "data-size": "small", role: label ? "img" : void 0, "aria-label": label, "aria-hidden": label ? void 0 : true, className: cn("inline-flex shrink-0 items-center justify-between align-middle text-muted-foreground", className), style: { width: size, height: size }, children: [
      /* @__PURE__ */ jsx("span", { style: { ...block, background: a } }),
      /* @__PURE__ */ jsx("svg", { viewBox: "0 0 4 8", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: cn("rtl:-scale-x-100", active && "motion-safe:animate-pulse"), style: { width: size * 0.2, height: size * 0.4, color: active ? b : void 0 }, children: /* @__PURE__ */ jsx("path", { d: "M1 1l2.2 3L1 7" }) }),
      /* @__PURE__ */ jsx("span", { style: { ...block, background: b } })
    ] });
  }
  return /* @__PURE__ */ jsx(Ground, { name: "agent-handoff", size, label, className, children: /* @__PURE__ */ jsx(Squares, { squares, side: 3, ...fitSquares(size, 3) }) });
}
function AgentActivity({ days, color, size = 36, label, className }) {
  const side = days.length <= 9 ? 3 : days.length <= 16 ? 4 : 5;
  const shown = days.slice(-side * side);
  const squares = Array.from({ length: side * side }, (_, i) => {
    const day = shown[i - (side * side - shown.length)];
    return { ink: day === void 0 || day <= 0 ? NOBODY : [0.35, 0.65, 1][Math.min(2, Math.floor(day * 3))], color };
  });
  return /* @__PURE__ */ jsx(Ground, { name: "agent-activity", size, label, className, children: /* @__PURE__ */ jsx(Squares, { squares, side, ...fitSquares(size, side) }) });
}
function Ground({ name, size, label, className, children }) {
  return /* @__PURE__ */ jsx("span", { "data-yunui": name, role: label ? "img" : void 0, "aria-label": label, "aria-hidden": label ? void 0 : true, className: cn("inline-flex shrink-0 items-center justify-center bg-tile align-middle text-foreground", className), style: { width: size, height: size, borderRadius: Math.round(size * 0.25) }, children });
}

export { AgentActivity, AgentHandoff, FAINT, Squares, colouredBy, fitSquares, mark, sharedMark };
//# sourceMappingURL=chunk-553ENBTT.js.map
//# sourceMappingURL=chunk-553ENBTT.js.map