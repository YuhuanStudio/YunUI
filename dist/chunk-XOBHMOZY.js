"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { Loader2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var spinnerSizes = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8"
};
function Spinner({ size = "md", className, ...props }) {
  return /* @__PURE__ */ jsxs("div", { role: "status", className: cn("inline-flex", className), ...props, children: [
    /* @__PURE__ */ jsx(Loader2, { className: cn("animate-spin text-muted-foreground", spinnerSizes[size]) }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Loading..." })
  ] });
}

export { Spinner };
//# sourceMappingURL=chunk-XOBHMOZY.js.map
//# sourceMappingURL=chunk-XOBHMOZY.js.map