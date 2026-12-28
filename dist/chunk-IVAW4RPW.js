"use client";
import { loadMath } from './chunk-DA45PVWS.js';
import { useContentT } from './chunk-VQJ77RLL.js';
import { useScrollableTabStop } from './chunk-5NWAOVJR.js';
import { cn } from './chunk-QPQLRDFA.js';
import { Suspense, use, useMemo, useRef } from 'react';
import { AlertCircle } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

function MathRenderer(props) {
  return /* @__PURE__ */ jsx(Suspense, { fallback: /* @__PURE__ */ jsx("code", { className: cn("font-mono text-[0.92em] [overflow-wrap:anywhere]", props.block && "my-4 block py-4 text-center", props.className), children: props.math }), children: /* @__PURE__ */ jsx(Typeset, { ...props }) });
}
function Typeset({ math, block = false, className }) {
  const katex = use(loadMath());
  const t = useContentT();
  const { html, error } = useMemo(() => {
    if (!katex) return { html: "", error: math };
    try {
      return {
        html: katex.renderToString(math, {
          displayMode: block,
          throwOnError: false,
          // KaTeX writes this straight into inline styles, so it cannot be a class. The variable itself, so it
          // follows the theme and costs no style read per formula.
          errorColor: "var(--error)",
          strict: false,
          // trust:false — untrusted math must not enable \href{javascript:...},
          // \includegraphics, \htmlData etc. (KaTeX XSS surface).
          trust: false,
          macros: {
            "\\RR": "\\mathbb{R}",
            "\\NN": "\\mathbb{N}",
            "\\ZZ": "\\mathbb{Z}",
            "\\QQ": "\\mathbb{Q}",
            "\\CC": "\\mathbb{C}"
          }
        }),
        error: ""
      };
    } catch (err) {
      return { html: "", error: err instanceof Error ? err.message : t("formulaRenderFailed", "Formula render failed") };
    }
  }, [katex, math, block]);
  const drawn = useMemo(() => ({ __html: html }), [html]);
  if (error) {
    return /* @__PURE__ */ jsxs(
      "span",
      {
        className: cn(
          "items-center gap-1 rounded-full border surface-error px-1.5 text-xs text-error [overflow-wrap:anywhere]",
          block ? "my-2 flex justify-center py-2" : "inline-flex",
          className
        ),
        children: [
          /* @__PURE__ */ jsx(AlertCircle, { "aria-hidden": true, className: "size-3 shrink-0" }),
          error
        ]
      }
    );
  }
  if (block) {
    return /* @__PURE__ */ jsx(
      Display,
      {
        className: cn(
          "my-4 overflow-x-auto rounded-md py-4 text-center focus-ring-inset",
          "[&_.katex]:text-lg",
          className
        ),
        children: /* @__PURE__ */ jsx("span", { dangerouslySetInnerHTML: drawn })
      }
    );
  }
  return /* @__PURE__ */ jsx("span", { className: cn("inline-block align-middle", className), dangerouslySetInnerHTML: drawn });
}
function InlineMath({ value }) {
  return /* @__PURE__ */ jsx(MathRenderer, { math: value, block: false });
}
function BlockMath({ value }) {
  return /* @__PURE__ */ jsx(MathRenderer, { math: value, block: true });
}
function Display(props) {
  const ref = useRef(null);
  return /* @__PURE__ */ jsx("div", { ref, tabIndex: useScrollableTabStop(ref), ...props });
}

export { BlockMath, InlineMath, MathRenderer };
//# sourceMappingURL=chunk-IVAW4RPW.js.map
//# sourceMappingURL=chunk-IVAW4RPW.js.map