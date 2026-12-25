"use client";
import { monotonePath } from './chunk-5MQ6WTHQ.js';
import { thinRun } from './chunk-47BHZ46V.js';
import { TONE_VAR, ChartTooltip, consumeKey } from './chunk-I2OWC2QF.js';
import { useSteady } from './chunk-MT72N2YG.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useId, useState, useMemo } from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

function Sparkline({
  data,
  width = 100,
  height = 28,
  tone = "accent",
  color,
  strokeWidth = 1.25,
  area = false,
  min,
  max,
  label,
  className,
  ...props
}) {
  const gradientId = useId();
  const stroke = color ?? TONE_VAR[tone];
  if (!Array.isArray(data) || data.length < 2) {
    return /* @__PURE__ */ jsx("svg", { width, height, className, "aria-hidden": true, ...props });
  }
  const dataMin = Math.min(...data);
  const lo = min ?? (dataMin >= 0 ? 0 : dataMin);
  const hi = max ?? Math.max(...data);
  const span = hi - lo || 1;
  const stepX = width / (data.length - 1);
  const pad = strokeWidth;
  const usableH = height - pad * 2;
  const points = data.map((v, i) => {
    const x = i * stepX;
    const y = pad + usableH - (v - lo) / span * usableH;
    return [x, y];
  });
  const line = monotonePath(thinRun(points.map(([x, y]) => ({ x, y })), width));
  const areaPath = `${line} L${width} ${height} L0 ${height} Z`;
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      viewBox: `0 0 ${width} ${height}`,
      width,
      height,
      preserveAspectRatio: "none",
      className: cn("overflow-visible", className),
      role: label ? "img" : void 0,
      "aria-label": label,
      ...props,
      children: [
        area && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1", children: [
            /* @__PURE__ */ jsx("stop", { offset: "0%", stopColor: stroke, stopOpacity: 0.08 }),
            /* @__PURE__ */ jsx("stop", { offset: "100%", stopColor: stroke, stopOpacity: 0 })
          ] }) }),
          /* @__PURE__ */ jsx("path", { d: areaPath, fill: `url(#${gradientId})`, stroke: "none" })
        ] }),
        /* @__PURE__ */ jsx(
          "path",
          {
            d: line,
            fill: "none",
            stroke,
            strokeWidth,
            strokeLinecap: "round",
            strokeLinejoin: "round",
            vectorEffect: "non-scaling-stroke"
          }
        )
      ]
    }
  );
}
function SparklineTip({ readout, className, label, data, width = 100, height = 28, strokeWidth = 1.25, min, max, tone = "accent", color, ...rest }) {
  const [active, setActive] = useState(null);
  const ok = Array.isArray(data) && data.length >= 2;
  const lo = ok ? min ?? (Math.min(...data) >= 0 ? 0 : Math.min(...data)) : 0;
  const hi = ok ? max ?? Math.max(...data) : 1;
  const span = hi - lo || 1;
  const pad = strokeWidth;
  const stroke = color ?? TONE_VAR[tone];
  const at = (i) => ({ left: `${i / (data.length - 1) * 100}%`, top: `${(pad + (height - pad * 2) - (data[i] - lo) / span * (height - pad * 2)) / height * 100}%` });
  const attributes = useSteady(rest);
  const line = useMemo(
    () => /* @__PURE__ */ jsx(Sparkline, { data, width, height, strokeWidth, min, max, tone, color, ...attributes, label, className: "h-full w-full" }),
    [data, width, height, strokeWidth, min, max, tone, color, label, attributes]
  );
  const pick = (clientX, el) => {
    const r = el.getBoundingClientRect();
    return Math.min(data.length - 1, Math.max(0, Math.round((clientX - r.left) / (r.width || 1) * (data.length - 1))));
  };
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: cn("relative rounded-md focus-ring", className),
      role: label ? "group" : void 0,
      "aria-label": label,
      "data-yunui": "sparkline-tip",
      tabIndex: ok ? 0 : void 0,
      onPointerMove: (e) => ok && setActive(pick(e.clientX, e.currentTarget)),
      onPointerLeave: () => setActive(null),
      onBlur: () => setActive(null),
      onKeyDown: (e) => {
        if (!ok) return;
        const cur = active ?? data.length;
        if (e.key === "ArrowLeft") setActive(Math.max(0, cur - 1));
        else if (e.key === "ArrowRight") setActive(Math.min(data.length - 1, cur + 1));
        else if (e.key === "Escape" && active != null) {
          consumeKey(e);
          setActive(null);
          return;
        } else return;
        e.preventDefault();
      },
      children: [
        line,
        ok && active != null && /* @__PURE__ */ jsx(
          "span",
          {
            "aria-hidden": true,
            style: { position: "absolute", width: 8, height: 8, marginLeft: -4, marginTop: -4, borderRadius: 4, background: stroke, boxShadow: "0 0 0 2px var(--chart-surface, var(--bg-card, #fff))", pointerEvents: "none", ...at(active) }
          }
        ),
        /* @__PURE__ */ jsx("span", { "aria-live": "polite", children: ok && active != null && // left and translate by the same share, so it stays inside the box at both ends
        /* @__PURE__ */ jsx(
          ChartTooltip,
          {
            rows: [{ key: "v", value: readout(data[active], active) }],
            className: "bottom-full mb-1 whitespace-nowrap",
            style: { left: at(active).left, transform: `translateX(-${at(active).left})` }
          }
        ) })
      ]
    }
  );
}

export { Sparkline, SparklineTip };
//# sourceMappingURL=chunk-5RPNPJDV.js.map
//# sourceMappingURL=chunk-5RPNPJDV.js.map