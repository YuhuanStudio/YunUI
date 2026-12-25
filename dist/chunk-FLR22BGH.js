"use client";
import { loadMath } from './chunk-DA45PVWS.js';
import { Suspense, use, useMemo } from 'react';
import { jsx } from 'react/jsx-runtime';

function Typeset({ tex, options }) {
  const katex = use(loadMath());
  const html = useMemo(() => katex && { __html: katex.renderToString(tex, { throwOnError: false, ...options }) }, [katex, tex, options]);
  return html ? /* @__PURE__ */ jsx("span", { className: "contents", dangerouslySetInnerHTML: html }) : /* @__PURE__ */ jsx(Source, { tex });
}
var Source = ({ tex }) => /* @__PURE__ */ jsx("code", { className: "font-mono text-[0.92em] [overflow-wrap:anywhere]", children: tex });
function Formula({ tex, options }) {
  return /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx(Source, { tex }), children: /* @__PURE__ */ jsx(Typeset, { tex, options }) });
}

export { Formula };
//# sourceMappingURL=chunk-FLR22BGH.js.map
//# sourceMappingURL=chunk-FLR22BGH.js.map