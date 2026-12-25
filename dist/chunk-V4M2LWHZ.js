"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function AvatarGroup({ className, max, children, ...props }) {
  const items = React.Children.toArray(children);
  const shown = max != null ? items.slice(0, max) : items;
  const overflow = items.length - shown.length;
  const ring = { boxShadow: "0 0 0 2px var(--color-background)" };
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center -space-x-2", className), ...props, children: [
    shown.map((child, i) => /* @__PURE__ */ jsx("div", { className: "rounded-full", style: ring, children: child }, i)),
    overflow > 0 && /* @__PURE__ */ jsxs(
      "div",
      {
        className: "flex h-10 w-10 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground",
        style: ring,
        children: [
          "+",
          overflow
        ]
      }
    )
  ] });
}

export { AvatarGroup };
//# sourceMappingURL=chunk-V4M2LWHZ.js.map
//# sourceMappingURL=chunk-V4M2LWHZ.js.map