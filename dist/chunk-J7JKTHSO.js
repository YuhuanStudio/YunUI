"use client";
import { cn } from './chunk-B6TUHL4I.js';
import * as React from 'react';
import { jsxs, jsx } from 'react/jsx-runtime';

function AvatarGroup({ className, max, children, ...props }) {
  const items = React.Children.toArray(children);
  const shown = max != null ? items.slice(0, max) : items;
  const overflow = items.length - shown.length;
  const ring = { boxShadow: "0 0 0 2px var(--color-background)" };
  const first = shown[0];
  const sized = React.isValidElement(first) ? first.props.className : void 0;
  return /* @__PURE__ */ jsxs("div", { className: cn("flex items-center -space-x-2", className), ...props, children: [
    shown.map((child, i) => /* @__PURE__ */ jsx("div", { className: "shrink-0 rounded-full", style: ring, children: child }, i)),
    overflow > 0 && /* @__PURE__ */ jsxs(
      "div",
      {
        className: cn("flex h-10 w-10 items-center justify-center text-xs font-medium tabular-nums", sized, "shrink-0 rounded-full bg-muted text-muted-foreground"),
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
//# sourceMappingURL=chunk-J7JKTHSO.js.map
//# sourceMappingURL=chunk-J7JKTHSO.js.map