"use client";
import * as React from 'react';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';

// src/chat/mention-marks.tsx
function plain(text, from, to, marked) {
  if (!marked || marked[1] <= from || marked[0] >= to) return text.slice(from, to);
  const a = Math.max(from, marked[0]);
  const b = Math.min(to, marked[1]);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    text.slice(from, a),
    /* @__PURE__ */ jsx("span", { className: "underline underline-offset-4", children: text.slice(a, b) }),
    text.slice(b, to)
  ] });
}
function MentionMarks({ text, spans, marked }) {
  const out = [];
  let done = 0;
  spans.forEach(({ start, end, mention }, index) => {
    out.push(/* @__PURE__ */ jsx(React.Fragment, { children: plain(text, done, start, marked) }, `t${index}`));
    out.push(
      /* @__PURE__ */ jsxs("span", { "data-yunui": "mention", className: "rounded-full bg-selected shadow-[-2px_0_0_var(--color-selected),2px_0_0_var(--color-selected)] [box-decoration-break:clone]", children: [
        mention.icon == null ? "@" : /* @__PURE__ */ jsxs("span", { className: "relative", children: [
          /* @__PURE__ */ jsx("span", { className: "text-transparent", children: "@" }),
          /* @__PURE__ */ jsx("span", { "aria-hidden": true, className: "absolute inset-0 flex select-none items-center justify-center text-[0.8125em] leading-none [&>img]:size-[1em] [&>svg]:size-[1em]", children: mention.icon })
        ] }),
        text.slice(start + 1, end)
      ] }, index)
    );
    done = end;
  });
  out.push(/* @__PURE__ */ jsx(React.Fragment, { children: plain(text, done, text.length, marked) }, "end"));
  return /* @__PURE__ */ jsx(Fragment, { children: out });
}

export { MentionMarks };
//# sourceMappingURL=chunk-CA5WLUQC.js.map
//# sourceMappingURL=chunk-CA5WLUQC.js.map