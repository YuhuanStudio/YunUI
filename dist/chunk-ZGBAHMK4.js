"use client";
import { useContentT } from './chunk-XZQ64CYJ.js';
import { cn } from './chunk-B6TUHL4I.js';
import { useRef, useState, useEffect } from 'react';
import katex from 'katex';
import { jsx, jsxs } from 'react/jsx-runtime';

function MathRenderer({ math, block = false, className }) {
  const containerRef = useRef(null);
  const [error, setError] = useState("");
  const t = useContentT();
  useEffect(() => {
    if (!containerRef.current) return;
    try {
      katex.render(math, containerRef.current, {
        displayMode: block,
        throwOnError: false,
        // KaTeX writes this straight into inline styles, so it cannot be a
        // class. Read the live token instead of hardcoding a red that matches
        // neither theme; fall back only if the stylesheet has not loaded.
        errorColor: typeof window !== "undefined" && getComputedStyle(document.documentElement).getPropertyValue("--error").trim() || "#cc0000",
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
      });
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("formulaRenderFailed", "Formula render failed")
      );
    }
  }, [math, block]);
  if (error) {
    return /* @__PURE__ */ jsx(
      "span",
      {
        className: cn(
          "text-error bg-error-soft px-1 rounded",
          block ? "block my-2 p-2 text-center" : "inline",
          className
        ),
        children: /* @__PURE__ */ jsxs("span", { className: "text-xs", children: [
          "\u26A0\uFE0F ",
          error
        ] })
      }
    );
  }
  if (block) {
    return /* @__PURE__ */ jsx(
      "div",
      {
        tabIndex: 0,
        className: cn(
          "my-4 py-4 overflow-x-auto text-center",
          "[&_.katex]:text-lg",
          className
        ),
        children: /* @__PURE__ */ jsx("span", { ref: containerRef })
      }
    );
  }
  return /* @__PURE__ */ jsx("span", { ref: containerRef, className: cn("inline-block align-middle", className) });
}
function InlineMath({ value }) {
  return /* @__PURE__ */ jsx(MathRenderer, { math: value, block: false });
}
function BlockMath({ value }) {
  return /* @__PURE__ */ jsx(MathRenderer, { math: value, block: true });
}

export { BlockMath, InlineMath, MathRenderer };
//# sourceMappingURL=chunk-ZGBAHMK4.js.map
//# sourceMappingURL=chunk-ZGBAHMK4.js.map