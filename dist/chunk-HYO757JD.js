"use client";
import { cn } from './chunk-C6SLNSSK.js';
import { useIsomorphicLayoutEffect } from './chunk-LDSQY7D7.js';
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
function MiddleCut({ text, tail = 6, title, className, quietUpTo }) {
  const box = useRef(null);
  const shown = useRef(null);
  useIsomorphicLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    let live = true;
    const draw = (line, words) => {
      const at = quietUpTo ? words.lastIndexOf(quietUpTo) + quietUpTo.length : 0;
      const quiet = at > (quietUpTo?.length ?? 0) - 1 ? words.slice(0, at) : "";
      const rest = words.slice(quiet.length);
      if (line.children[0].textContent !== quiet) line.children[0].textContent = quiet;
      if (line.children[1].textContent !== rest) line.children[1].textContent = rest;
    };
    const fit = () => {
      const line = shown.current;
      const room = el.clientWidth;
      if (!live || !line || !room) return;
      const whole = el.firstElementChild.getBoundingClientRect().width;
      if (whole <= el.getBoundingClientRect().width + 0.5) {
        draw(line, text);
        return;
      }
      canvas ??= document.createElement("canvas").getContext("2d");
      if (!canvas) return;
      const css = getComputedStyle(line);
      canvas.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      const spacing = parseFloat(css.letterSpacing) || 0;
      const fits = (words) => canvas.measureText(words).width + spacing * words.length <= room - 0.5;
      const cut = middleCut(text, tail, fits);
      const name = quietUpTo ? text.slice(text.lastIndexOf(quietUpTo) + quietUpTo.length) : text;
      draw(line, name === text || cut.includes(quietUpTo) ? cut : middleCut(name, Math.min(8, tail), fits));
    };
    fit();
    void document.fonts?.ready.then(fit);
    const unwatch = typeof ResizeObserver === "undefined" ? void 0 : watch(el, fit);
    return () => {
      live = false;
      unwatch?.();
    };
  }, [text, tail, quietUpTo]);
  const copy = (event) => {
    if (!String(window.getSelection() ?? "").includes("\u2026")) return;
    event.preventDefault();
    event.clipboardData.setData("text/plain", text);
  };
  return /* @__PURE__ */ jsxs("span", { ref: box, title: title ?? text, onCopy: copy, className: cn("relative block min-w-0 max-w-full overflow-hidden whitespace-pre", className), children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", className: "invisible select-none", children: text }),
    /* @__PURE__ */ jsxs("span", { ref: shown, "aria-hidden": "true", className: "absolute inset-0 truncate", children: [
      /* @__PURE__ */ jsx("span", { className: "text-muted-foreground" }),
      /* @__PURE__ */ jsx("span", { children: text })
    ] }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: text })
  ] });
}

export { MiddleCut, middleCut };
//# sourceMappingURL=chunk-HYO757JD.js.map
//# sourceMappingURL=chunk-HYO757JD.js.map