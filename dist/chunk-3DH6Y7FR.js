"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var layoutWidth = (el) => parseFloat(getComputedStyle(el).width) || el.offsetWidth;
var pending = /* @__PURE__ */ new Map();
function fit(outer, inner, first) {
  if (!pending.size)
    queueMicrotask(() => {
      const all = [...pending].map(([box, p]) => ({ box, first: p.first, width: layoutWidth(p.inner) }));
      pending.clear();
      for (const n of all) {
        if (n.first) n.box.style.transition = "none";
        n.box.style.width = `${n.width}px`;
      }
      const fresh = all.filter((n) => n.first);
      if (!fresh.length) return;
      void fresh[0].box.offsetWidth;
      for (const n of fresh) n.box.style.transition = "";
    });
  pending.set(outer, { inner, first: first || (pending.get(outer)?.first ?? false) });
}
var formatters = /* @__PURE__ */ new Map();
function formatter(locale, decimals) {
  const key = `${locale}/${decimals}`;
  let f = formatters.get(key);
  if (!f) formatters.set(key, f = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
  return f;
}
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
  const text = prefix + (typeof value === "string" ? value : format ? format(value) : grouping ? formatter(locale, decimals).format(value) : value.toFixed(decimals)) + suffix;
  const chars = Array.from(text);
  const outer = useRef(null);
  const inner = useRef(null);
  const mounted = useRef(false);
  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    fit(o, i, !mounted.current);
    mounted.current = true;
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
//# sourceMappingURL=chunk-3DH6Y7FR.js.map
//# sourceMappingURL=chunk-3DH6Y7FR.js.map