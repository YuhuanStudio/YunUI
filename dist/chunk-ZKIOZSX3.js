"use client";
import { cn } from './chunk-B6TUHL4I.js';
import { X } from 'lucide-react';
import { jsxs, jsx } from 'react/jsx-runtime';

function Tag({ className, children, onRemove, removeLabel, ...props }) {
  return /* @__PURE__ */ jsxs(
    "span",
    {
      className: cn(
        "inline-flex h-6 max-w-full items-center gap-1 rounded-full bg-hover px-2.5 text-xs font-medium text-soft",
        className
      ),
      ...props,
      children: [
        typeof children === "string" ? /* @__PURE__ */ jsx("span", { className: "min-w-0 truncate", title: children, children }) : children,
        onRemove && /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            onClick: onRemove,
            "aria-label": removeLabel ?? "Remove",
            className: "hit-area -mr-1 shrink-0 rounded-full p-0.5 text-muted-foreground hover:bg-selected hover:text-foreground focus-ring",
            children: /* @__PURE__ */ jsx(X, { className: "h-3 w-3" })
          }
        )
      ]
    }
  );
}

export { Tag };
//# sourceMappingURL=chunk-ZKIOZSX3.js.map
//# sourceMappingURL=chunk-ZKIOZSX3.js.map