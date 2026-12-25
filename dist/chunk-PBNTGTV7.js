"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { Loader2 } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

var spinnerSizes = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8"
};
function Spinner({ size = "md", label = "Loading...", className, ...props }) {
  return /* @__PURE__ */ jsxs("div", { role: "status", className: cn("inline-flex", className), ...props, children: [
    /* @__PURE__ */ jsx(Loader2, { "aria-hidden": "true", className: cn("animate-spin text-muted-foreground motion-reduce:animate-none", spinnerSizes[size]) }),
    /* @__PURE__ */ jsx("span", { className: "sr-only", children: label })
  ] });
}

export { Spinner };
//# sourceMappingURL=chunk-PBNTGTV7.js.map
//# sourceMappingURL=chunk-PBNTGTV7.js.map