"use client";
import { HugWidth } from './chunk-ZQ7MN73Z.js';
import { jsx, Fragment } from 'react/jsx-runtime';

var NUMBER = /(\d[\d.,]*\d|\d)/;
function HeldText({ text, holdMs = 8e3 }) {
  const parts = text.split(NUMBER);
  if (parts.length === 1) return /* @__PURE__ */ jsx(Fragment, { children: text });
  const shape = text.replace(new RegExp(NUMBER, "g"), "#");
  let n = 0;
  return /* @__PURE__ */ jsx(Fragment, { children: parts.map(
    (part, i) => i % 2 === 0 ? part : /* @__PURE__ */ jsx(HugWidth, { align: "right", holdMs, className: "tabular-nums", children: part }, `${shape}|${n++}`)
  ) });
}

export { HeldText };
//# sourceMappingURL=chunk-WY7M27WL.js.map
//# sourceMappingURL=chunk-WY7M27WL.js.map