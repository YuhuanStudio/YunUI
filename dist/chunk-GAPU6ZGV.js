"use client";
import { cn } from './chunk-QPQLRDFA.js';
import { useRef, useState, useEffect } from 'react';
import { jsx } from 'react/jsx-runtime';

var TERMINATORS = /* @__PURE__ */ new Set([".", "!", "?", "\u3002", "\uFF01", "\uFF1F"]);
function collapseRepeatedMessage(fullText) {
  const trimmed = fullText.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return trimmed;
  const prefix = new Array(words.length).fill(0);
  let matched = 0;
  for (let index = 1; index < words.length; index += 1) {
    while (matched > 0 && words[index] !== words[matched]) matched = prefix[matched - 1];
    if (words[index] === words[matched]) matched += 1;
    prefix[index] = matched;
  }
  const period = words.length - prefix[words.length - 1];
  if (period >= words.length || words.length % period !== 0) return trimmed;
  const last = words[period - 1];
  if (!TERMINATORS.has(last[last.length - 1])) return trimmed;
  return words.slice(0, period).join(" ");
}
function boundedMessage(fullText, maximumLines = 3) {
  return {
    text: collapseRepeatedMessage(fullText),
    title: fullText,
    style: {
      display: "-webkit-box",
      WebkitBoxOrient: "vertical",
      WebkitLineClamp: Math.max(1, Math.floor(maximumLines)),
      overflow: "hidden",
      overflowWrap: "anywhere"
    }
  };
}
function BoundedText({ text, maxLines = 3, as: Tag = "p", expandable, labels, className }) {
  const bounded = boundedMessage(text, maxLines);
  if (expandable)
    return /* @__PURE__ */ jsx(Tag, { "data-yunui": "bounded-text", className: cn("m-0 min-w-0", className), children: /* @__PURE__ */ jsx(Expandable, { bounded, maxLines, labels }, bounded.title) });
  return /* @__PURE__ */ jsx(Tag, { "data-yunui": "bounded-text", title: bounded.title, style: bounded.style, className: cn("m-0 min-w-0", className), children: bounded.text });
}
function Expandable({ bounded, maxLines, labels }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || open) return;
    const measure = () => setCut(node.scrollHeight - node.clientHeight > 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [open, maxLines]);
  const can = cut || open;
  const toggle = () => setOpen((was) => !was);
  return /* @__PURE__ */ jsx(
    "span",
    {
      ref,
      role: can ? "button" : void 0,
      tabIndex: can ? 0 : void 0,
      "aria-expanded": can ? open : void 0,
      title: can ? open ? labels?.collapse ?? "Show less" : labels?.expand ?? "Show all" : bounded.title,
      onClick: can ? () => !window.getSelection()?.toString() && toggle() : void 0,
      onKeyDown: can ? (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        toggle();
      } : void 0,
      style: open ? { display: "block", overflowWrap: "anywhere" } : bounded.style,
      className: cn("rounded-md", can && "cursor-pointer focus-ring-inset"),
      children: open ? bounded.title : bounded.text
    }
  );
}

export { BoundedText, boundedMessage, collapseRepeatedMessage };
//# sourceMappingURL=chunk-GAPU6ZGV.js.map
//# sourceMappingURL=chunk-GAPU6ZGV.js.map