"use client";
import { useContentT } from './chunk-QPMVBPIE.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useMemo } from 'react';
import katex from 'katex';
import { AlertCircle } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function MathRenderer({ math, block = false, className }) {
  const t = useContentT();
  const { html, error } = useMemo(() => {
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
  }, [math, block]);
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
      "div",
      {
        tabIndex: 0,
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

export { BlockMath, InlineMath, MathRenderer };
//# sourceMappingURL=chunk-SVTC2N34.js.map
//# sourceMappingURL=chunk-SVTC2N34.js.map