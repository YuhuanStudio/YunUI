"use client";
import { cn } from './chunk-B6TUHL4I.js';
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
function BoundedText({ text, maxLines = 3, as: Tag = "p", className }) {
  const bounded = boundedMessage(text, maxLines);
  return /* @__PURE__ */ jsx(Tag, { "data-yunui": "bounded-text", title: bounded.title, style: bounded.style, className: cn("m-0 min-w-0", className), children: bounded.text });
}

export { BoundedText, boundedMessage, collapseRepeatedMessage };
//# sourceMappingURL=chunk-6A3UWA7S.js.map
//# sourceMappingURL=chunk-6A3UWA7S.js.map