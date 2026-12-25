"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var layoutWidth = (el) => parseFloat(getComputedStyle(el).width) || el.offsetWidth;
function Digit({ digit }) {
  const [rolling, setRolling] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setRolling(true);
    const id = window.setTimeout(() => setRolling(false), 280);
    return () => window.clearTimeout(id);
  }, [digit]);
  return /* @__PURE__ */ jsx("span", { className: "yunui-mn-col", "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: "yunui-mn-strip", "data-rolling": rolling, style: { ["--mn-digit"]: digit } }) });
}
function MotionNumber({ value, decimals = 0, prefix = "", suffix = "", format, grouping = false, locale, className }) {
  const text = prefix + (typeof value === "string" ? value : format ? format(value) : grouping ? new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value) : value.toFixed(decimals)) + suffix;
  const chars = Array.from(text);
  const outer = useRef(null);
  const inner = useRef(null);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const w = layoutWidth(i);
    if (!mounted.current) {
      o.style.transition = "none";
      o.style.width = `${w}px`;
      void o.offsetWidth;
      o.style.transition = "";
      mounted.current = true;
    } else {
      o.style.width = `${w}px`;
    }
  }, [text]);
  return /* @__PURE__ */ jsxs("span", { ref: outer, className: cn("yunui-mn", className), "data-yunui": "motion-number", style: { overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: text }),
    /* @__PURE__ */ jsx("span", { ref: inner, className: "inline-flex", "aria-hidden": "true", children: chars.map((ch, idx) => {
      const fromRight = chars.length - idx;
      return ch >= "0" && ch <= "9" ? /* @__PURE__ */ jsx(Digit, { digit: Number(ch) }, `d${fromRight}`) : /* @__PURE__ */ jsx("span", { className: "yunui-mn-glyph", "data-c": ch }, `c${fromRight}`);
    }) })
  ] });
}

export { MotionNumber };
//# sourceMappingURL=chunk-VJCO6HT5.js.map
//# sourceMappingURL=chunk-VJCO6HT5.js.map