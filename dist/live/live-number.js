"use client";
import { jsx } from 'react/jsx-runtime';
import { useRef, useLayoutEffect } from 'react';
import { cn } from '../lib/cn.js';
import { HugWidth } from './hug-width.js';
import { Readout } from './readout-core.js';
import { reducedMotion } from './ticker.js';

function LiveNumber({ value, digits = 0, jumpKey, format, locale, emptyText = "\u2014", intervalMs, className }) {
  const el = useRef(null);
  const readout = useRef(new Readout(intervalMs));
  const key = useRef(jumpKey);
  const shown = useRef(void 0);
  const timer = useRef(null);
  const draw = (v) => {
    shown.current = v;
    if (el.current)
      el.current.textContent = v == null ? emptyText : format ? format(v) : v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  };
  const stop = () => {
    if (timer.current != null) clearTimeout(timer.current);
    timer.current = null;
  };
  useLayoutEffect(() => {
    const now = performance.now();
    if (value == null || reducedMotion() || key.current !== jumpKey || value === shown.current) {
      key.current = jumpKey;
      stop();
      draw(readout.current.jump(value, now));
      return;
    }
    const v = readout.current.offer(value, now);
    if (v != null) {
      stop();
      draw(v);
      return;
    }
    const fire = () => {
      timer.current = null;
      const t = performance.now();
      const next = readout.current.flush(t);
      if (next != null) draw(next);
      else {
        const wait = readout.current.dueIn(t);
        if (wait != null) timer.current = setTimeout(fire, wait);
      }
    };
    if (timer.current == null) timer.current = setTimeout(fire, readout.current.dueIn(now) ?? 0);
  }, [value, jumpKey, digits, locale]);
  useLayoutEffect(() => stop, []);
  return /* @__PURE__ */ jsx(HugWidth, { align: "right", holdMs: 8e3, children: /* @__PURE__ */ jsx("span", { ref: el, "data-yunui": "live-number", className: cn("tabular-nums", className) }) });
}

export { LiveNumber };
//# sourceMappingURL=live-number.js.map
//# sourceMappingURL=live-number.js.map