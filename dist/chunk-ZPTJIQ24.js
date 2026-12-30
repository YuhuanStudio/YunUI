"use client";
import { BarModel } from './chunk-LD62N7KD.js';
import { TONE_VAR, trackClass } from './chunk-SOVSXFV5.js';
import { reducedMotion, ticker } from './chunk-W2SXYN5U.js';
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useLayoutEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var percent = (fraction) => `${Math.round(fraction * 100)}%`;
function LiveBar({ fixed = [], live, tone = "accent", resetKey, label, liveLabel, valueText, height = 8, legend, formatValue = percent, className }) {
  const fill = useRef(null);
  const model = useRef(null);
  const key = useRef(resetKey);
  const off = useRef(null);
  const offset = Math.min(1, fixed.reduce((a, f) => a + Math.max(0, f.fraction), 0));
  const room = Math.max(0, 1 - offset);
  const target = Math.min(room, Math.max(0, live));
  useLayoutEffect(() => {
    const paint = (frac) => {
      if (fill.current) fill.current.style.transform = `translateX(${(offset + frac - 1) * 100}%)`;
    };
    const stop = () => {
      off.current?.();
      off.current = null;
    };
    const now = performance.now();
    if (!model.current) model.current = new BarModel(target, now);
    const m = model.current;
    if (reducedMotion() || key.current !== resetKey) {
      key.current = resetKey;
      stop();
      m.reset(target, now);
      paint(target);
      return;
    }
    m.push(target, now);
    paint(m.frame(now));
    if (!off.current)
      off.current = ticker.subscribe((t) => {
        paint(Math.min(room, m.frame(t)));
        if (m.settled) stop();
      });
  }, [target, offset, resetKey, !legend]);
  useLayoutEffect(
    () => () => {
      off.current?.();
      off.current = null;
    },
    []
  );
  const filled = Math.round((offset + target) * 100);
  const tip = fixed.filter((f) => f.label && f.fraction > 0).map((f) => f.label).concat(liveLabel && target > 0 ? [liveLabel] : []).join(" \xB7 ");
  let at = 0;
  const bar = /* @__PURE__ */ jsxs(
    "div",
    {
      role: "progressbar",
      "aria-label": label,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": filled,
      "aria-valuetext": valueText,
      title: tip || valueText,
      "data-yunui": "live-bar",
      className: cn("relative w-full overflow-hidden rounded-full", trackClass, !legend && className),
      style: { height },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            ref: fill,
            "data-tone": tone,
            className: "absolute inset-0 rounded-full will-change-transform",
            style: { backgroundColor: TONE_VAR[tone], transform: "translateX(-100%)" }
          }
        ),
        fixed.map((f, i) => {
          const w = Math.min(1 - at, Math.max(0, f.fraction));
          const left = at;
          at += w;
          return w > 0 ? /* @__PURE__ */ jsx(
            "span",
            {
              "data-tone": f.tone ?? "neutral",
              className: "absolute inset-y-0 left-0 w-full origin-left",
              style: { backgroundColor: TONE_VAR[f.tone ?? "neutral"], transform: `translateX(${left * 100}%) scaleX(${w})` }
            },
            i
          ) : null;
        })
      ]
    }
  );
  if (!legend) return bar;
  const parts = fixed.filter((f) => f.label && f.fraction > 0).map((f) => ({ name: f.label, tone: f.tone ?? "neutral", share: Math.min(1, f.fraction) })).concat({ name: liveLabel ?? label, tone, share: target });
  return /* @__PURE__ */ jsxs("div", { className: cn("w-full", className), children: [
    bar,
    /* @__PURE__ */ jsx("ul", { "data-yunui": "live-bar-legend", className: "m-0 mt-1.5 flex list-none flex-wrap gap-x-3 gap-y-0.5 p-0 text-2xs text-muted-foreground", children: parts.map((part, i) => /* @__PURE__ */ jsxs("li", { className: "yunui-fine-print flex min-w-0 items-center gap-1.5", children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", "data-tone": part.tone, className: "size-2 shrink-0 rounded-full", style: { backgroundColor: TONE_VAR[part.tone] } }),
      /* @__PURE__ */ jsx("span", { className: "min-w-0 break-words", children: part.name }),
      /* @__PURE__ */ jsx("span", { className: "tabular-nums text-foreground", children: formatValue(part.share) })
    ] }, i)) })
  ] });
}

export { LiveBar };
//# sourceMappingURL=chunk-ZPTJIQ24.js.map
//# sourceMappingURL=chunk-ZPTJIQ24.js.map