"use client";
import { jsxs, jsx } from 'react/jsx-runtime';
import * as React from 'react';
import { cn } from '../lib/cn.js';

const TextShimmer = React.forwardRef(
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
);
TextShimmer.displayName = "TextShimmer";

export { TextShimmer };
//# sourceMappingURL=text-shimmer.js.map
//# sourceMappingURL=text-shimmer.js.map