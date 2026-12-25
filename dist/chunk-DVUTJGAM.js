"use client";
import { cn } from './chunk-HB7CGNBN.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

var TextShimmer = /* @__PURE__ */ (() => { const c = /* @__PURE__ */ React.forwardRef(
  ({ text, active = true, className, ...props }, ref) => /* @__PURE__ */ jsxs(
    "span",
    {
      ref,
      "data-active": active ? "true" : "false",
      "data-yunui": "text-shimmer",
      className: cn("yunui-text-shimmer", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: text }),
        /* @__PURE__ */ jsxs("span", { className: "yunui-text-shimmer__paint", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsx("span", { className: "yunui-text-shimmer__base", children: text }),
          /* @__PURE__ */ jsx("span", { className: "yunui-text-shimmer__sweep", children: text })
        ] })
      ]
    }
  )
); c.displayName = "TextShimmer"; return c; })();


export { TextShimmer };
//# sourceMappingURL=chunk-DVUTJGAM.js.map
//# sourceMappingURL=chunk-DVUTJGAM.js.map