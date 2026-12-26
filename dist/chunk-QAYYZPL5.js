"use client";
import { useIsomorphicLayoutEffect } from './chunk-BOTAN3QO.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef } from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function middleCut(text, tail, fits) {
  if (fits(text)) return text;
  const chars = Array.from(text);
  const end = Math.min(tail, chars.length - 2);
  const longest = (from, to, make) => {
    while (from < to) {
      const middle = Math.ceil((from + to) / 2);
      if (fits(make(middle))) from = middle;
      else to = middle - 1;
    }
    return make(from);
  };
  const withHead = (head) => `${chars.slice(0, head).join("")}\u2026${chars.slice(chars.length - end).join("")}`;
  if (fits(withHead(1))) return longest(1, chars.length - end - 1, withHead);
  return longest(0, end, (n) => `${chars[0]}\u2026${chars.slice(chars.length - n).join("")}`);
}
var canvas;
var boxes = /* @__PURE__ */ new Map();
var observer;
function watch(el, fit) {
  observer ??= new ResizeObserver((entries) => entries.forEach((entry) => boxes.get(entry.target)?.()));
  boxes.set(el, fit);
  observer.observe(el);
  return () => {
    boxes.delete(el);
    observer.unobserve(el);
    if (!boxes.size) {
      observer.disconnect();
      observer = void 0;
    }
  };
}
function MiddleCut({ text, tail = 6, title, className }) {
  const box = useRef(null);
  const shown = useRef(null);
  useIsomorphicLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let live = true;
    const fit = () => {
      const line = shown.current;
      const room = el.clientWidth;
      if (!live || !line?.firstChild || !room) return;
      const whole = el.firstElementChild.getBoundingClientRect().width;
      if (whole <= el.getBoundingClientRect().width + 0.5) {
        line.firstChild.nodeValue = text;
        return;
      }
      canvas ??= document.createElement("canvas").getContext("2d");
      if (!canvas) return;
      const css = getComputedStyle(line);
      canvas.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      const spacing = parseFloat(css.letterSpacing) || 0;
      line.firstChild.nodeValue = middleCut(text, tail, (words) => canvas.measureText(words).width + spacing * words.length <= room - 0.5);
    };
    fit();
    void document.fonts?.ready.then(fit);
    const unwatch = typeof ResizeObserver === "undefined" ? void 0 : watch(el, fit);
    return () => {
      live = false;
      unwatch?.();
    };
  }, [text, tail]);
  const copy = (event) => {
    if (!String(window.getSelection() ?? "").includes("\u2026")) return;
    event.preventDefault();
    event.clipboardData.setData("text/plain", text);
  };
  return /* @__PURE__ */ jsxs("span", { ref: box, title: title ?? text, onCopy: copy, className: cn("relative block min-w-0 max-w-full overflow-hidden whitespace-pre", className), children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "invisible select-none", children: text }),
    /* @__PURE__ */ jsx("span", { ref: shown, "aria-hidden": "true", className: "absolute inset-0 truncate", children: text }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: text })
  ] });
}

export { MiddleCut, middleCut };
//# sourceMappingURL=chunk-QAYYZPL5.js.map
//# sourceMappingURL=chunk-QAYYZPL5.js.map