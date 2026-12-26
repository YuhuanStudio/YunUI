"use client";
import { useYunUI } from './chunk-5BLBDAAO.js';
import { withEnglish } from './chunk-TAFMRKUF.js';
import { cn } from './chunk-B6TUHL4I.js';
import { Loader2 } from 'lucide-react';
import { jsx, jsxs } from 'react/jsx-runtime';

var spinnerSizes = {
  xs: "w-3 h-3",
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8"
};
function SpinnerGlyph({ className, size }) {
  return /* @__PURE__ */ jsx(Loader2, { "aria-hidden": "true", size, className: cn("animate-spin motion-reduce:animate-none", className) });
}
function Spinner({ size = "md", label, className, ...props }) {
  const t = withEnglish(useYunUI().useT("common.status"), "common.status");
  return /* @__PURE__ */ jsxs("div", { role: "status", className: cn("inline-flex", className), ...props, children: [
    /* @__PURE__ */ jsx(SpinnerGlyph, { className: cn("text-muted-foreground", spinnerSizes[size]) }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: label ?? t("loading") })
  ] });
}

export { Spinner, SpinnerGlyph };
//# sourceMappingURL=chunk-54574SU2.js.map
//# sourceMappingURL=chunk-54574SU2.js.map