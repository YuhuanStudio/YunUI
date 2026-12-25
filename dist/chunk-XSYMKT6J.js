"use client";
import { BarModel } from './chunk-LD62N7KD.js';
import { reducedMotion, ticker } from './chunk-4DE6DA7N.js';
import { cn } from './chunk-HB7CGNBN.js';
import { useRef, useLayoutEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var TONE_VAR = {
  accent: "var(--color-accent)",
  success: "var(--success)",
  warning: "var(--warning)",
  error: "var(--error)",
  info: "var(--info)",
  neutral: "var(--color-muted-foreground)"
};
function LiveBar({ fixed = [], live, tone = "accent", resetKey, label, liveLabel, valueText, height = 8, className }) {
  const fill = useRef(null);
  const model = useRef(null);
  const key = useRef(resetKey);
  const off = useRef(null);
  const offset = Math.min(1, fixed.reduce((a, f) => a + Math.max(0, f.fraction), 0));
  const room = Math.max(0, 1 - offset);
  const target = Math.min(room, Math.max(0, live));
  useLayoutEffect(() => {
    const paint = (frac) => {
      if (fill.current) fill.current.style.transform = `translateX(${offset * 100}%) scaleX(${frac})`;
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
  }, [target, offset, resetKey]);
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
  return /* @__PURE__ */ jsxs(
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
      className: cn("relative w-full overflow-hidden rounded-full bg-muted", className),
      style: { height },
      children: [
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
        }),
        /* @__PURE__ */ jsx(
          "span",
          {
            ref: fill,
            "data-tone": tone,
            className: "absolute inset-y-0 left-0 w-full origin-left will-change-transform",
            style: { backgroundColor: TONE_VAR[tone], transform: "scaleX(0)" }
          }
        )
      ]
    }
  );
}

export { LiveBar };
//# sourceMappingURL=chunk-XSYMKT6J.js.map
//# sourceMappingURL=chunk-XSYMKT6J.js.map