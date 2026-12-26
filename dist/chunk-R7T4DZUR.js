"use client";
import { sparkGeometry, slide } from './chunk-N46KS6CT.js';
import { TONE_VAR } from './chunk-L6KWX7NG.js';
import { reducedMotion, onScreen, ticker } from './chunk-O243TGN6.js';
import { useId, useRef, useMemo, useLayoutEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function LiveSparkline({ points, windowMs = 6e4, width = 160, height = 32, tone = "accent", area = false, max, label, className }) {
  const gid = useId();
  const g = useRef(null);
  const newest = points.length ? points[points.length - 1].t : 0;
  const geo = useMemo(
    () => sparkGeometry(points, windowMs, width, height, max),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [newest, points.length, windowMs, width, height, max]
  );
  const pxPerMs = geo?.pxPerMs ?? 0;
  useLayoutEffect(() => {
    if (!geo) return;
    const place = (shift) => {
      if (g.current) g.current.style.transform = `translateX(${(width + shift).toFixed(2)}px)`;
    };
    place(0);
    if (reducedMotion()) return;
    const born = performance.now() - Math.max(0, Date.now() - newest);
    let off = null;
    let sleeping;
    let drawn = 0;
    let step = 0.25;
    let shown = true;
    const stop = () => {
      off?.();
      off = null;
      clearTimeout(sleeping);
      sleeping = void 0;
    };
    const run = () => {
      if (off || sleeping !== void 0) return;
      off = ticker.subscribe((now) => {
        const shift = slide(now - born, pxPerMs);
        const done = -shift > width;
        if (done || Math.abs(shift - drawn) >= step) place(drawn = shift);
        if (done) stop();
        else if (step / pxPerMs > 50) {
          stop();
          sleeping = setTimeout(() => {
            sleeping = void 0;
            if (shown) run();
          }, step / pxPerMs - 16);
        }
      });
    };
    run();
    const svg = g.current?.ownerSVGElement;
    const resized = svg && typeof ResizeObserver !== "undefined" ? new ResizeObserver((entries) => {
      const drawnAt = entries[entries.length - 1]?.contentRect.width;
      if (drawnAt) step = 0.25 * width / drawnAt;
    }) : void 0;
    if (svg) resized?.observe(svg);
    const unwatch = svg ? onScreen(svg, (visible) => {
      shown = visible;
      if (visible) run();
      else stop();
    }) : void 0;
    return () => {
      stop();
      unwatch?.();
      resized?.disconnect();
    };
  }, [newest, geo, width, pxPerMs]);
  if (!geo) return null;
  const color = TONE_VAR[tone];
  return /* @__PURE__ */ jsxs("svg", { role: "img", "aria-label": label, viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: "none", className, "data-yunui": "live-sparkline", children: [
    area && /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: gid, x1: "0", y1: "0", x2: "0", y2: "1", children: [
      /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: color, stopOpacity: 0.08 }),
      /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: color, stopOpacity: 0 })
    ] }) }),
    /* @__PURE__ */ jsxs("g", { ref: g, children: [
      area && /* @__PURE__ */ jsx("path", { d: geo.area, fill: `url(#${gid})`, stroke: "none" }),
      /* @__PURE__ */ jsx("path", { d: geo.line, fill: "none", stroke: color, strokeWidth: 1.25, strokeLinejoin: "round", strokeLinecap: "round", vectorEffect: "non-scaling-stroke" }),
      /* @__PURE__ */ jsx("path", { d: geo.tail, fill: "none", stroke: color, strokeWidth: 1.25, strokeLinecap: "round", vectorEffect: "non-scaling-stroke" }, newest)
    ] })
  ] });
}

export { LiveSparkline };
//# sourceMappingURL=chunk-R7T4DZUR.js.map
//# sourceMappingURL=chunk-R7T4DZUR.js.map