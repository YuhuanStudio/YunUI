"use client";
import { sparkGeometry, slide } from './chunk-N46KS6CT.js';
import { reducedMotion, onScreen, ticker } from './chunk-OCJQC4E6.js';
import { TONE_VAR } from './chunk-3MQJPDC4.js';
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
    const stop = () => {
      off?.();
      off = null;
    };
    const run = () => {
      off ??= ticker.subscribe((now) => {
        const shift = slide(now - born, pxPerMs);
        place(shift);
        if (-shift > width) stop();
      });
    };
    run();
    const unwatch = g.current?.ownerSVGElement ? onScreen(g.current.ownerSVGElement, (visible) => visible ? run() : stop()) : void 0;
    return () => {
      stop();
      unwatch?.();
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
//# sourceMappingURL=chunk-RQ6F6E6U.js.map
//# sourceMappingURL=chunk-RQ6F6E6U.js.map