"use client";
import { onScreen, ticker } from './chunk-O243TGN6.js';
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var BAR = 2;
var GAP = 2;
var HEIGHT = 32;
var INK = "text-[var(--fill-ink,var(--text-primary))]";
function barPath(peaks, count, offset = 0) {
  let d = "";
  for (let i = 0; i < count; i += 1) {
    const from = Math.floor(i * peaks.length / count);
    const to = Math.max(from + 1, Math.floor((i + 1) * peaks.length / count));
    let peak = 0;
    for (let at = from; at < to; at += 1) peak = Math.max(peak, peaks[at] ?? 0);
    const half = Math.max(0.01, Math.min(1, peak) * (HEIGHT - 4) / 2);
    d += `M${offset + i * (BAR + GAP) + BAR / 2} ${(HEIGHT / 2 - half).toFixed(2)}v${(2 * half).toFixed(2)}`;
  }
  return d;
}
function meter(stream) {
  if (typeof AudioContext === "undefined") return { read: () => 0, stop: () => {
  } };
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  return {
    read: () => {
      if (context.state === "suspended") void context.resume();
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
      return Math.min(1, Math.sqrt(Math.sqrt(sum / samples.length)) * 1.4 - 0.1);
    },
    stop: () => void context.close()
  };
}
function Waveform({ peaks, progress = 0, onSeek, live, label, valueText, step = 0.05, className }) {
  const box = useRef(null);
  const rest = useRef(null);
  const played = useRef(null);
  const width = useRef(0);
  const source = useRef(peaks);
  source.current = peaks;
  const recording = !!live;
  const seeks = !recording && !!onSeek;
  const draw = useRef(() => {
  });
  draw.current = () => {
    const count = Math.max(0, Math.floor((width.current + GAP) / (BAR + GAP)));
    const d = count ? barPath(source.current?.length ? source.current : [0], count) : "";
    rest.current?.setAttribute("d", d);
    played.current?.setAttribute("d", d);
  };
  useIsomorphicLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      width.current = el.clientWidth;
      if (!recording) draw.current();
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [recording]);
  useIsomorphicLayoutEffect(() => {
    if (!recording) draw.current();
  }, [peaks, recording]);
  const level = useRef(live);
  level.current = live;
  const stream = typeof live === "function" ? null : live;
  useEffect(() => {
    if (!recording) return;
    const metered = stream ? meter(stream) : null;
    const levels = [];
    let last = -Infinity;
    let seen = true;
    const unwatch = onScreen(box.current, (now) => {
      seen = now;
    });
    const unsubscribe = ticker.subscribe((now) => {
      if (now - last < 50) return;
      last = now;
      const count = Math.max(1, Math.floor((width.current + GAP) / (BAR + GAP)));
      levels.push(metered ? metered.read() : level.current());
      if (levels.length > count) levels.splice(0, levels.length - count);
      if (seen) rest.current?.setAttribute("d", barPath(levels, levels.length, (count - levels.length) * (BAR + GAP)));
    });
    played.current?.setAttribute("d", "");
    return () => {
      unsubscribe();
      unwatch();
      metered?.stop();
    };
  }, [recording, stream]);
  const at = Math.min(1, Math.max(0, progress || 0));
  const seekTo = (fraction) => onSeek?.(Math.min(1, Math.max(0, fraction)));
  const point = (event) => {
    const bounds = box.current.getBoundingClientRect();
    if (bounds.width) seekTo((event.clientX - bounds.left) / bounds.width);
  };
  const onKeyDown = (event) => {
    const to = {
      ArrowRight: at + step,
      ArrowUp: at + step,
      ArrowLeft: at - step,
      ArrowDown: at - step,
      PageUp: at + 0.2,
      PageDown: at - 0.2,
      Home: 0,
      End: 1
    }[event.key];
    if (to === void 0) return;
    event.preventDefault();
    seekTo(to);
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      ref: box,
      "data-yunui": "waveform",
      dir: "ltr",
      role: seeks ? "slider" : "img",
      tabIndex: seeks ? 0 : void 0,
      "aria-label": label ?? (recording ? "Recording level" : "Seek"),
      "aria-valuemin": seeks ? 0 : void 0,
      "aria-valuemax": seeks ? 100 : void 0,
      "aria-valuenow": seeks ? Math.round(at * 100) : void 0,
      "aria-valuetext": seeks ? valueText?.(at) : void 0,
      onKeyDown: seeks ? onKeyDown : void 0,
      onPointerDown: seeks ? (event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        point(event);
      } : void 0,
      onPointerMove: seeks ? (event) => {
        if (event.currentTarget.hasPointerCapture?.(event.pointerId)) point(event);
      } : void 0,
      className: cn("relative h-8 min-w-0 rounded-md", seeks && "cursor-pointer touch-pan-y focus-ring", className),
      children: [
        ["rest", "played"].map((part) => /* @__PURE__ */ jsx(
          "svg",
          {
            "aria-hidden": "true",
            className: cn("absolute inset-x-0 top-1/2 h-8 w-full -translate-y-1/2", part === "rest" && !recording ? "text-faint" : INK),
            style: part === "played" ? { clipPath: `inset(0 ${(1 - at) * 100}% 0 0)` } : void 0,
            children: /* @__PURE__ */ jsx("path", { ref: part === "rest" ? rest : played, stroke: "currentColor", strokeWidth: BAR, strokeLinecap: "round", fill: "none" })
          },
          part
        )),
        seeks && /* @__PURE__ */ jsx("span", { "aria-hidden": true, "data-yunui": "waveform-handle", className: cn("pointer-events-none absolute -inset-y-0.5 w-1 rounded-full bg-current ring-2 ring-card", INK), style: { left: `calc(${at} * (100% - 4px))` } })
      ]
    }
  );
}

export { Waveform };
//# sourceMappingURL=chunk-BQ2OXAUJ.js.map
//# sourceMappingURL=chunk-BQ2OXAUJ.js.map