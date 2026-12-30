"use client";
import { createOrb } from './chunk-33BLFWZG.js';
import { audioLevel } from './chunk-2TCTYQFS.js';
import { cn } from './chunk-QPQLRDFA.js';
import { forwardRef, useRef, useEffect, useImperativeHandle } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

var ORB_LABELS = {
  connecting: "Connecting",
  idle: "Ready",
  listening: "Listening",
  hearing: "Hearing you",
  thinking: "Thinking",
  searching: "Searching",
  working: "Working",
  speaking: "Speaking",
  asking: "Waiting for you",
  muted: "Muted",
  offline: "Reconnecting",
  error: "Not connected",
  ended: "Ended"
};
var PRISM = /* @__PURE__ */ [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `--orb-${n}`);
var both = (level) => typeof level === "object" && ("hearing" in level || "speaking" in level);
function useLevel(level, wanted) {
  const read = useRef(() => 0);
  const source = typeof level === "function" ? null : level;
  if (typeof level === "function") read.current = level;
  useEffect(() => {
    if (!source || !wanted) return;
    const reader = audioLevel(source);
    read.current = reader.read;
    return () => {
      read.current = () => 0;
      reader.stop();
    };
  }, [source, wanted]);
  return read;
}
var AgentOrb = /* @__PURE__ */ forwardRef(function AgentOrb2({ state, level, seed, size = 200, tone = "prism", progress, move, moves, hold, across, paint, aware, onPress, label, labels, disabled, className, style, children }, ref) {
  const canvas = useRef(null);
  const engine = useRef(null);
  const sides = level && both(level) ? level : { hearing: level, speaking: level };
  const hearing = useLevel(sides.hearing, state === "hearing");
  const speaking = useLevel(sides.speaking, state === "speaking");
  const prism = useRef({ colors: [], at: -Infinity });
  const latest = useRef({ state, tone });
  latest.current = { state, seed, progress, move, moves, hold, across, paint, aware, tone };
  const early = useRef([]);
  useEffect(() => {
    const node = canvas.current;
    const orb = createOrb(node, () => {
      const { tone: now, ...reading } = latest.current;
      let colors = typeof now === "object" ? now : void 0;
      if (now === "prism") {
        const time = performance.now();
        if (time - prism.current.at > 250) {
          const css = getComputedStyle(node);
          prism.current = { at: time, colors: PRISM.map((name2) => css.getPropertyValue(name2).trim()).filter(Boolean) };
        }
        colors = prism.current.colors;
      }
      return { ...reading, colors, level: reading.state === "hearing" ? hearing.current() : reading.state === "speaking" ? speaking.current() : 0 };
    });
    engine.current = orb;
    early.current.splice(0).forEach((ask) => ask(orb));
    return () => {
      engine.current = null;
      orb.stop();
    };
  }, [hearing, speaking]);
  useImperativeHandle(ref, () => {
    const later = (ask) => {
      if (engine.current) ask(engine.current);
      else early.current.push(ask);
    };
    const layer = (ask) => {
      let away;
      let gone = false;
      later((orb) => {
        if (!gone) away = ask(orb);
      });
      return () => {
        gone = true;
        away?.();
      };
    };
    return {
      grid: () => engine.current?.grid() ?? { across: 0, cells: [] },
      cellAt: (column, row) => engine.current?.cellAt(column, row),
      cellFrom: (x, y) => engine.current?.cellFrom(x, y),
      lights: () => engine.current?.lights() ?? new Float32Array(),
      set: (column, row, pixel) => later((orb) => orb.set(column, row, pixel)),
      paint: (draw) => layer((orb) => orb.paint(draw)),
      show: (picture, options) => layer((orb) => orb.show(picture, options)),
      clear: () => later((orb) => orb.clear()),
      moment: (name2) => later((orb) => orb.moment(name2)),
      move: () => engine.current?.move()
    };
  }, []);
  const name = label ?? labels?.[state] ?? ORB_LABELS[state];
  const shared = {
    "data-yunui": "agent-orb",
    "data-state": state,
    style: { width: size, height: size, ...style },
    className: cn("yunui-orb relative block shrink-0 rounded-full", tone === "brand" ? "text-(--brand-ink)" : "text-foreground", className)
  };
  const inside = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("canvas", { ref: canvas, "aria-hidden": "true", className: "block size-full" }),
    children != null && /* @__PURE__ */ jsx("span", { className: "absolute inset-0 flex items-center justify-center", children })
  ] });
  return onPress ? /* @__PURE__ */ jsx("button", { type: "button", "aria-label": name, disabled, onClick: onPress, ...shared, className: cn(shared.className, "cursor-pointer touch-manipulation focus-ring transition-transform duration-(--dur-fast) active:scale-[0.985] disabled:cursor-default disabled:opacity-50 motion-reduce:transition-none"), children: inside }) : /* @__PURE__ */ jsx("span", { role: "img", "aria-label": name, ...shared, children: inside });
});

export { AgentOrb, ORB_LABELS };
//# sourceMappingURL=chunk-PMAGBO7T.js.map
//# sourceMappingURL=chunk-PMAGBO7T.js.map