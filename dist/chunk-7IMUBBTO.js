"use client";
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

// src/lib/reveal-hidden.tsx
var HIDDEN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u200B\u200E\u200F\u2028-\u202E\u2060-\u206F\u3164\uFEFF\uFFA0]|\uDB40[\uDC00-\uDC7F]|(?<![\p{L}\p{M}\p{Extended_Pictographic}\uFE0F\u{1F3FB}-\u{1F3FF}])[\u200C\u200D]|[\u200C\u200D](?![\p{L}\p{M}\p{Extended_Pictographic}])/gu;
var name = (hidden) => `U+${hidden.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}`;
var revealHidden = (text) => text.replace(HIDDEN, (hidden) => `[${name(hidden)}]`);
function RevealedText({ children }) {
  const parts = [];
  let from = 0;
  for (const match of children.matchAll(HIDDEN)) {
    parts.push(children.slice(from, match.index), /* @__PURE__ */ jsx("mark", { "data-hidden-character": "", className: "mx-px rounded-md bg-(--warning)/20 px-1 font-mono text-warning", children: name(match[0]) }, match.index));
    from = match.index + match[0].length;
  }
  return parts.length ? /* @__PURE__ */ jsxs(Fragment, { children: [
    parts,
    children.slice(from)
  ] }) : children;
}

export { RevealedText, revealHidden };
//# sourceMappingURL=chunk-7IMUBBTO.js.map
//# sourceMappingURL=chunk-7IMUBBTO.js.map